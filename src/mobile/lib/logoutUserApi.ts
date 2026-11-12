import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";

export const logout = (handleLogout: () => void, id?: string,): void => {
  const base = getJsonServerBaseUrl();

  fetch(`${base}/users/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isLoggedIn: false,
    }),
  }).then((res) => {
    if (res.ok) {
      handleLogout();
    }
    else {
        throw new Error(`HTTP ${res.status}`);
    }
  });
};
