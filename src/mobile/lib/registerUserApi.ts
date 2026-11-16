import api from "./api";
import { saveToken, saveUser } from "./authStorage";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";

export type RegisteredUserJson = Record<string, unknown>;

/**
 * Cadastro de novo usuário: tenta primeiro a API .NET (PetLife.Api)
 * e mantém fallback para o json-server legado.
 */
export async function registerNewUser(input: {
  nome: string;
  email: string;
  password: string;
}): Promise<RegisteredUserJson> {
  const emailNorm = input.email.trim().toLowerCase();
  const nomeTrim = input.nome.trim();

  // 1. Tenta registrar no backend .NET
  try {
    const response = await api.post("/api/users/register", {
      email: emailNorm,
      name: nomeTrim,
      password: input.password,
      confirmPassword: input.password,
      role: "Tutor",
    });

    if (response.data?.user) {
      if (response.data.token) {
        await saveToken(response.data.token);
      }
      await saveUser(response.data.user);

      return {
        id: response.data.user.id,
        nome: response.data.user.name,
        name: response.data.user.name,
        email: response.data.user.email,
        perfil: "tutor",
        isLoggedIn: true,
      };
    }
  } catch (err: any) {
    if (err.response?.status === 400) {
      const msg = JSON.stringify(err.response?.data || "");
      if (
        msg.toLowerCase().includes("taken") ||
        msg.toLowerCase().includes("duplicate") ||
        msg.toLowerCase().includes("já")
      ) {
        throw new Error("EMAIL_TAKEN");
      }
      throw new Error(err.response?.data?.message || "VALIDATION");
    }
    // Falha de rede: segue para o fallback
  }

  // 2. Fallback para json-server
  const base = getJsonServerBaseUrl();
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
