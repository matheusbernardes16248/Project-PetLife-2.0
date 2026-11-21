import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/contexts/authContext";
import {
  buscarNotificacoes,
  contarNaoLidas,
  destinoDaNotificacao,
  marcarComoLida,
  novasNaoLidas,
} from "@/lib/notificacoesApi";
import { isVeterinario } from "@/lib/userRole";
import { aoTocarNoAviso, mostrarAvisos, prepararAvisos } from "@/lib/avisosDoCelular";
import { caminhoDoDestino } from "@/hooks/useAbrirNotificacao";
import { triggerNotificationVibration } from "@/lib/vibration";

interface NotificationsContextType {
  notifications: number;
  setNotifications: Dispatch<SetStateAction<number>>;
  vibrateOnNotification: () => void;
  refreshNotifications: () => Promise<void>;
}

export const NotificationsContext = createContext<NotificationsContextType>({
  notifications: 0,
  setNotifications: () => {},
  vibrateOnNotification: () => {},
  refreshNotifications: async () => {},
});

const NotificationsProvider = ({ children }: { children: React.ReactNode }) => {
  const [notifications, setNotifications] = useState<number>(0);
  // Usuário logado (tutor ou veterinário), o mesmo do resto do app.
  const { user } = useAuth();
  const userId = user?.id ? String(user.id) : null;
  const ehVeterinario = isVeterinario(user?.role);
  const router = useRouter();

  // Ids das notificações que o app já viu. Só vibra quando aparece uma não lida nova.
  // Fica null até a primeira busca do usuário, para não vibrar ao abrir o app.
  const idsVistosRef = useRef<Set<string> | null>(null);
  const usuarioDosIdsRef = useRef<string | null>(null);

  // Busca as notificações do app na API .NET (sem a cópia do e-mail), atualiza o sininho
  // e faz o celular vibrar se chegou alguma nova.
  const refreshNotifications = useCallback(async () => {
    if (!userId) {
      idsVistosRef.current = null;
      usuarioDosIdsRef.current = null;
      return;
    }
    if (usuarioDosIdsRef.current !== userId) {
      usuarioDosIdsRef.current = userId;
      idsVistosRef.current = null;
    }

    try {
      const lista = await buscarNotificacoes();
      // Se trocou de usuário enquanto buscava, ignora esta resposta.
      if (usuarioDosIdsRef.current !== userId) return;

      const vistos = idsVistosRef.current;
      const novas = vistos ? novasNaoLidas(vistos, lista) : [];
      if (novas.length > 0) {
        triggerNotificationVibration();
        // Aviso na barra do celular (Nível 1).
        mostrarAvisos(novas, ehVeterinario);
      }
      idsVistosRef.current = new Set([...(vistos ?? []), ...lista.map((n) => n.id)]);
      setNotifications(contarNaoLidas(lista));
    } catch {
      // Falha temporária de rede tratada silenciosamente
    }
  }, [userId, ehVeterinario]);

  // Depois do login, pede (uma vez) permissão para mostrar avisos na barra do celular.
  useEffect(() => {
    if (userId) prepararAvisos();
  }, [userId]);

  // Tocar no aviso da barra: marca como lida e abre a tela responsável.
  useEffect(() => {
    return aoTocarNoAviso((dados) => {
      if (dados.notificacaoId) {
        marcarComoLida(dados.notificacaoId)
          .then(() => refreshNotifications())
          .catch(() => {});
      }
      const destino = destinoDaNotificacao(
        { tipo: dados.tipo ?? "", referenciaId: dados.referenciaId ?? null },
        ehVeterinario,
      );
      router.navigate(destino ? caminhoDoDestino(destino) : "/notifications");
    });
  }, [router, ehVeterinario, refreshNotifications]);

  // Sincronização periódica (polling) e ao retornar para o primeiro plano (foreground)
  useEffect(() => {
    refreshNotifications();

    const intervalId = setInterval(() => {
      refreshNotifications();
    }, 10000);

    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active") {
          refreshNotifications();
        }
      },
    );

    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [refreshNotifications]);

  return (
    <NotificationsContext
      value={{
        notifications,
        setNotifications,
        vibrateOnNotification: triggerNotificationVibration,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationsContext>
  );
};

export default NotificationsProvider;
