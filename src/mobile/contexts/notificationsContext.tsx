import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { UserContext } from "@/contexts/userContext";
import { getUser } from "@/lib/authStorage";
import api from "@/lib/api";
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
  const { user } = useContext(UserContext);

  const prevCountRef = useRef<number | null>(null);
  const prevUserIdRef = useRef<string | null>(null);

  // Monitora alterações no contador: faz o telefone vibrar quando o número de notificações aumenta
  useEffect(() => {
    if (prevCountRef.current !== null && notifications > prevCountRef.current) {
      triggerNotificationVibration();
    }
    prevCountRef.current = notifications;
  }, [notifications]);

  const currentUserId = user?.id ? String(user.id) : undefined;

  // Função para buscar notificações não lidas na API .NET
  const refreshNotifications = useCallback(async () => {
    try {
      const activeUserId = currentUserId || (await getUser())?.id;
      if (!activeUserId) {
        return;
      }

      // Se o usuário mudou, reseta a referência para não disparar vibração na carga inicial
      if (prevUserIdRef.current !== activeUserId) {
        prevUserIdRef.current = activeUserId;
        prevCountRef.current = null;
      }

      const res = await api.get<unknown>("/api/Notificacoes");
      const data = Array.isArray(res.data) ? res.data : [];
      if (Array.isArray(data)) {
        const unreadCount = data.filter(
          (item: { lida?: boolean }) => item.lida === false,
        ).length;

        setNotifications((current) => {
          // Se for a primeira leitura para este usuário, apenas inicializa a ref
          if (prevCountRef.current === null) {
            prevCountRef.current = unreadCount;
            return unreadCount;
          }
          // Se houver novas notificações não lidas, a vibração será disparada pelo efeito acima
          return unreadCount;
        });
      }
    } catch {
      // Falha temporária de rede tratada silenciosamente
    }
  }, [currentUserId]);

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
