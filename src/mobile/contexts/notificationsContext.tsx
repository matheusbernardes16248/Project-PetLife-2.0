import {
  createContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

interface NotificationsContextType {
  notifications: number;
  setNotifications: Dispatch<SetStateAction<number>>;
}

export const NotificationsContext = createContext<NotificationsContextType>({
  notifications: 0,
  setNotifications: () => {},
});

const NotificationsProvider = ({ children }: { children: React.ReactNode }) => {
  const [notifications, setNotifications] = useState<number>(0);

  return (
    <NotificationsContext value={{ notifications, setNotifications }}>
      {children}
    </NotificationsContext>
  );
};

export default NotificationsProvider;
