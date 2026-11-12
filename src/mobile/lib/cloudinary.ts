// SECURITY: EXPO_PUBLIC_CLOUDINARY_API_SECRET is embedded in the JS bundle and
// readable by anyone who inspects the app package. For production, move signature
// generation to a backend /sign endpoint and never ship api_secret to the client.

import * as Crypto from 'expo-crypto';

type UploadOptions = {
  folder?: string;
};

type UploadResult = {
  secureUrl: string;
  publicId: string;
};

/**
 * Uploads a local image to Cloudinary using signed upload authentication.
 * Signature is computed as SHA-1(sorted_params + api_secret) per the
 * Cloudinary Upload API reference (signature-based authentication section).
 * Docs: https://cloudinary.com/documentation/image_upload_api_reference#signature_based_authentication
 */
export async function uploadImageToCloudinary(
  localUri: string,
  opts?: UploadOptions,
): Promise<UploadResult> {
  const cloud = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.EXPO_PUBLIC_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.EXPO_PUBLIC_CLOUDINARY_API_SECRET?.trim();

  if (!cloud || !apiKey || !apiSecret) {
    throw new Error(
      'Cloudinary não configurado. Preencha EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME, ' +
        'EXPO_PUBLIC_CLOUDINARY_API_KEY e EXPO_PUBLIC_CLOUDINARY_API_SECRET no .env.',
    );
  }

  // Build params to sign: all params except file, cloud_name, resource_type,
  // api_key and signature itself. Sort alphabetically before signing.
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign: Record<string, string> = { timestamp: String(timestamp) };
  if (opts?.folder) {
    toSign.folder = opts.folder;
  }

  const stringToSign =
    Object.keys(toSign)
      .sort((a, b) => a.localeCompare(b))
      .map((k) => `${k}=${toSign[k]}`)
      .join('&') + apiSecret;

  const signature = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA1,
    stringToSign,
  );

  // POST multipart/form-data with file + signed params + api_key + signature.
  const form = new FormData();
  form.append('file', {
    uri: localUri,
    name: 'pet.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);
  for (const [k, v] of Object.entries(toSign)) {
    form.append(k, v);
  }
  form.append('api_key', apiKey);
  form.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    { method: 'POST', body: form },
  );

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `Cloudinary upload falhou (HTTP ${res.status}): ${text}`,
    );
  }

  const data = (await res.json()) as { secure_url: string; public_id: string };
  return { secureUrl: data.secure_url, publicId: data.public_id };
}
