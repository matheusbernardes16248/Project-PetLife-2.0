// Tocar numa notificação abre a tela responsável por ela (arquivo da Lara).
// A regra de "qual tela" está em destinoDaNotificacao (lib/notificacoesApi.ts).

import { useRouter, type Href } from "expo-router";
import { useNavegacaoAgenda } from "@/hooks/useNavegacaoAgenda";
import type { DestinoNotificacao } from "@/lib/notificacoesApi";

/**
 * Endereço da tela, para quando a navegação vem de fora das abas
 * (toque no aviso da barra do celular).
 */
export function caminhoDoDestino(destino: DestinoNotificacao): Href {
  switch (destino.tela) {
    case "formulario": {
      // Só manda o id que existe; os outros ficam de fora.
      const params: Record<string, string> = {};
      if (destino.consultaId) params.consultaId = destino.consultaId;
      if (destino.vacinaId) params.vacinaId = destino.vacinaId;
      if (destino.eventoId) params.eventoId = destino.eventoId;
      return { pathname: "/add-evento", params };
    }
    case "agendaVet":
      return {
        pathname: "/vet/agenda",
        params: { abrir: destino.itemId, pedido: String(Date.now()) },
      };
    case "paciente":
      return { pathname: "/vet/patients/[petId]", params: { petId: destino.petId } };
    case "petDoTutor":
      return { pathname: "/tutor/pets/[petId]", params: { petId: destino.petId } };
    case "inicioVet":
      return "/vet";
  }
}

/** Usado dentro das abas (lista de Notificações): mesma navegação da Agenda. */
export function useAbrirNotificacao() {
  const router = useRouter();
  const navegacao = useNavegacaoAgenda();

  return (destino: DestinoNotificacao) => {
    switch (destino.tela) {
      case "formulario":
        navegacao.abrirFormulario({
          consultaId: destino.consultaId,
          vacinaId: destino.vacinaId,
          eventoId: destino.eventoId,
        });
        break;
      case "agendaVet":
        navegacao.abrirAgendaDoVet(destino.itemId);
        break;
      case "inicioVet":
        navegacao.voltarParaInicio(true);
        break;
      case "paciente":
      case "petDoTutor":
        // Mesmo caminho que as telas iniciais usam para abrir um pet.
        router.push(caminhoDoDestino(destino));
        break;
    }
  };
}
