using PetLife.Api.Data;
using PetLife.Api.Models;

namespace PetLife.Api.Services
{
    /// <summary>
    /// Envolve o ConsultaService original (sem alterá-lo) e cria os avisos de consulta:
    /// - veterinário: quando o tutor agenda ou cancela uma consulta com ele;
    /// - tutor: quando o veterinário agenda ou registra uma consulta do pet;
    /// - a outra pessoa: quando a consulta é remarcada ou confirmada;
    /// - tutor: quando o veterinário confirma ou recusa o pedido.
    /// Também guarda as regras do pedido do tutor (o vet confirma ou recusa; o tutor
    /// segue as etapas do status), sem alterar o ConsultaService original.
    /// </summary>
    public class ConsultaServiceComNotificacao(
        ConsultaService original,
        ApplicationDbContext context,
        INotificacaoService notificacaoService) : IConsultaService
    {
        private readonly ConsultaService _original = original;
        private readonly ApplicationDbContext _context = context;
        private readonly INotificacaoService _notificacaoService = notificacaoService;

        public Task<IEnumerable<Consulta>> GetAllAsync(string? petId = null) => _original.GetAllAsync(petId);

        public Task<Consulta?> GetByIdAsync(string id) => _original.GetByIdAsync(id);

        public async Task<Consulta> CreateAsync(CreateConsultaDto dto)
        {
            var consulta = await _original.CreateAsync(dto);

            var autor = await NotificacaoHelper.NomeDoUsuarioAsync(_context, consulta.AutorId, "Alguém");
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, consulta.PetId);

            // Veterinário: outra pessoa (o tutor) agendou uma consulta com ele.
            if (EstaAgendada(consulta.Status) && FeitoPorOutraPessoa(consulta.VeterinarioId, consulta.AutorId))
            {
                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    consulta.VeterinarioId,
                    "Nova consulta agendada",
                    $"{autor} agendou {consulta.TipoAtendimento} para {pet} em {DescreverData(consulta)}.",
                    "consulta_agendada",
                    consulta.Id);
            }

