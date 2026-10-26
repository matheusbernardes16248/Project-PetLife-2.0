import { useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import { createTreatment } from "../../services/treatmentService";
import styles from "./TreatmentFormPage.module.css";

export default function TreatmentFormPage() {
  const { petId = "pet-1" } = useParams<{ petId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";
  const returnPath = isVet
    ? `/vet/pacientes/${petId}/tratamentos`
    : `/tutor/pets/${petId}/tratamentos`;

  const [medicamento, setMedicamento] = useState("");
  const [dose, setDose] = useState("");
  const [frequenciaHoras, setFrequenciaHoras] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [status, setStatus] = useState<"Ativo" | "Concluído">("Ativo");
  const [observacoes, setObservacoes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!medicamento.trim() || !dose.trim() || !dataInicio) {
      setError("Preencha pelo menos o medicamento, a dose e a data de início.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await createTreatment({
        pet_id: petId,
        veterinario_id: isVet ? user?.id ?? null : null,
        medicamento: medicamento.trim(),
        dose: dose.trim(),
        frequencia_horas: frequenciaHoras ? Number(frequenciaHoras) : null,
        data_inicio: dataInicio,
        data_fim: dataFim || null,
        ativo: status === "Ativo",
        observacoes: observacoes.trim() || null,
      });

      navigate(returnPath);
    } catch (err) {
      console.error("Erro ao salvar tratamento:", err);
      setError("Não foi possível salvar o tratamento. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProntuarioLayout showHeaderAndTabs={false}>
      <div className={styles.pageContainer}>
        <header className={styles.headerBlock}>
          <h1 className={styles.pageTitle}>Novo Tratamento</h1>
          <p className={styles.petSubtitle}>Pet: Lulu</p>
        </header>

        <div className={styles.formCard}>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.fieldGroup}>
              <label htmlFor="medicamento" className={styles.label}>
                Medicamento
              </label>
              <input
                id="medicamento"
                type="text"
                className={styles.input}
                placeholder="Ex: Omeprazol"
                value={medicamento}
                onChange={(e) => setMedicamento(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="dose" className={styles.label}>
                Dose
              </label>
              <input
                id="dose"
                type="text"
                className={styles.input}
                placeholder="Ex: 10 mg"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="frequencia" className={styles.label}>
                Frequência (horas)
              </label>
              <input
                id="frequencia"
                type="number"
                min={1}
                className={styles.input}
                placeholder="Ex: 24"
                value={frequenciaHoras}
                onChange={(e) => setFrequenciaHoras(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="dataInicio" className={styles.label}>
                Data de início
              </label>
              <input
                id="dataInicio"
                type="date"
                className={styles.input}
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="dataFim" className={styles.label}>
                Data de fim
              </label>
              <input
                id="dataFim"
                type="date"
                className={styles.input}
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="status" className={styles.label}>
                Status
              </label>
              <select
                id="status"
                className={styles.select}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "Ativo" | "Concluído")
                }
              >
                <option value="Ativo">Ativo</option>
                <option value="Concluído">Concluído</option>
              </select>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="observacoes" className={styles.label}>
                Observações
              </label>
              <textarea
                id="observacoes"
                className={styles.textarea}
                placeholder="Observações sobre o tratamento..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            {error && <p className={styles.errorMsg}>{error}</p>}

            <div className={styles.actionsRow}>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar tratamento"}
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => navigate(returnPath)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProntuarioLayout>
  );
}