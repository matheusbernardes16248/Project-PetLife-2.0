// Preparação dos testes das telas de Agenda do tutor e do veterinário (arquivo da Lara).
// As chamadas à API, o usuário logado e a navegação são de mentira; as regras da
// agenda (montar os itens, contar pedidos, cores) são as de verdade.
import { useUsuarioLogado } from "@/hooks/useUsuarioLogado";
import { buscarPetsDoTutor, obterIdUsuario } from "@/lib/agendaApi";
import { buscarItensDaAgenda, type Consulta, type ItemAgenda } from "@/lib/agendaSaudeApi";
import {
  buscarConsultasEVacinas,
  buscarPacientesDoVet,
  buscarRotinaDosPacientes,
  responderPedidoDeConsulta,
  type PacienteDoVet,
} from "@/lib/agendaVetApi";

/** Navegação da Agenda (abrir formulário, trocar Lista/Mês...). */
export const mockNavegar = {
  abrirFormulario: jest.fn(),
  abrirRotina: jest.fn(),
  abrirCalendarioMensal: jest.fn(),
  abrirNotificacoes: jest.fn(),
  abrirAgendaDoVet: jest.fn(),
  voltarParaInicio: jest.fn(),
};

jest.mock("expo-router", () => {
  const ReactModule = jest.requireActual("react");
  return {
    useRouter: () => ({ back: jest.fn(), push: jest.fn(), replace: jest.fn() }),
    useLocalSearchParams: () => ({}),
    useFocusEffect: (callback: () => void | (() => void)) =>
      ReactModule.useEffect(callback, [callback]),
  };
});

jest.mock("@/hooks/useNavegacaoAgenda", () => ({
  useNavegacaoAgenda: () => mockNavegar,
}));

jest.mock("@/hooks/useUsuarioLogado", () => ({
  useUsuarioLogado: jest.fn(),
}));

jest.mock("@/lib/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

jest.mock("@/lib/agendaApi", () => ({
  ...jest.requireActual("@/lib/agendaApi"),
  obterIdUsuario: jest.fn(),
  buscarPetsDoTutor: jest.fn(),
  buscarEventosDoUsuario: jest.fn(),
  apagarEvento: jest.fn(),
}));

jest.mock("@/lib/agendaSaudeApi", () => ({
  ...jest.requireActual("@/lib/agendaSaudeApi"),
  buscarItensDaAgenda: jest.fn(),
  apagarItem: jest.fn(),
}));

jest.mock("@/lib/agendaVetApi", () => ({
  ...jest.requireActual("@/lib/agendaVetApi"),
  buscarPacientesDoVet: jest.fn(),
  buscarConsultasEVacinas: jest.fn(),
  buscarRotinaDosPacientes: jest.fn(),
  responderPedidoDeConsulta: jest.fn(),
  confirmarVacinaAgendada: jest.fn(),
  criarConsultaDoVet: jest.fn(),
  criarVacinaDoVet: jest.fn(),
}));

// O seletor de data só aparece ao criar um agendamento; aqui não é usado.
jest.mock("@react-native-community/datetimepicker", () => () => null);

// No Jest o ícone do botão do react-native-paper tenta carregar uma fonte que não existe.
// Trocamos só o Button por um botão simples (mesmo texto e mesmo toque).
jest.mock("react-native-paper", () => {
  const ReactModule = jest.requireActual("react");
  const { Pressable, Text } = jest.requireActual("react-native");
  return {
    ...jest.requireActual("react-native-paper"),
    Button: ({ children, onPress }: { children: string; onPress?: () => void }) =>
      ReactModule.createElement(
        Pressable,
        { onPress, accessibilityRole: "button" },
        ReactModule.createElement(Text, null, children),
      ),
  };
});

// O interruptor nativo ("Mostrar rotina dos pacientes") não existe no Jest.
jest.mock("react-native/Libraries/Components/Switch/Switch", () => {
  const ReactModule = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: ({ value }: { value?: boolean }) =>
      ReactModule.createElement(View, {
        accessibilityRole: "switch",
        accessibilityState: { checked: !!value },
      }),
  };
});

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

/** Daqui a "dias" dias, às 10h, no horário do celular. */
export function daquiA(dias: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(10, 0, 0, 0);
  return d;
}

/** Date -> "2026-11-20" (formato das consultas da API). */
export function emIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---------- Tutor ----------
export const consultaDoTutor: ItemAgenda = {
  chave: "consulta-c1",
  origem: "consulta",
  id: "c1",
  titulo: "Consulta • Rotina",
  petNome: "Belinha",
  quando: daquiA(2),
  temHora: true,
  tipo: "consulta",
  selo: "Confirmada",
  cancelado: false,
  podeApagar: false,
  rota: "add-evento",
  parametros: { consultaId: "c1" },
};

export const vermifugo: ItemAgenda = {
  chave: "rotina-e1",
  origem: "rotina",
  id: "e1",
  titulo: "Vermífugo",
  petNome: "Belinha",
  quando: daquiA(5),
  temHora: true,
  tipo: "vermifugo",
  selo: "Agendado",
  cancelado: false,
  podeApagar: true,
  rota: "add-evento",
  parametros: { eventoId: "e1" },
};

export const banhoQueJaPassou: ItemAgenda = {
  ...vermifugo,
  chave: "rotina-e2",
  id: "e2",
  titulo: "Banho",
  tipo: "banho",
  quando: daquiA(-3),
  parametros: { eventoId: "e2" },
};

export function resetAgendaDoTutorMocks() {
  jest.resetAllMocks();
  jest.mocked(useUsuarioLogado).mockReturnValue({ id: "tutor-1", ehVeterinario: false });
  jest.mocked(obterIdUsuario).mockResolvedValue("tutor-1");
  jest.mocked(buscarPetsDoTutor).mockResolvedValue([]);
  jest.mocked(buscarItensDaAgenda).mockResolvedValue([consultaDoTutor, vermifugo]);
}

// ---------- Veterinário ----------
export const belinha: PacienteDoVet = {
  id: "pet-1",
  nome: "Belinha",
  especie: "Cachorro",
  tutor_id: "tutor-1",
  tutor_nome: "Fernando Lima",
};

/** Pedido do tutor, feito com este vet, esperando resposta. */
export const pedidoDoTutor: Consulta = {
  id: "c1",
  pet_id: "pet-1",
  tutor_id: "tutor-1",
  veterinario_id: "vet-1",
  data: emIso(daquiA(2)),
  hora: "14:30",
  tipo_atendimento: "Rotina",
  motivo: "Check-up anual",
  status: "SOLICITADA",
  origem_registro: "TUTOR",
  autor_id: "tutor-1",
};

export const consultaConfirmada: Consulta = {
  ...pedidoDoTutor,
  id: "c2",
  data: emIso(daquiA(4)),
  tipo_atendimento: "Retorno",
  status: "CONFIRMADA",
};

export function resetAgendaDoVetMocks() {
  jest.resetAllMocks();
  jest.mocked(useUsuarioLogado).mockReturnValue({ id: "vet-1", ehVeterinario: true });
  jest.mocked(buscarPacientesDoVet).mockResolvedValue([belinha]);
  jest
    .mocked(buscarConsultasEVacinas)
    .mockResolvedValue({ consultas: [pedidoDoTutor, consultaConfirmada], vacinas: [] });
  jest.mocked(buscarRotinaDosPacientes).mockResolvedValue([]);
  jest.mocked(responderPedidoDeConsulta).mockResolvedValue(undefined);
}
