import type { Consulta } from "../../types";
import {
  STATUS_CONSULTA_LABEL,
  formatConsultaDate,
  formatConsultaValor,
} from "../../services/consultaService";
import styles from "./ConsultaCard.module.css";

interface ConsultaCardProps {
  consulta: Consulta;
  onView?: (consulta: Consulta) => void;
  onDelete?: (consulta: Consulta) => void;
  /** Veterinário aceita a consulta solicitada (SOLICITADA → CONFIRMADA). */
  onAccept?: (consulta: Consulta) => void;
  /** Veterinário recusa a consulta solicitada (SOLICITADA → CANCELADA). */
  onReject?: (consulta: Consulta) => void;
  /** Veterinário inicia o atendimento de uma consulta confirmada. */
  onStart?: (consulta: Consulta) => void;
  /** Exibe o selo de status da consulta. Padrão: true. */
  showStatus?: boolean;
  /** Sobrescreve o texto do selo de status (ex.: "Aguardando confirmação"). */
  statusLabel?: string;
}

const STATUS_CLASS: Record<string, string> = {
  SOLICITADA: "statusSolicitada",
  CONFIRMADA: "statusConfirmada",
  REALIZADA: "statusRealizada",
  CANCELADA: "statusCancelada",
  NAO_COMPARECEU: "statusCancelada",
};

export default function ConsultaCard({
  consulta,
  onView,
  onDelete,
  onAccept,
  onReject,
  onStart,
  showStatus = true,
  statusLabel,
}: ConsultaCardProps) {
  const dataHora = [formatConsultaDate(consulta.data), consulta.hora]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" • ");
  const valor = formatConsultaValor(consulta.valor);
  const statusClass = STATUS_CLASS[consulta.status] ?? "statusSolicitada";

  // Ações de transição só fazem sentido em determinados status.
  const podeAceitarRecusar = consulta.status === "SOLICITADA";
  const podeIniciar = consulta.status === "CONFIRMADA";
  const showAccept = Boolean(onAccept) && podeAceitarRecusar;
  const showReject = Boolean(onReject) && podeAceitarRecusar;
  const showStart = Boolean(onStart) && podeIniciar;

  const hasActions =
    Boolean(onView) ||
    Boolean(onDelete) ||
    showAccept ||
    showReject ||
    showStart;

  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.iconBox} aria-hidden="true">
          🩺
        </div>
        <div className={styles.info}>
          <h3 className={styles.consultaTitle}>{consulta.tipo_atendimento}</h3>
          {consulta.clinica && (
            <span className={styles.consultaMeta}>{consulta.clinica}</span>
          )}
        </div>
        {showStatus && (
          <span className={`${styles.statusBadge} ${styles[statusClass]}`}>
            {statusLabel ?? STATUS_CONSULTA_LABEL[consulta.status]}
          </span>
        )}
      </div>

      <dl className={styles.infoRow}>
        <div className={styles.infoItem}>
          <dt className={styles.infoLabel}>Data</dt>
          <dd className={styles.infoValue}>{dataHora || "—"}</dd>
        </div>
        <div className={styles.infoItem}>
          <dt className={styles.infoLabel}>Valor</dt>
          <dd className={styles.infoValue}>{valor || "—"}</dd>
        </div>
      </dl>

      {consulta.motivo && <p className={styles.motivo}>{consulta.motivo}</p>}

      {hasActions && (
        <div className={styles.actionsRow}>
          {showAccept && (
            <button
              type="button"
              className={styles.acceptBtn}
              onClick={() => onAccept?.(consulta)}
            >
              Aceitar
            </button>
          )}
          {showReject && (
            <button
              type="button"
              className={styles.rejectBtn}
              onClick={() => onReject?.(consulta)}
            >
              Recusar
            </button>
          )}
          {showStart && (
            <button
              type="button"
              className={styles.startBtn}
              onClick={() => onStart?.(consulta)}
            >
              Iniciar
            </button>
          )}
          {onView && (
            <button
              type="button"
              className={styles.viewBtn}
              onClick={() => onView(consulta)}
            >
              Ver detalhes
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => onDelete(consulta)}
            >
              Excluir
            </button>
          )}
        </div>
      )}
    </article>
  );
}
