import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";

export type RegisteredUserJson = Record<string, unknown>;

/**
 * Cadastro no json-server: verifica e-mail único e cria usuário (perfil inicial tutor).
 */
export async function registerNewUser(input: {
  nome: string;
  email: string;
  password: string;
}): Promise<RegisteredUserJson> {
  const base = getJsonServerBaseUrl();
  const emailNorm = input.email.trim().toLowerCase();
  const nomeTrim = input.nome.trim();

  const checkRes = await fetch(
    `${base}/users?email=${encodeURIComponent(emailNorm)}`,
  );
  if (!checkRes.ok) {
    throw new Error("NETWORK");
  }
  const existing = (await checkRes.json()) as unknown[];
  if (Array.isArray(existing) && existing.length > 0) {
    throw new Error("EMAIL_TAKEN");
  }

  const res = await fetch(`${base}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome: nomeTrim,
      name: nomeTrim,
      email: emailNorm,
      password: input.password,
      perfil: "tutor",
      isLoggedIn: true,
      criado_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  return res.json() as Promise<RegisteredUserJson>;
}
