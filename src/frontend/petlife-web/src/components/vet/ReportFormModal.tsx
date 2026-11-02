import { useState, useEffect, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  DEFAULT_REPORT_FILTERS,
  type ReportFilters,
  type ReportTemplate,
} from "../../services/reportService";
import ReportFiltersFields from "./ReportFiltersFields";
import styles from "./ReportFormModal.module.css";

interface ReportFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create_template" | "edit_template" | "ad_hoc";
  initialTemplate?: ReportTemplate | null;
  onSubmitTemplate?: (dados: { nome: string; descricao?: string; filtros: ReportFilters }) => void;
  onUpdateTemplate?: (
    id: string,
    dados: { nome: string; descricao?: string; filtros: ReportFilters }
  ) => void;
  onExecuteReport?: (titulo: string, filtros: ReportFilters) => void;
}

export default function ReportFormModal({
  isOpen,
  onClose,
  mode,
  initialTemplate,
  onSubmitTemplate,
  onUpdateTemplate,
  onExecuteReport,
}: ReportFormModalProps) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_REPORT_FILTERS);

  useEffect(() => {
    if ((mode === "edit_template" || mode === "ad_hoc") && initialTemplate) {
      setNome(initialTemplate.nome);
      setDescricao(initialTemplate.descricao ?? "");
      setFilters({ ...DEFAULT_REPORT_FILTERS, ...initialTemplate.filtros });
    } else if (mode === "ad_hoc") {
      setNome("Relatório Clínico Personalizado");
      setDescricao("");
      setFilters(DEFAULT_REPORT_FILTERS);
    } else {
      setNome("");
      setDescricao("");
      setFilters(DEFAULT_REPORT_FILTERS);
    }
  }, [mode, initialTemplate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      nome: nome.trim(),
      descricao: descricao.trim() || undefined,
      filtros: filters,
    };

    if (mode === "create_template" && onSubmitTemplate) {
      onSubmitTemplate(payload);
    } else if (mode === "edit_template" && initialTemplate && onUpdateTemplate) {
      onUpdateTemplate(initialTemplate.id, payload);
    } else if (mode === "ad_hoc" && onExecuteReport) {
      onExecuteReport(nome.trim() || "Relatório Avulso", filters);
    }
    onClose();
  };

  const modalTitle =
    mode === "create_template"
      ? "Novo Modelo de Relatório"
      : mode === "edit_template"
      ? "Editar Modelo de Relatório"
      : "Emitir Relatório sem Modelo";

  const submitLabel =
    mode === "create_template"
      ? "Salvar Modelo"
      : mode === "edit_template"
      ? "Salvar Alterações"
      : "Emitir Relatório (PDF)";

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>{modalTitle}</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={styles.topFields}>
              <div className={styles.fieldGroup}>
                <label htmlFor="titulo" className={styles.label}>
                  {mode === "ad_hoc" ? "Título do Relatório *" : "Nome do Modelo *"}
                </label>
                <input
                  id="titulo"
                  type="text"
                  className={styles.input}
                  placeholder={
                    mode === "ad_hoc"
                      ? "Ex: Histórico Geral - Outubro"
                      : "Ex: Consultas do Mês"
                  }
                  value={nome}
                  required
                  onChange={(e) => setNome(e.target.value)}
                />
              </div>

              {(mode === "create_template" || mode === "edit_template") && (
                <div className={styles.fieldGroup}>
                  <label htmlFor="descricao" className={styles.label}>
                    Descrição Curta (Opcional)
                  </label>
                  <input
                    id="descricao"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: Utilizado para saber quais consultas realizou no mês"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                  />
                </div>
              )}
            </div>

            <ReportFiltersFields filters={filters} onChange={setFilters} />
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className={styles.submitBtn}>
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}