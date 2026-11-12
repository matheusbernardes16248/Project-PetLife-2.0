import {
  createContext,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

export interface User {
  email: string;
  name: string;
  password: string;
  isLoggedIn: boolean;
  perfil: "tutor" | "veterinario";
  id: string  // usar crypto.randomUUID() para gerar o id no cadastro
}

interface UserContextType {
  user: User | null;
  setUser: Dispatch<SetStateAction<User | null>>;
}

export const UserContext = createContext<UserContextType>({
  user: null,
  setUser: (user) => {},
});

const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  return <UserContext value={{ user, setUser }}>{children}</UserContext>;
};

export default UserProvider;
