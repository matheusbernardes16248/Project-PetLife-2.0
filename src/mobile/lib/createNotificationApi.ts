import { getJsonServerBaseUrl } from "./jsonServerBaseUrl";
import * as Crypto from "expo-crypto";

export const createNotification = (
  id: string,
  titulo: string,
  descricao: string,
  tipo: string,
  callback?: () => void,
) => {
  const data = {
    id: Crypto.randomUUID(),
    usuario_id: id,
    lida: false,
    timestamp: Math.floor(Date.now() / 1000),
    tipo,
    titulo,
    descricao,
  };
  const base = getJsonServerBaseUrl();
  fetch(`${base}/notificacoes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`createNotification >>>>> HTTP ${res.status}`);
      }
      return res.json();
    })
    .then(() => {
      callback?.();
    });
};