            // Tutor: outra pessoa (o veterinário) agendou ou registrou uma consulta do pet dele.
            var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, consulta.PetId);
            if (consulta.Status != StatusConsulta.CANCELADA && FeitoPorOutraPessoa(tutorId, consulta.AutorId))
            {
                var agendada = EstaAgendada(consulta.Status);
                await NotificacaoHelper.NotificarAsync(
                    _notificacaoService,
                    tutorId,
                    agendada ? "Consulta agendada" : "Nova consulta no prontuário",
                    agendada
                        ? $"{autor} agendou {consulta.TipoAtendimento} para {pet} em {DescreverData(consulta)}."
                        : $"{autor} registrou {consulta.TipoAtendimento} de {pet} em {DescreverData(consulta)}.",
                    agendada ? "consulta_agendada" : "consulta_registrada",
                    consulta.Id);
            }

            return consulta;
        }

        public async Task<Consulta?> UpdateAsync(string id, UpdateConsultaDto dto)
        {
            // Guarda os valores de antes da alteração para saber o que mudou.
            var antes = await _original.GetByIdAsync(id);
            if (antes == null) return null;
            var statusAnterior = antes.Status;
            var dataAnterior = antes.Data;
            var horaAnterior = antes.Hora;
            var vetAnterior = antes.VeterinarioId;

            // Pedido do tutor feito com um veterinário do PetLife.
            var pedidoComVet = antes.OrigemRegistro == OrigemRegistro.TUTOR
                && !string.IsNullOrWhiteSpace(antes.VeterinarioId);

            // O veterinário escolhido responde o pedido (confirma ou recusa).
            if (pedidoComVet && string.Equals(dto.SolicitanteId, antes.VeterinarioId, StringComparison.Ordinal))
            {
                return await ResponderPedidoAsync(antes, dto);
            }

            // O tutor só muda o status nas etapas permitidas (o vet é quem confirma).
            var vetDepois = dto.VeterinarioId == null
                ? antes.VeterinarioId
                : (string.IsNullOrWhiteSpace(dto.VeterinarioId) ? null : dto.VeterinarioId);
            var comVetDepois = antes.OrigemRegistro == OrigemRegistro.TUTOR && !string.IsNullOrWhiteSpace(vetDepois);
            if (comVetDepois && dto.Status.HasValue && dto.Status.Value != statusAnterior
                && !StatusPermitidoAoTutor(statusAnterior, dto.Status.Value, dto.Data ?? antes.Data))
            {
                throw new UnauthorizedAccessException(statusAnterior == StatusConsulta.SOLICITADA
                    ? "Enquanto o veterinário não confirma, você só pode cancelar a consulta."
                    : "Essa mudança de status não é permitida para esta consulta.");
            }

            var consulta = await _original.UpdateAsync(id, dto);
            if (consulta == null) return null;

            // Remarcou (data, hora ou vet) uma consulta confirmada: volta para Solicitada
            // até o veterinário confirmar o novo horário.
            if (comVetDepois && statusAnterior == StatusConsulta.CONFIRMADA
                && consulta.Status == StatusConsulta.CONFIRMADA
                && (consulta.Data != dataAnterior || consulta.Hora != horaAnterior || consulta.VeterinarioId != vetAnterior))
            {
                consulta.Status = StatusConsulta.SOLICITADA;
                await _context.SaveChangesAsync();
            }

            if (consulta.Status == StatusConsulta.CANCELADA && EstaAgendada(statusAnterior))
            {
                // O tutor cancelou: avisa o veterinário.
                if (FeitoPorOutraPessoa(consulta.VeterinarioId, dto.SolicitanteId))
                {
                    await NotificarCancelamentoAsync(consulta);
                }
                return consulta;
            }

            if (!EstaAgendada(consulta.Status)) return consulta;

            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, consulta.PetId);

            // Data ou hora mudou: avisa a outra pessoa.
            if (consulta.Data != dataAnterior || consulta.Hora != horaAnterior)
            {
                await AvisarOutraParteAsync(consulta, dto.SolicitanteId,
                    "Consulta remarcada",
                    $"A consulta de {pet} foi remarcada para {DescreverData(consulta)}.",
                    "consulta_remarcada");
            }

            // Passou a ser confirmada agora: avisa a outra pessoa.
            if (consulta.Status == StatusConsulta.CONFIRMADA && statusAnterior != StatusConsulta.CONFIRMADA)
            {
                await AvisarOutraParteAsync(consulta, dto.SolicitanteId,
                    "Consulta confirmada",
                    $"A consulta de {pet} em {DescreverData(consulta)} foi confirmada.",
                    "consulta_confirmada");
            }

            return consulta;
        }

        // O vet só pode mudar o status de Solicitada para Confirmada ou Cancelada (recusa).
        // O tutor é avisado. Feito aqui para não alterar o ConsultaService original.
        private async Task<Consulta> ResponderPedidoAsync(Consulta consulta, UpdateConsultaDto dto)
        {
            if (dto.Status != StatusConsulta.CONFIRMADA && dto.Status != StatusConsulta.CANCELADA)
            {
                throw new UnauthorizedAccessException(
                    "O veterinário só pode confirmar ou recusar a consulta pedida pelo tutor.");
            }
            if (consulta.Status != StatusConsulta.SOLICITADA)
            {
                throw new ArgumentException("Só é possível confirmar ou recusar uma consulta solicitada.", nameof(dto.Status));
            }

            consulta.Status = dto.Status.Value;
            await _context.SaveChangesAsync();

            var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, consulta.PetId);
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, consulta.PetId);
            var confirmou = consulta.Status == StatusConsulta.CONFIRMADA;
            await NotificacaoHelper.NotificarAsync(
                _notificacaoService,
                tutorId,
                confirmou ? "Consulta confirmada" : "Consulta recusada",
                confirmou
                    ? $"A consulta de {pet} em {DescreverData(consulta)} foi confirmada."
                    : $"O veterinário recusou a consulta de {pet} em {DescreverData(consulta)}.",
                confirmou ? "consulta_confirmada" : "consulta_recusada",
                consulta.Id);

            return consulta;
        }

        // Etapas de status que o tutor pode dar num pedido feito com um vet do PetLife:
        // - Solicitada: só cancelar (quem confirma é o vet);
        // - Confirmada: cancelar e, a partir do dia da consulta, Realizada ou Não compareceu.
        private static bool StatusPermitidoAoTutor(StatusConsulta atual, StatusConsulta novo, string? data)
        {
            if (atual == StatusConsulta.SOLICITADA)
            {
                return novo == StatusConsulta.CANCELADA;
            }

            if (atual == StatusConsulta.CONFIRMADA)
            {
                if (novo == StatusConsulta.CANCELADA) return true;
                if (novo == StatusConsulta.REALIZADA || novo == StatusConsulta.NAO_COMPARECEU)
                {
                    var hojeNoBrasil = DateTime.UtcNow.AddHours(-3).Date;
                    return DateTime.TryParse(data, System.Globalization.CultureInfo.InvariantCulture,
                            System.Globalization.DateTimeStyles.None, out var dia)
                        && dia.Date <= hojeNoBrasil;
                }
            }

            return false;
        }

        public async Task<bool> DeleteAsync(string id, string? solicitanteId = null)
        {
            // Guarda a consulta antes, porque depois de excluir ela não existe mais no banco.
            var consulta = await _original.GetByIdAsync(id);

            var removida = await _original.DeleteAsync(id, solicitanteId);

            // Excluir uma consulta ainda agendada equivale a cancelá-la.
            if (removida && consulta != null
                && EstaAgendada(consulta.Status)
                && FeitoPorOutraPessoa(consulta.VeterinarioId, solicitanteId))
            {
                await NotificarCancelamentoAsync(consulta);
            }

            return removida;
        }

        private static bool EstaAgendada(StatusConsulta status) =>
            status == StatusConsulta.SOLICITADA || status == StatusConsulta.CONFIRMADA;

        // Verdadeiro quando existe alguém para avisar e a ação não foi feita por essa mesma pessoa.
        private static bool FeitoPorOutraPessoa(string? quemRecebe, string? quemFez) =>
            !string.IsNullOrWhiteSpace(quemRecebe)
            && !string.Equals(quemRecebe, quemFez, StringComparison.Ordinal);

        private static string DescreverData(Consulta consulta)
        {
            var data = NotificacaoHelper.FormatarData(consulta.Data);
            return string.IsNullOrWhiteSpace(consulta.Hora) ? data : $"{data} às {consulta.Hora}";
        }

        // Avisa o veterinário e o tutor, menos quem fez a alteração.
        private async Task AvisarOutraParteAsync(Consulta consulta, string? quemFez, string titulo, string mensagem, string tipo)
        {
            var tutorId = await NotificacaoHelper.TutorDoPetAsync(_context, consulta.PetId);
            foreach (var userId in new[] { consulta.VeterinarioId, tutorId }.Distinct())
            {
                if (FeitoPorOutraPessoa(userId, quemFez))
                    await NotificacaoHelper.NotificarAsync(_notificacaoService, userId, titulo, mensagem, tipo, consulta.Id);
            }
        }

        private async Task NotificarCancelamentoAsync(Consulta consulta)
        {
            var pet = await NotificacaoHelper.NomeDoPetAsync(_context, consulta.PetId);
            await NotificacaoHelper.NotificarAsync(
                _notificacaoService,
                consulta.VeterinarioId,
                "Consulta cancelada",
                $"A consulta de {pet} em {DescreverData(consulta)} foi cancelada.",
                "consulta_cancelada",
                consulta.Id);
        }
    }
}
