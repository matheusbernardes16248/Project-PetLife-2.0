// Navegação entre as telas da Agenda (arquivo da Lara).
//
// Usa a navegação das próprias abas (useNavigation) em vez do router.push do
// expo-router. Com o layout atual do app, o router.push para telas escondidas das
// abas (Novo evento, Calendário mensal, Notificações, perfil do paciente) voltava
// para o Início; a navegação das abas é o mesmo caminho que os botões Buscar e
// Perfil usam e funciona.
//
// O useNavigation vem do expo-router (e não de @react-navigation/native): o
// expo-router tem a própria cópia da navegação, e a outra apontava para um
// container vazio ("The 'navigation' object hasn't been initialized yet").

import { useNavigation } from "expo-router";

export type ParametrosFormulario = {
  eventoId?: string;
  consultaId?: string;
  vacinaId?: string;
};

/** Nomes das telas dentro de app/(tabs) (os mesmos do _layout das abas). */
const TELAS = {
  formulario: "add-evento",
  rotina: "calendar",
  calendarioMensal: "monthly-calendar",
  notificacoes: "notifications",
  inicioTutor: "tutor",
  inicioVet: "vet/index",
  agendaVet: "vet/agenda",
  paciente: "vet/patients/[petId]",
} as const;

export function useNavegacaoAgenda() {
  // Tipo solto porque as telas são criadas pelo expo-router (sem lista tipada).
  const navigation = useNavigation<{ navigate: (tela: string, params?: object) => void }>();

  return {
    /** Abre o formulário: vazio (novo) ou de um evento, consulta ou vacina. */
    abrirFormulario(params: ParametrosFormulario = {}) {
      // Manda as três chaves sempre, para não sobrar o id de um item aberto antes.
      navigation.navigate(TELAS.formulario, {
        eventoId: params.eventoId,
        consultaId: params.consultaId,
        vacinaId: params.vacinaId,
      });
    },
    abrirRotina() {
      navigation.navigate(TELAS.rotina);
    },
    abrirCalendarioMensal() {
      navigation.navigate(TELAS.calendarioMensal);
    },
    abrirNotificacoes() {
      navigation.navigate(TELAS.notificacoes);
    },
    /**
     * Abre a Agenda do vet; com itemId, já abre os detalhes daquela consulta/vacina.
     * O "pedido" muda a cada toque, para abrir de novo mesmo se for o mesmo item.
     */
    abrirAgendaDoVet(itemId?: string) {
      navigation.navigate(TELAS.agendaVet, { abrir: itemId, pedido: String(Date.now()) });
    },
    abrirPaciente(petId: string) {
      navigation.navigate(TELAS.paciente, { petId });
    },
    voltarParaInicio(ehVeterinario: boolean) {
      navigation.navigate(ehVeterinario ? TELAS.inicioVet : TELAS.inicioTutor);
    },
  };
}
