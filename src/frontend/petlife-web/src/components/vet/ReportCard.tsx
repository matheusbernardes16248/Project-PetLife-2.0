import { Play, Trash2, Pencil } from "lucide-react";
import type { ReportTemplate } from "../../services/reportService";
import styles from "./ReportCard.module.css";

interface ReportCardProps {
  template: ReportTemplate;
  onRun: (template: ReportTemplate) => void;
  onEdit: (template: ReportTemplate) => void;
  onDelete: (template: ReportTemplate) => void;
}

export default function ReportCard({
  template,
  onRun,
  onEdit,
  onDelete,
}: ReportCardProps) {
  const { filtros } = template;

  const resumoPeriodo =
    filtros.tipoPeriodo === "personalizado"
      ? `${filtros.dataInicio || "Início"} até ${filtros.dataFim || "Hoje"}`
      : filtros.tipoPeriodo === "todos"
      ? "Todo o histórico"
      : `Últimos ${filtros.periodoDias ?? 30} dias`;

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconBox} aria-hidden="true">
          📊
        </div>
        <div className={styles.headerInfo}>
          <h3 className={styles.title}>{template.nome}</h3>
          {template.descricao && <p className={styles.meta}>{template.descricao}</p>}
        </div>
      </div>

      <div className={styles.badges}>
        <span className={styles.badge}>Categoria: {filtros.tipoRegistro ?? "Todos"}</span>
        <span className={styles.badge}>Período: {resumoPeriodo}</span>
        {filtros.especie && filtros.especie !== "Todas" && (
          <span className={styles.badge}>Espécie: {filtros.especie}</span>
        )}
        {filtros.petNome && <span className={styles.badge}>Pet: {filtros.petNome}</span>}
        {filtros.tutorNome && <span className={styles.badge}>Tutor: {filtros.tutorNome}</span>}
        {filtros.medicamento && (
          <span className={styles.badge}>Med.: {filtros.medicamento}</span>
        )}
        {filtros.vacina && <span className={styles.badge}>Vacina: {filtros.vacina}</span>}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.editBtn}
          onClick={() => onEdit(template)}
        >
          <Pencil size={14} />
          Editar
        </button>
        <button
          type="button"
          className={styles.deleteBtn}
          onClick={() => onDelete(template)}
        >
          <Trash2 size={15} />
          Excluir
        </button>
        <button
          type="button"
          className={styles.runBtn}
          onClick={() => onRun(template)}
        >
          <Play size={14} />
          Emitir Relatório
        </button>
      </div>
    </article>
  );
}