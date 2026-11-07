import {
  getActiveModulesFromFilters,
  type PetSummary,
  type ReportFilters,
  type SelectableReportModule,
} from "../../services/reportService";
import styles from "./ReportFormModal.module.css";

type FilterStep = "scope" | "details" | "all";

interface ReportFiltersFieldsProps {
  filters: ReportFilters;
  onChange: (updated: ReportFilters) => void;
  availablePets?: PetSummary[];
  step?: FilterStep;
  lockProntuarioMode?: boolean;
}

const MODULE_PILLS: Array<{ id: SelectableReportModule; label: string; icon: string }> = [
  { id: "Consulta", label: "Consultas", icon: "🩺" },
  { id: "Agenda", label: "Agenda (Agendamentos)", icon: "📅" },
  { id: "Vacina", label: "Vacinas", icon: "💉" },
  { id: "Tratamento", label: "Tratamentos", icon: "💊" },
  { id: "Diario", label: "Diário do tutor", icon: "📖" },
  { id: "Documento", label: "Documentos", icon: "📄" },
];

export default function ReportFiltersFields({
  filters,
  onChange,
  availablePets = [],
  step = "all",
  lockProntuarioMode = false,
}: ReportFiltersFieldsProps) {
  const handleChange = <K extends keyof ReportFilters>(
    key: K,
    value: ReportFilters[K],
  ) => {
    onChange({ ...filters, [key]: value });
  };

  const isProntuario =
    lockProntuarioMode || filters.modoRelatorio === "prontuario_pet";
  const showScope = step === "scope" || step === "all";
  const showDetails = step === "details" || step === "all";

  const activeModules = getActiveModulesFromFilters(filters);

  const isAllSelected = activeModules.length === 0;

  const isModuleEnabled = (mod: SelectableReportModule): boolean => {
     if (isAllSelected) return true;

    return activeModules.includes(mod);
  };

  const handleToggleModulePill = (mod: SelectableReportModule) => {
  const current = [...activeModules];
  const exists = current.includes(mod);

  if (exists && current.length === 1) {
    return;
  }

  const next = exists
    ? current.filter((item) => item !== mod)
    : [...current, mod];

  onChange({
    ...filters,
    modulosSelecionados: next,
    tipoModulo: next.length === 1 ? next[0] : "Todos",
    tipoRegistro: next.length === 1 ? next[0] : "Todos",
  });
};

  const handleSelectAllPills = () => {
    onChange({
      ...filters,
      modulosSelecionados: [],
      tipoModulo: "Todos",
      tipoRegistro: "Todos",
    });
  };

  const handleSelectPet = (petId: string) => {
    const found = availablePets.find((pet) => pet.id === petId);

    onChange({
      ...filters,
      petId,
      petNome: found ? found.nome : petId ? filters.petNome : "",
    });
  };

  // MODO PRONTUÁRIO COMPLETO: apenas Pet, Período e Ordem
  if (isProntuario) {
    return (
      <div className={styles.filtersContainer}>
        <div className={styles.sectionBlock}>
          <h4 className={styles.sectionHeading}>1. Paciente (Pet)</h4>

          <div className={styles.grid3}>
            {availablePets.length > 0 && (
              <div className={styles.fieldGroup}>
                <label htmlFor="petSelect" className={styles.label}>
                  Selecionar pet cadastrado *
                </label>
                <select
                  id="petSelect"
                  className={styles.select}
                  value={filters.petId ?? ""}
                  onChange={(event) => handleSelectPet(event.target.value)}
                >
                  <option value="">Escolha um paciente...</option>
                  {availablePets.map((pet) => (
                    <option key={pet.id} value={pet.id}>
                      {pet.nome} ({pet.especie} · Tutor: {pet.tutorNome})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={styles.fieldGroup}>
              <label htmlFor="petNome" className={styles.label}>
                Ou digite o nome do pet *
              </label>
              <input
                id="petNome"
                type="text"
                className={styles.input}
                placeholder="Ex.: Nina, Lulu"
                required={!filters.petId}
                value={filters.petNome ?? ""}
                onChange={(event) => {
                  onChange({
                    ...filters,
                    petNome: event.target.value,
                    petId: "",
                  });
                }}
              />
            </div>
          </div>
        </div>

        <div className={styles.sectionBlock}>
          <h4 className={styles.sectionHeading}>2. Período e Ordem Cronológica</h4>

          <div className={styles.grid3}>
            <div className={styles.fieldGroup}>
              <label htmlFor="tipoPeriodo" className={styles.label}>
                Período do prontuário
              </label>
              <select
                id="tipoPeriodo"
                className={styles.select}
                value={filters.tipoPeriodo ?? "todos"}
                onChange={(event) =>
                  handleChange(
                    "tipoPeriodo",
                    event.target.value as ReportFilters["tipoPeriodo"],
                  )
                }
              >
                <option value="todos">Todo o histórico cadastrado</option>
                <option value="predefinido">Últimos dias</option>
                <option value="personalizado">Período específico (Datas)</option>
              </select>
            </div>

            {filters.tipoPeriodo === "predefinido" && (
              <div className={styles.fieldGroup}>
                <label htmlFor="periodoDias" className={styles.label}>
                  Intervalo de dias
                </label>
                <select
                  id="periodoDias"
                  className={styles.select}
                  value={filters.periodoDias ?? 30}
                  onChange={(event) =>
                    handleChange("periodoDias", Number(event.target.value))
                  }
                >
                  <option value={7}>Últimos 7 dias</option>
                  <option value={15}>Últimos 15 dias</option>
                  <option value={30}>Últimos 30 dias</option>
                  <option value={90}>Últimos 90 dias</option>
                  <option value={365}>Último ano</option>
                </select>
              </div>
            )}

            <div className={styles.fieldGroup}>
              <label htmlFor="ordenacao" className={styles.label}>
                Ordem dos registros
              </label>
              <select
                id="ordenacao"
                className={styles.select}
                value={filters.ordenacao ?? "antigo_recente"}
                onChange={(event) =>
                  handleChange(
                    "ordenacao",
                    event.target.value as ReportFilters["ordenacao"],
                  )
                }
              >
                <option value="antigo_recente">
                  Do mais antigo ao mais recente
                </option>
                <option value="recente_antigo">
                  Do mais recente ao mais antigo
                </option>
              </select>
            </div>
          </div>

          {filters.tipoPeriodo === "personalizado" && (
            <div className={styles.grid3}>
              <div className={styles.fieldGroup}>
                <label htmlFor="dataInicio" className={styles.label}>
                  Data inicial
                </label>
                <input
                  id="dataInicio"
                  type="date"
                  className={styles.input}
                  value={filters.dataInicio ?? ""}
                  onChange={(event) =>
                    handleChange("dataInicio", event.target.value)
                  }
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="dataFim" className={styles.label}>
                  Data final
                </label>
                <input
                  id="dataFim"
                  type="date"
                  className={styles.input}
                  value={filters.dataFim ?? ""}
                  onChange={(event) =>
                    handleChange("dataFim", event.target.value)
                  }
                />
              </div>
            </div>
          )}
        </div>

        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={filters.incluirObservacoes ?? true}
            onChange={(event) =>
              handleChange("incluirObservacoes", event.target.checked)
            }
          />
          <span>Incluir observações clínicas e relatos do tutor no PDF</span>
        </label>
      </div>
    );
  }

  // MODO RELATÓRIO AVULSO E MODELO DE RELATÓRIO
  return (
    <div className={styles.filtersContainer}>
      {showScope && (
        <>
          <div className={styles.sectionBlock}>
            <h4 className={styles.sectionHeading}>1. Período e Ordenação</h4>

            <div className={styles.grid3}>
              <div className={styles.fieldGroup}>
                <label htmlFor="tipoPeriodo" className={styles.label}>
                  Período
                </label>
                <select
                  id="tipoPeriodo"
                  className={styles.select}
                  value={filters.tipoPeriodo ?? "todos"}
                  onChange={(event) =>
                    handleChange(
                      "tipoPeriodo",
                      event.target.value as ReportFilters["tipoPeriodo"],
                    )
                  }
                >
                  <option value="todos">Todo o histórico</option>
                  <option value="predefinido">Últimos dias</option>
                  <option value="personalizado">Datas específicas</option>
                </select>
              </div>

              {filters.tipoPeriodo === "predefinido" && (
                <div className={styles.fieldGroup}>
                  <label htmlFor="periodoDias" className={styles.label}>
                    Intervalo
                  </label>
                  <select
                    id="periodoDias"
                    className={styles.select}
                    value={filters.periodoDias ?? 30}
                    onChange={(event) =>
                      handleChange("periodoDias", Number(event.target.value))
                    }
                  >
                    <option value={7}>Últimos 7 dias</option>
                    <option value={15}>Últimos 15 dias</option>
                    <option value={30}>Últimos 30 dias</option>
                    <option value={90}>Últimos 90 dias</option>
                    <option value={365}>Último ano</option>
                  </select>
                </div>
              )}

              <div className={styles.fieldGroup}>
                <label htmlFor="ordenacao" className={styles.label}>
                  Ordem cronológica
                </label>
                <select
                  id="ordenacao"
                  className={styles.select}
                  value={filters.ordenacao ?? "antigo_recente"}
                  onChange={(event) =>
                    handleChange(
                      "ordenacao",
                      event.target.value as ReportFilters["ordenacao"],
                    )
                  }
                >
                  <option value="antigo_recente">
                    Do mais antigo ao mais recente
                  </option>
                  <option value="recente_antigo">
                    Do mais recente ao mais antigo
                  </option>
                  <option value="pet_asc">Nome do pet (A - Z)</option>
                </select>
              </div>
            </div>

            {filters.tipoPeriodo === "personalizado" && (
              <div className={styles.grid3}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="dataInicio" className={styles.label}>
                    Data inicial
                  </label>
                  <input
                    id="dataInicio"
                    type="date"
                    className={styles.input}
                    value={filters.dataInicio ?? ""}
                    onChange={(event) =>
                      handleChange("dataInicio", event.target.value)
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="dataFim" className={styles.label}>
                    Data final
                  </label>
                  <input
                    id="dataFim"
                    type="date"
                    className={styles.input}
                    value={filters.dataFim ?? ""}
                    onChange={(event) =>
                      handleChange("dataFim", event.target.value)
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div className={styles.sectionBlock}>
            <h4 className={styles.sectionHeading}>2. Pet e Tutor</h4>

            <div className={styles.grid3}>
              {availablePets.length > 0 && (
                <div className={styles.fieldGroup}>
                  <label htmlFor="petSelect" className={styles.label}>
                    Pet cadastrado
                  </label>
                  <select
                    id="petSelect"
                    className={styles.select}
                    value={filters.petId ?? ""}
                    onChange={(event) => handleSelectPet(event.target.value)}
                  >
                    <option value="">Todos os pets</option>
                    {availablePets.map((pet) => (
                      <option key={pet.id} value={pet.id}>
                        {pet.nome} ({pet.especie} · Tutor: {pet.tutorNome})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className={styles.fieldGroup}>
                <label htmlFor="petNome" className={styles.label}>
                  Nome do pet
                </label>
                <input
                  id="petNome"
                  type="text"
                  className={styles.input}
                  placeholder="Ex.: Nina, Lulu (vazio = todos)"
                  value={filters.petNome ?? ""}
                  onChange={(event) => {
                    onChange({
                      ...filters,
                      petNome: event.target.value,
                      petId: "",
                    });
                  }}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="tutorNome" className={styles.label}>
                  Nome do tutor
                </label>
                <input
                  id="tutorNome"
                  type="text"
                  className={styles.input}
                  placeholder="Ex.: Maria, Carlos (vazio = todos)"
                  value={filters.tutorNome ?? ""}
                  onChange={(event) =>
                    handleChange("tutorNome", event.target.value)
                  }
                />
              </div>
            </div>
          </div>

          <div className={styles.sectionBlock}>
            <h4 className={styles.sectionHeading}>
              3. Quais dados deseja puxar? (Selecione uma ou mais opções)
            </h4>
            <p className={styles.helperText}>
              Clique nas pílulas para combinar livremente (ex.: só Consultas, Consultas + Vacinas, Agenda, etc.).
            </p>

            <div className={styles.modulePillsGroup} role="group" aria-label="Dados do relatório">
              <button
                type="button"
                className={`${styles.modulePill} ${isAllSelected ? styles.modulePillActive : ""}`}
                onClick={handleSelectAllPills}
              >
                ✨ Todos os dados
              </button>

              {MODULE_PILLS.map((pill) => {
                const selected = activeModules.includes(pill.id);
                return (
                  <button
                    key={pill.id}
                    type="button"
                    className={`${styles.modulePill} ${selected ? styles.modulePillActive : ""}`}
                    onClick={() => handleToggleModulePill(pill.id)}
                  >
                    <span>{pill.icon}</span>
                    <span>{pill.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {showDetails && (
        <>
          {isModuleEnabled("Agenda") && (
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionHeading}>📅 Filtros da Agenda do Veterinário</h4>
              <div className={styles.grid3}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="statusAgenda" className={styles.label}>
                    Tipo / Status na Agenda
                  </label>
                  <select
                    id="statusAgenda"
                    className={styles.select}
                    value={filters.statusAgenda ?? "Todos"}
                    onChange={(event) =>
                      handleChange(
                        "statusAgenda",
                        event.target.value as ReportFilters["statusAgenda"],
                      )
                    }
                  >
                    <option value="Todos">Todos os agendamentos</option>
                    <option value="CONFIRMADA">Consultas confirmadas</option>
                    <option value="SOLICITADA">Consultas solicitadas (pendentes)</option>
                    <option value="VACINA_AGENDADA">Vacinas e reforços agendados</option>
                    <option value="ROTINA">Rotina do pet (criada pelo tutor)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {isModuleEnabled("Consulta") && (
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionHeading}>🩺 Filtros de Consultas</h4>
              <div className={styles.grid3}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="tipoConsulta" className={styles.label}>
                    Tipo de atendimento
                  </label>
                  <select
                    id="tipoConsulta"
                    className={styles.select}
                    value={filters.tipoConsulta ?? "Todas"}
                    onChange={(event) =>
                      handleChange(
                        "tipoConsulta",
                        event.target.value as ReportFilters["tipoConsulta"],
                      )
                    }
                  >
                    <option value="Todas">Todas</option>
                    <option value="Rotina">Rotina</option>
                    <option value="Retorno">Retorno</option>
                    <option value="Emergência">Emergência</option>
                    <option value="Especialidade">Especialidade</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="termoConsulta" className={styles.label}>
                    Motivo, clínica ou diagnóstico
                  </label>
                  <input
                    id="termoConsulta"
                    type="text"
                    className={styles.input}
                    placeholder="Ex.: Check-up, dermatologia"
                    value={filters.termoConsulta ?? ""}
                    onChange={(event) =>
                      handleChange("termoConsulta", event.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {isModuleEnabled("Vacina") && (
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionHeading}>💉 Filtros de Vacinas</h4>

              <div className={styles.grid3}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="vacinaTipo" className={styles.label}>
                    Tipo da vacina
                  </label>
                  <input
                    id="vacinaTipo"
                    type="text"
                    className={styles.input}
                    placeholder="Ex.: V10, Antirrábica"
                    value={filters.vacinaTipo ?? ""}
                    onChange={(event) =>
                      handleChange("vacinaTipo", event.target.value)
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="vacinaFabricante" className={styles.label}>
                    Fabricante ou lote
                  </label>
                  <input
                    id="vacinaFabricante"
                    type="text"
                    className={styles.input}
                    placeholder="Ex.: Zoetis, LT-2026"
                    value={filters.vacinaFabricante ?? ""}
                    onChange={(event) =>
                      handleChange("vacinaFabricante", event.target.value)
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="vacinaOrigem" className={styles.label}>
                    Origem do registro
                  </label>
                  <select
                    id="vacinaOrigem"
                    className={styles.select}
                    value={filters.vacinaOrigem ?? "Todas"}
                    onChange={(event) =>
                      handleChange(
                        "vacinaOrigem",
                        event.target.value as ReportFilters["vacinaOrigem"],
                      )
                    }
                  >
                    <option value="Todas">Todas</option>
                    <option value="Tutor">Tutor</option>
                    <option value="Veterinário">Veterinário</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {isModuleEnabled("Tratamento") && (
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionHeading}>💊 Filtros de Tratamentos</h4>

              <div className={styles.grid3}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="medicamento" className={styles.label}>
                    Medicamento
                  </label>
                  <input
                    id="medicamento"
                    type="text"
                    className={styles.input}
                    placeholder="Ex.: Loratadina, Omeprazol"
                    value={filters.medicamento ?? ""}
                    onChange={(event) =>
                      handleChange("medicamento", event.target.value)
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="statusTratamento" className={styles.label}>
                    Status do tratamento
                  </label>
                  <select
                    id="statusTratamento"
                    className={styles.select}
                    value={filters.statusTratamento ?? "Todos"}
                    onChange={(event) =>
                      handleChange(
                        "statusTratamento",
                        event.target.value as ReportFilters["statusTratamento"],
                      )
                    }
                  >
                    <option value="Todos">Todos</option>
                    <option value="Ativo">Ativo</option>
                    <option value="Concluído">Concluído</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {(isModuleEnabled("Diario") || isModuleEnabled("Documento")) && (
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionHeading}>
                📖📄 Filtros de Diário e Documentos
              </h4>

              <div className={styles.grid3}>
                {isModuleEnabled("Diario") && (
                  <div className={styles.fieldGroup}>
                    <label htmlFor="termoDiario" className={styles.label}>
                      Diário (relato ou tag do tutor)
                    </label>
                    <input
                      id="termoDiario"
                      type="text"
                      className={styles.input}
                      placeholder="Ex.: Apetite, comportamento"
                      value={filters.termoDiario ?? ""}
                      onChange={(event) =>
                        handleChange("termoDiario", event.target.value)
                      }
                    />
                  </div>
                )}

                {isModuleEnabled("Documento") && (
                  <>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="documentoTitulo" className={styles.label}>
                        Título do documento
                      </label>
                      <input
                        id="documentoTitulo"
                        type="text"
                        className={styles.input}
                        placeholder="Ex.: Exame de sangue"
                        value={filters.documentoTitulo ?? ""}
                        onChange={(event) =>
                          handleChange("documentoTitulo", event.target.value)
                        }
                      />
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="documentoTipo" className={styles.label}>
                        Tipo de documento
                      </label>
                      <select
                        id="documentoTipo"
                        className={styles.select}
                        value={filters.documentoTipo ?? "Todos"}
                        onChange={(event) =>
                          handleChange(
                            "documentoTipo",
                            event.target.value as ReportFilters["documentoTipo"],
                          )
                        }
                      >
                        <option value="Todos">Todos</option>
                        <option value="Exame">Exame</option>
                        <option value="Receita">Receita</option>
                        <option value="Laudo">Laudo</option>
                        <option value="Atestado">Atestado</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={filters.incluirObservacoes ?? true}
              onChange={(event) =>
                handleChange("incluirObservacoes", event.target.checked)
              }
            />
            <span>Incluir observações clínicas e relatos do tutor no PDF</span>
          </label>
        </>
      )}
    </div>
  );
}