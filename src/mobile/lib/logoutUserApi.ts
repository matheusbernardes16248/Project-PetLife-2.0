import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { clearAuth } from "@/lib/authStorage";

export const logout = (handleLogout: () => void, id?: string): void => {
  // Limpa a sessão local persistida (JWT e dados de usuário)
  clearAuth().catch(() => {});

  const base = getJsonServerBaseUrl();
  if (id) {
    fetch(`${base}/users/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isLoggedIn: false,
      }),
    })
      .catch(() => {})
      .finally(() => {
        handleLogout();
      });
  } else {
    handleLogout();
  }
};
