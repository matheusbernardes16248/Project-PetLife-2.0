import type { ReportFilters } from "../../services/reportService";
import styles from "./ReportFormModal.module.css";

interface ReportFiltersFieldsProps {
  filters: ReportFilters;
  onChange: (updated: ReportFilters) => void;
}

export default function ReportFiltersFields({ filters, onChange }: ReportFiltersFieldsProps) {
  const handleChange = <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className={styles.filtersContainer}>
      {/* Seção 1: Categoria, Consulta e Status */}
      <div className={styles.sectionBlock}>
        <h4 className={styles.sectionHeading}>1. Categoria e Status Clínico</h4>
        <div className={styles.grid3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="tipoRegistro" className={styles.label}>
              Tipo de Registro
            </label>
            <select
              id="tipoRegistro"
              className={styles.select}
              value={filters.tipoRegistro ?? "Todos"}
              onChange={(e) =>
                handleChange("tipoRegistro", e.target.value as ReportFilters["tipoRegistro"])
              }
            >
              <option value="Todos">Todos os registros</option>
              <option value="Consulta">Consultas</option>
              <option value="Tratamento">Tratamentos / Medicações</option>
              <option value="Vacina">Vacinas</option>
              <option value="Exame">Exames</option>
              <option value="Cirurgia">Cirurgias</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="tipoConsulta" className={styles.label}>
              Tipo de Consulta
            </label>
            <select
              id="tipoConsulta"
              className={styles.select}
              value={filters.tipoConsulta ?? "Todas"}
              onChange={(e) =>
                handleChange("tipoConsulta", e.target.value as ReportFilters["tipoConsulta"])
              }
            >
              <option value="Todas">Todas</option>
              <option value="Rotina">Rotina / Check-up</option>
              <option value="Retorno">Retorno</option>
              <option value="Emergência">Emergência</option>
              <option value="Especialidade">Especialidade</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="status" className={styles.label}>
              Status
            </label>
            <select
              id="status"
              className={styles.select}
              value={filters.status ?? "Todos"}
              onChange={(e) =>
                handleChange("status", e.target.value as ReportFilters["status"])
              }
            >
              <option value="Todos">Todos</option>
              <option value="Ativo">Ativos / Em andamento</option>
              <option value="Concluido">Concluídos</option>
              <option value="Cancelado">Cancelados</option>
            </select>
          </div>
        </div>
      </div>

      {/* Seção 2: Período Predefinido ou Datas Específicas */}
      <div className={styles.sectionBlock}>
        <h4 className={styles.sectionHeading}>2. Filtro de Período</h4>
        <div className={styles.grid3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="tipoPeriodo" className={styles.label}>
              Modo de Período
            </label>
            <select
              id="tipoPeriodo"
              className={styles.select}
              value={filters.tipoPeriodo ?? "predefinido"}
              onChange={(e) =>
                handleChange("tipoPeriodo", e.target.value as ReportFilters["tipoPeriodo"])
              }
            >
              <option value="predefinido">Período Predefinido</option>
              <option value="personalizado">Período Específico (Datas)</option>
              <option value="todos">Todo o Histórico</option>
            </select>
          </div>

          {filters.tipoPeriodo === "predefinido" && (
            <div className={styles.fieldGroup}>
              <label htmlFor="periodoDias" className={styles.label}>
                Intervalo Rápido
              </label>
              <select
                id="periodoDias"
                className={styles.select}
                value={filters.periodoDias ?? 30}
                onChange={(e) => handleChange("periodoDias", Number(e.target.value))}
              >
                <option value={7}>Últimos 7 dias</option>
                <option value={15}>Últimos 15 dias</option>
                <option value={30}>Últimos 30 dias</option>
                <option value={90}>Últimos 90 dias</option>
                <option value={180}>Últimos 6 meses</option>
                <option value={365}>Último ano</option>
              </select>
            </div>
          )}

          {filters.tipoPeriodo === "personalizado" && (
            <>
              <div className={styles.fieldGroup}>
                <label htmlFor="dataInicio" className={styles.label}>
                  Data Inicial
                </label>
                <input
                  id="dataInicio"
                  type="date"
                  className={styles.input}
                  value={filters.dataInicio ?? ""}
                  onChange={(e) => handleChange("dataInicio", e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="dataFim" className={styles.label}>
                  Data Final
                </label>
                <input
                  id="dataFim"
                  type="date"
                  className={styles.input}
                  value={filters.dataFim ?? ""}
                  onChange={(e) => handleChange("dataFim", e.target.value)}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Seção 3: Paciente (Pet) e Tutor */}
      <div className={styles.sectionBlock}>
        <h4 className={styles.sectionHeading}>3. Paciente (Pet) e Tutor</h4>
        <div className={styles.grid3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="petNome" className={styles.label}>
              Nome do Pet
            </label>
            <input
              id="petNome"
              type="text"
              className={styles.input}
              placeholder="Ex: Lulu, Thor (ou vazio para todos)"
              value={filters.petNome ?? ""}
              onChange={(e) => handleChange("petNome", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="especie" className={styles.label}>
              Espécie
            </label>
            <select
              id="especie"
              className={styles.select}
              value={filters.especie ?? "Todas"}
              onChange={(e) =>
                handleChange("especie", e.target.value as ReportFilters["especie"])
              }
            >
              <option value="Todas">Todas as espécies</option>
              <option value="Canino">Canino (Cão)</option>
              <option value="Felino">Felino (Gato)</option>
              <option value="Ave">Ave</option>
              <option value="Outro">Outros</option>
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="tutorNome" className={styles.label}>
              Nome do Tutor
            </label>
            <input
              id="tutorNome"
              type="text"
              className={styles.input}
              placeholder="Ex: Carlos, Maria..."
              value={filters.tutorNome ?? ""}
              onChange={(e) => handleChange("tutorNome", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Seção 4: Medicamento, Vacina e Ordenação */}
      <div className={styles.sectionBlock}>
        <h4 className={styles.sectionHeading}>4. Especificações Clínicas (Vacina / Medicamento)</h4>
        <div className={styles.grid3}>
          <div className={styles.fieldGroup}>
            <label htmlFor="medicamento" className={styles.label}>
              Medicamento / Princípio Ativo
            </label>
            <input
              id="medicamento"
              type="text"
              className={styles.input}
              placeholder="Ex: Amoxicilina, Omeprazol..."
              value={filters.medicamento ?? ""}
              onChange={(e) => handleChange("medicamento", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="vacina" className={styles.label}>
              Vacina / Imunizante
            </label>
            <input
              id="vacina"
              type="text"
              className={styles.input}
              placeholder="Ex: V10, Antirrábica, FeLV..."
              value={filters.vacina ?? ""}
              onChange={(e) => handleChange("vacina", e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="ordenacao" className={styles.label}>
              Ordenar Resultados Por
            </label>
            <select
              id="ordenacao"
              className={styles.select}
              value={filters.ordenacao ?? "data_desc"}
              onChange={(e) =>
                handleChange("ordenacao", e.target.value as ReportFilters["ordenacao"])
              }
            >
              <option value="data_desc">Data (Mais recentes primeiro)</option>
              <option value="data_asc">Data (Mais antigos primeiro)</option>
              <option value="pet_asc">Nome do Pet (A - Z)</option>
            </select>
          </div>
        </div>

        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={filters.incluirObservacoes ?? true}
            onChange={(e) => handleChange("incluirObservacoes", e.target.checked)}
          />
          <span>Incluir observações clínicas detalhadas no relatório gerado</span>
        </label>
      </div>
    </div>
  );
}