// Aviso na barra do celular quando chega notificação nova (arquivo da Lara).
//
// É um aviso LOCAL: quem cria é o próprio app, quando a busca automática
// (a cada 10 s, no notificationsContext) encontra notificação nova. Funciona com o
// app aberto ou minimizado há pouco tempo, inclusive no Expo Go. Com o app
// fechado não chega, porque isso exigiria push pelo servidor.

import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Notificacao } from "@/lib/notificacoesApi";

const CANAL_ANDROID = "avisos";
const MAXIMO_DE_AVISOS = 3;

// Mostra o aviso mesmo com o app aberto na tela (só no celular).
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Dados que vão junto com o aviso, para abrir a tela certa ao tocar. */
export type DadosDoAviso = {
  notificacaoId: string;
  tipo: string;
  referenciaId: string | null;
};

let preparacao: Promise<boolean> | null = null;

/** Cria o canal do Android e pede permissão uma vez. Devolve se pode mostrar avisos. */
export function prepararAvisos(): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(false);
  if (!preparacao) {
    preparacao = (async () => {
      try {
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync(CANAL_ANDROID, {
            name: "Avisos do PetLife",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 150, 250],
          });
        }
        const atual = await Notifications.getPermissionsAsync();
        if (atual.granted) return true;
        const pedido = await Notifications.requestPermissionsAsync();
        return pedido.granted;
      } catch {
        return false;
      }
    })();
  }
  return preparacao;
}

/** Mostra na barra do celular as notificações novas (no máximo 3; se forem mais, um resumo). */
export async function mostrarAvisos(novas: Notificacao[]): Promise<void> {
  if (novas.length === 0 || !(await prepararAvisos())) return;

  const avisos =
    novas.length > MAXIMO_DE_AVISOS
      ? [{ titulo: "PetLife", mensagem: `Você tem ${novas.length} novas notificações.`, dados: null }]
      : novas.map((n) => ({
          titulo: n.titulo,
          mensagem: n.mensagem,
          dados: { notificacaoId: n.id, tipo: n.tipo, referenciaId: n.referenciaId ?? null },
        }));

  for (const aviso of avisos) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: aviso.titulo,
          body: aviso.mensagem,
          data: aviso.dados ?? {},
        },
        // Sem horário = aparece na hora. No Android, usa o canal criado acima.
        trigger: Platform.OS === "android" ? { channelId: CANAL_ANDROID } : null,
      });
    } catch {
      // Se o celular não deixar mostrar, segue só com a vibração e o sininho.
    }
  }
}

/** Avisa quando a pessoa toca num aviso da barra. Devolve a função para parar de ouvir. */
export function aoTocarNoAviso(callback: (dados: Partial<DadosDoAviso>) => void): () => void {
  if (Platform.OS === "web") return () => {};
  const assinatura = Notifications.addNotificationResponseReceivedListener((resposta) => {
    callback((resposta.notification.request.content.data ?? {}) as Partial<DadosDoAviso>);
  });
  return () => assinatura.remove();
}
