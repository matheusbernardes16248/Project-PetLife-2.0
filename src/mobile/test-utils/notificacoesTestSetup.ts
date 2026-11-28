// Preparação dos testes da tela de Notificações (arquivo da Lara).
// Troca a API, o login, a navegação e o contexto do sininho por versões de mentira,
// para a tela rodar sem backend e sem celular.
import { useAuth } from "@/contexts/authContext";
import {
  apagarNotificacao,
  buscarNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
  type Notificacao,
} from "@/lib/notificacoesApi";

export const mockRouter = { back: jest.fn(), push: jest.fn(), replace: jest.fn() };
/** Abre a tela responsável pela notificação (consulta, vacina, paciente...). */
export const mockAbrirNotificacao = jest.fn();

jest.mock("expo-router", () => {
  const ReactModule = jest.requireActual("react");
  return {
    useRouter: () => mockRouter,
    useFocusEffect: (callback: () => void | (() => void)) =>
      ReactModule.useEffect(callback, [callback]),
  };
});

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

// Sininho: a tela só usa estas duas funções do contexto.
jest.mock("@/contexts/notificationsContext", () => {
  const ReactModule = jest.requireActual("react");
  return {
    NotificationsContext: ReactModule.createContext({
      notifications: 0,
      setNotifications: () => {},
      refreshNotifications: () => {},
    }),
  };
});

jest.mock("@/hooks/useAbrirNotificacao", () => ({
  useAbrirNotificacao: () => mockAbrirNotificacao,
}));

jest.mock("@/lib/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

// Só as chamadas à API são falsas; as regras (contar, destino, data) são as de verdade.
jest.mock("@/lib/notificacoesApi", () => ({
  ...jest.requireActual("@/lib/notificacoesApi"),
  buscarNotificacoes: jest.fn(),
  marcarComoLida: jest.fn(),
  marcarTodasComoLidas: jest.fn(),
  apagarNotificacao: jest.fn(),
}));

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

jest.mock("@/components/PreferenciasNotificacao", () => {
  const ReactModule = jest.requireActual("react");
  const { Text } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: ({ visivel }: { visivel: boolean }) =>
      visivel ? ReactModule.createElement(Text, null, "Janela de preferências") : null,
  };
});

export const consultaConfirmada: Notificacao = {
  id: "not-1",
  userId: "tutor-1",
  titulo: "Consulta confirmada",
  mensagem: "A consulta de Luna foi confirmada para 02/12/2026 às 14:30.",
  tipo: "consulta_confirmada",
  dataHora: "2026-11-28T15:00:00Z",
  lida: false,
  canal: "push",
  referenciaId: "consulta-1",
};

export const horaDoRemedio: Notificacao = {
  id: "not-2",
  userId: "tutor-1",
  titulo: "Hora do remédio",
  mensagem: "Dose de Omeprazol (10 mg) de Luna às 17:00.",
  tipo: "lembrete_dose",
  dataHora: "2026-11-28T14:00:00Z",
  lida: true,
  canal: "push",
  referenciaId: "trat-1",
};

export function resetNotificacoesMocks() {
  jest.resetAllMocks();
  jest.mocked(useAuth).mockReturnValue({
    user: { id: "tutor-1", role: "Tutor", name: "Ana" },
  });
  jest.mocked(buscarNotificacoes).mockResolvedValue([consultaConfirmada, horaDoRemedio]);
  jest.mocked(marcarComoLida).mockResolvedValue(undefined);
  jest.mocked(apagarNotificacao).mockResolvedValue(undefined);
  jest.mocked(marcarTodasComoLidas).mockImplementation(async (ids: string[]) => ids);
}
