import type { Vaccine } from "../../types";
import {
  formatVaccineDate,
  formatVaccineDetails,
  formatVaccineApplication,
  vacinaExpirada,
} from "../../services/vaccineService";
import styles from "./VaccineCard.module.css";

interface VaccineCardProps {
  vaccine: Vaccine;
  onView?: (vaccine: Vaccine) => void;
  /** Veterinário registra um reforço (abre o modal direto no formulário). */
  onReforco?: (vaccine: Vaccine) => void;
  /** Veterinário confirma o agendamento (AGENDADA -> CONFIRMADA). */
  onConfirmar?: (vaccine: Vaccine) => void;
  /** Veterinário inicia/aplica a vacina confirmada (abre o registro clínico). */
  onIniciar?: (vaccine: Vaccine) => void;
}

// Decide o selo exibido no card conforme o estado da vacina.
function selo(vaccine: Vaccine): string | null {
  if (vaccine.status === "AGENDADA") return "Agendada";
  if (vaccine.status === "CONFIRMADA") return "Confirmada";
  if (vaccine.status === "EXPIRADA") return "Expirada";
  if (vaccine.reforco_pendente) return "Reforço";
  if (vaccine.situacao) return vaccine.situacao;
  if (vaccine.alerta_reforco) return "Reforço";
  return null;
}

export default function VaccineCard({
  vaccine,
  onView,
  onReforco,
  onConfirmar,
  onIniciar,
}: VaccineCardProps) {
  const details = formatVaccineDetails(vaccine);
  const application = formatVaccineApplication(vaccine);
  const expirada = vacinaExpirada(vaccine);

  // Ações do veterinário conforme o estado do agendamento.
  const podeConfirmar = Boolean(onConfirmar) && vaccine.status === "AGENDADA";
  const podeIniciar =
    Boolean(onIniciar) && vaccine.status === "CONFIRMADA" && !expirada;
  const podeReforco = Boolean(onReforco) && vaccine.status === "APLICADA";

  const seloTexto = selo(vaccine);
  const showActions =
    Boolean(onView) || podeConfirmar || podeIniciar || podeReforco;

  // Para agendamentos, mostramos a data agendada no lugar da aplicação.
  const dataPrincipalLabel =
    vaccine.status === "AGENDADA" || vaccine.status === "CONFIRMADA"
      ? "Agendada para"
      : "Aplicação";
  const dataPrincipalValor =
    vaccine.status === "AGENDADA" || vaccine.status === "CONFIRMADA"
      ? vaccine.data_agendada
      : vaccine.data_aplicacao;

  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.iconBox} aria-hidden="true">
          💉
        </div>
        <div className={styles.info}>
          <h3 className={styles.vaccineName}>{vaccine.tipo}</h3>
          {details && <span className={styles.vaccineMeta}>{details}</span>}
        </div>
        {seloTexto && <span className={styles.reminderBadge}>{seloTexto}</span>}
      </div>

      {application && <p className={styles.applicationMeta}>{application}</p>}

      <dl className={styles.datesRow}>
        <div className={styles.dateItem}>
          <dt className={styles.dateLabel}>{dataPrincipalLabel}</dt>
          <dd className={styles.dateValue}>
            {formatVaccineDate(dataPrincipalValor) || "—"}
          </dd>
        </div>
        <div className={styles.dateItem}>
          <dt className={styles.dateLabel}>Próxima dose</dt>
          <dd className={styles.dateValue}>
            {formatVaccineDate(vaccine.data_proxima_dose) || "—"}
          </dd>
        </div>
      </dl>

      {expirada && (
        <p className={styles.expiradaAviso}>
          Prazo de aplicação expirado.
        </p>
      )}

      {showActions && (
        <div className={styles.actionsRow}>
          {onView && (
            <button
              type="button"
              className={styles.viewBtn}
              onClick={() => onView(vaccine)}
            >
              Ver detalhes
            </button>
          )}
          {podeConfirmar && (
            <button
              type="button"
              className={styles.reforcoBtn}
              onClick={() => onConfirmar?.(vaccine)}
            >
              Confirmar
            </button>
          )}
          {podeIniciar && (
            <button
              type="button"
              className={styles.reforcoBtn}
              onClick={() => onIniciar?.(vaccine)}
            >
              Iniciar
            </button>
          )}
          {podeReforco && (
            <button
              type="button"
              className={styles.reforcoBtn}
              onClick={() => onReforco?.(vaccine)}
            >
              Registrar reforço
            </button>
          )}
        </div>
      )}
    </article>
  );
}
