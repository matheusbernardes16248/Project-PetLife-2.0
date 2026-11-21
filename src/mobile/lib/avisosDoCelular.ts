// Aviso na barra do celular quando chega notificação nova (arquivo da Lara).
//
// É um aviso LOCAL: quem cria é o próprio app, quando a busca automática
// (a cada 10 s, no notificationsContext) encontra notificação nova. Funciona com o
// app aberto ou minimizado há pouco tempo, inclusive no Expo Go. Com o app
// fechado não chega, porque isso exigiria push pelo servidor.
//
// Aparência: título com um ícone do assunto (consulta, vacina, remédio...),
// prioridade alta (aparece como banner no topo) e cor do perfil
// (laranja para o tutor, azul para o vet). No Expo Go o ícone e o nome do app
// são sempre os do Expo Go; no app próprio (build) entram os do PetLife (app.json).

import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Notificacao } from "@/lib/notificacoesApi";

const CANAL_ANDROID = "avisos";
const MAXIMO_DE_AVISOS = 3;

// Cores do perfil (as mesmas de constants/coresDoPerfil.ts).
const COR_TUTOR = "#FF6900";
const COR_VET = "#1B7DF5";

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

/** Ícone do assunto, para o título ficar fácil de reconhecer na barra. */
export function iconeDoAssunto(tipo: string): string {
  const t = (tipo ?? "").toLowerCase();
  if (t.includes("vacina")) return "💉";
  if (t.includes("consulta")) return "🩺";
  if (t.includes("dose") || t.includes("tratamento") || t.includes("medica")) return "💊";
  if (t.includes("document")) return "📄";
  if (t.includes("diario")) return "📝";
  if (t.includes("evento") || t.includes("vermifugo") || t.includes("antipulgas")) return "📅";
  return "🐾";
}

let preparacao: Promise<boolean> | null = null;

/** Cria o canal do Android e pede permissão uma vez. Devolve se pode mostrar avisos. */
export function prepararAvisos(): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(false);
  if (!preparacao) {
    preparacao = (async () => {
      try {
        // No Android 13+, o pedido de permissão só aparece depois que existe um canal.
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync(CANAL_ANDROID, {
            name: "Avisos do PetLife",
            description: "Consultas, vacinas, remédios e lembretes dos seus pets.",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 150, 250],
            lightColor: COR_TUTOR,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
            showBadge: true,
          });
        }
        const atual = await Notifications.getPermissionsAsync();
        if (atual.granted) return true;
        const pedido = await Notifications.requestPermissionsAsync();
        return pedido.granted;
      } catch (erro) {
        console.warn("[avisos] não foi possível preparar os avisos:", erro);
        return false;
      }
    })();
  }
  return preparacao;
}

/**
 * Mostra na barra do celular as notificações novas.
 * Até 3 avisos, um para cada; mais que isso, um resumo só.
 */
export async function mostrarAvisos(novas: Notificacao[], ehVeterinario = false): Promise<void> {
  if (novas.length === 0) return;
  // Sem permissão de notificação no celular: segue só com a vibração e o sininho.
  if (!(await prepararAvisos())) return;

  const cor = ehVeterinario ? COR_VET : COR_TUTOR;
  const avisos =
    novas.length > MAXIMO_DE_AVISOS
      ? [
          {
            titulo: `🐾 PetLife · ${novas.length} novas notificações`,
            mensagem: "Toque para ver todas.",
            dados: null,
          },
        ]
      : novas.map((n) => ({
          titulo: `${iconeDoAssunto(n.tipo)} ${n.titulo}`,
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
          color: cor,
          priority: Notifications.AndroidNotificationPriority.HIGH,
          sound: true,
          autoDismiss: true,
        },
        // Sem horário = aparece na hora. No Android, usa o canal criado acima.
        trigger: Platform.OS === "android" ? { channelId: CANAL_ANDROID } : null,
      });
    } catch (erro) {
      // Se o celular não deixar mostrar, segue só com a vibração e o sininho.
      console.warn("[avisos] erro ao mostrar o aviso:", erro);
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
