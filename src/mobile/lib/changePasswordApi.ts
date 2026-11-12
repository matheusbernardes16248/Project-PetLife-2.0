import { createNotification } from "./createNotificationApi";
import { getJsonServerBaseUrl } from "./jsonServerBaseUrl";

export const ChangePassword = (
  userId: string,
  newPassword: string,
  callback: (password: string) => void,
) => {
  const base = getJsonServerBaseUrl();
  fetch(`${base}/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password: newPassword,
    }),
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      createNotification(
        userId,
        "Alteração de senha",
        "Sua senha foi alterada com sucesso",
        "config",
      );
      callback(data.password);
    });
};
