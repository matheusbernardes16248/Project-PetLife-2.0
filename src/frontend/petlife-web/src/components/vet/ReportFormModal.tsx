import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  DEFAULT_REPORT_FILTERS,
  getActiveModulesFromFilters,
  type PetSummary,
  type ReportFilters,
  type ReportTemplate,
} from "../../services/reportService";
import ReportFiltersFields from "./ReportFiltersFields";
import styles from "./ReportFormModal.module.css";

type Step = 1 | 2 | 3;

interface ReportFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create_template" | "edit_template" | "ad_hoc" | "prontuario_pet";
  initialTemplate?: ReportTemplate | null;
  availablePets?: PetSummary[];
  onSubmitTemplate?: (dados: {
    nome: string;
    descricao?: string;
    filtros: ReportFilters;
  }) => void;
  onUpdateTemplate?: (
    id: string,
    dados: { nome: string; descricao?: string; filtros: ReportFilters },
  ) => void;
  onExecuteReport?: (titulo: string, filtros: ReportFilters) => void;
}

export default function ReportFormModal({
  isOpen,
  onClose,
  mode,
  initialTemplate,
  availablePets = [],
  onSubmitTemplate,
  onUpdateTemplate,
  onExecuteReport,
}: ReportFormModalProps) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_REPORT_FILTERS);
  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const isTemplateMode = mode === "create_template" || mode === "edit_template";
  const isProntuario = mode === "prontuario_pet";
  const isAdHoc = mode === "ad_hoc";

  useEffect(() => {
    if (!isOpen) return;

    setStep(1);
    setError("");

    if ((mode === "edit_template" || mode === "ad_hoc") && initialTemplate) {
      const initialMods = getActiveModulesFromFilters(initialTemplate.filtros);
      setNome(initialTemplate.nome);
      setDescricao(initialTemplate.descricao ?? "");
      setFilters({
        ...DEFAULT_REPORT_FILTERS,
        ...initialTemplate.filtros,
        modulosSelecionados: initialMods,
      });
    } else if (mode === "prontuario_pet") {
      setNome("Prontuário Clínico Completo");
      setDescricao("");
      setFilters({
        ...DEFAULT_REPORT_FILTERS,
        modoRelatorio: "prontuario_pet",
        tipoModulo: "Todos",
        modulosSelecionados: [],
        tipoPeriodo: "todos",
        ordenacao: "antigo_recente",
      });
    } else if (mode === "ad_hoc") {
      setNome("Relatório Clínico Personalizado");
      setDescricao("");
      setFilters({
        ...DEFAULT_REPORT_FILTERS,
        modoRelatorio: "filtros",
        modulosSelecionados: [],
      });
    } else {
      setNome("");
      setDescricao("");
      setFilters({
        ...DEFAULT_REPORT_FILTERS,
        modoRelatorio: "filtros",
        modulosSelecionados: [],
      });
    }
  }, [mode, initialTemplate, isOpen]);

  if (!isOpen) return null;

  const totalSteps = isProntuario ? 1 : isAdHoc ? 2 : 3;
  const stepTitles = isAdHoc
    ? ["Período, Pet e Dados", "Filtros finos e revisão"]
    : ["Identificação do modelo", "Escopo e Dados", "Filtros finos e revisão"];

  const handleNext = () => {
  setError("");

  if (isTemplateMode && step === 1) {
    const nomeValido = nome.trim().length > 0;

    if (!nomeValido) {
      setError("Informe o nome do modelo para continuar.");
      return;
    }
  }

  setStep((current) => {
    return Math.min(totalSteps, current + 1) as Step;
  });
};

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (isProntuario && !filters.petId && !filters.petNome?.trim()) {
      setError("Selecione um pet cadastrado ou digite o nome do pet.");
      return;
    }

    const selectedPet = availablePets.find((pet) => pet.id === filters.petId);
    const activeMods = getActiveModulesFromFilters(filters);

    const autoTitle = isProntuario
      ? `Prontuário Completo - ${selectedPet?.nome || filters.petNome || "Pet"}`
      : activeMods.length > 0
        ? `Relatório - ${activeMods.join(", ")}`
        : "Relatório Clínico Geral";

    const finalTitle = nome.trim() || autoTitle;

    const payload = {
      nome: finalTitle,
      descricao: descricao.trim() || undefined,
      filtros: filters,
    };

    if (mode === "create_template" && onSubmitTemplate) {
      onSubmitTemplate(payload);
    } else if (mode === "edit_template" && initialTemplate && onUpdateTemplate) {
      onUpdateTemplate(initialTemplate.id, payload);
    } else if ((isAdHoc || isProntuario) && onExecuteReport) {
      onExecuteReport(finalTitle, filters);
    }

    onClose();
  };

  const selectedPet = availablePets.find((pet) => pet.id === filters.petId);
  const activeModules = getActiveModulesFromFilters(filters);
  const modulesLabel =
    activeModules.length === 0 ? "Todos os dados" : activeModules.join(", ");

  const periodName =
    filters.tipoPeriodo === "personalizado"
      ? `${filters.dataInicio || "Sem início"} a ${filters.dataFim || "Sem fim"}`
      : filters.tipoPeriodo === "predefinido"
        ? `Últimos ${filters.periodoDias ?? 30} dias`
        : "Todo o histórico";

  const orderName =
    filters.ordenacao === "recente_antigo"
      ? "Do mais recente ao mais antigo"
      : filters.ordenacao === "pet_asc"
        ? "Nome do pet (A - Z)"
        : "Do mais antigo ao mais recente";

  const modalTitle = isTemplateMode
    ? mode === "create_template"
      ? "Novo modelo de relatório"
      : "Editar modelo de relatório"
    : isProntuario
      ? "Emitir prontuário completo do pet"
      : "Emitir relatório avulso";

  const submitLabel = isTemplateMode
    ? mode === "create_template"
      ? "Salvar modelo"
      : "Salvar alterações"
    : "Gerar PDF";

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <h2 id="report-modal-title" className={styles.title}>
              {modalTitle}
            </h2>
            <p className={styles.stepCaption}>
              {isProntuario
                ? "Escolha o paciente, o período e a ordem para baixar o prontuário completo."
                : `Etapa ${step} de ${totalSteps}: ${stepTitles[step - 1]}`}
            </p>
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        {!isProntuario && (
          <div
            className={styles.stepper}
            style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
            aria-label="Progresso do formulário"
          >
            {stepTitles.map((title, index) => {
              const number = index + 1;
              const active = number === step;
              const complete = number < step;

              return (
                <div
                  key={title}
                  className={[
                    styles.stepItem,
                    active ? styles.stepItemActive : "",
                    complete ? styles.stepItemComplete : "",
                  ].join(" ")}
                  aria-current={active ? "step" : undefined}
                >
                  <span className={styles.stepNumber}>{number}</span>
                  <span>{title}</span>
                </div>
              );
            })}
          </div>
        )}

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className={styles.body}>
            {/* MODO 1: PRONTUÁRIO COMPLETO (TELA ÚNICA DIRETA) */}
            {isProntuario && (
              <ReportFiltersFields
                filters={filters}
                onChange={setFilters}
                availablePets={availablePets}
                lockProntuarioMode
              />
            )}

            {/* MODO 2: RELATÓRIO AVULSO (2 ETAPAS, SEM PEDIR NOME DE MODELO NO INÍCIO) */}
            {isAdHoc && step === 1 && (
              <ReportFiltersFields
                filters={filters}
                onChange={setFilters}
                availablePets={availablePets}
                step="scope"
              />
            )}

            {isAdHoc && step === 2 && (
              <>
                <ReportFiltersFields
                  filters={filters}
                  onChange={setFilters}
                  availablePets={availablePets}
                  step="details"
                />

                <section className={styles.summaryCard}>
                  <h3 className={styles.sectionHeading}>Resumo do relatório avulso</h3>
                  <dl className={styles.summaryList}>
                    <div>
                      <dt>Pet</dt>
                      <dd>{selectedPet?.nome || filters.petNome || "Todos os pets"}</dd>
                    </div>
                    <div>
                      <dt>Tutor</dt>
                      <dd>{filters.tutorNome || selectedPet?.tutorNome || "Todos os tutores"}</dd>
                    </div>
                    <div>
                      <dt>Dados selecionados</dt>
                      <dd>{modulesLabel}</dd>
                    </div>
                    <div>
                      <dt>Período</dt>
                      <dd>{periodName}</dd>
                    </div>
                    <div>
                      <dt>Ordenação</dt>
                      <dd>{orderName}</dd>
                    </div>
                  </dl>
                </section>
              </>
            )}

            {/* MODO 3: CRIAR OU EDITAR MODELO (3 ETAPAS, COMEÇANDO PELO NOME DO MODELO) */}
            {isTemplateMode && step === 1 && (
              <section className={styles.sectionBlock}>
                <h3 className={styles.sectionHeading}>Identificação do Modelo</h3>
                <p className={styles.helperText}>
                  Dê um nome fácil de reconhecer para reutilizar este modelo sempre que precisar.
                </p>

                <div className={styles.topFields}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="titulo" className={styles.label}>
                      Nome do modelo *
                    </label>
                    <input
                      id="titulo"
                      type="text"
                      className={styles.input}
                      placeholder="Ex.: Consultas e Vacinas do Mês"
                      value={nome}
                      required
                      maxLength={80}
                      onChange={(event) => setNome(event.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="descricao" className={styles.label}>
                      Descrição curta <span>(opcional)</span>
                    </label>
                    <input
                      id="descricao"
                      type="text"
                      className={styles.input}
                      placeholder="Ex.: Acompanhamento mensal de pacientes"
                      value={descricao}
                      maxLength={140}
                      onChange={(event) => setDescricao(event.target.value)}
                    />
                  </div>
                </div>
              </section>
            )}

            {isTemplateMode && step === 2 && (
              <ReportFiltersFields
                filters={filters}
                onChange={setFilters}
                availablePets={availablePets}
                step="scope"
              />
            )}

            {isTemplateMode && step === 3 && (
              <>
                <ReportFiltersFields
                  filters={filters}
                  onChange={setFilters}
                  availablePets={availablePets}
                  step="details"
                />

                <section className={styles.summaryCard}>
                  <h3 className={styles.sectionHeading}>Resumo do modelo</h3>
                  <dl className={styles.summaryList}>
                    <div>
                      <dt>Nome do modelo</dt>
                      <dd>{nome || "Modelo personalizado"}</dd>
                    </div>
                    <div>
                      <dt>Pet</dt>
                      <dd>{selectedPet?.nome || filters.petNome || "Todos os pets"}</dd>
                    </div>
                    <div>
                      <dt>Dados incluídos</dt>
                      <dd>{modulesLabel}</dd>
                    </div>
                    <div>
                      <dt>Período</dt>
                      <dd>{periodName}</dd>
                    </div>
                    <div>
                      <dt>Ordenação</dt>
                      <dd>{orderName}</dd>
                    </div>
                  </dl>
                </section>
              </>
            )}

            {error && <p className={styles.errorMessage}>{error}</p>}
          </div>

          <div className={styles.footer}>
            {step > 1 ? (
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => {
                  setError("");
                  setStep((current) => (current - 1) as Step);
                }}
              >
                Voltar
              </button>
            ) : (
              <button type="button" className={styles.cancelBtn} onClick={onClose}>
                Cancelar
              </button>
            )}

            {step < totalSteps ? (
              <button type="button" className={styles.submitBtn} onClick={handleNext}>
                Continuar
              </button>
            ) : (
              <button type="submit" className={styles.submitBtn}>
                {submitLabel}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}