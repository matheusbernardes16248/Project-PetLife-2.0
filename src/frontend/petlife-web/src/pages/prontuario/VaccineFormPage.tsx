import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import FormSection from "../../components/prontuario/FormSection";
import { getPet } from "../../services/petService";
import { createVaccine } from "../../services/vaccineService";
import styles from "./VaccineFormPage.module.css";

function todayInputValue(): string {
  return new Date().toISOString().split("T")[0];
}

export default function VaccineFormPage() {
  const { petId = "" } = useParams<{ petId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";
  const returnPath = isVet
    ? `/vet/pacientes/${petId}/vacinas`
    : `/tutor/pets/${petId}/vacinas`;

  const [petName, setPetName] = useState("");
  const [tipo, setTipo] = useState("");
  const [dataAplicacao, setDataAplicacao] = useState(todayInputValue());
  const [fabricante, setFabricante] = useState("");
  const [lote, setLote] = useState("");
  const [intervaloReforco, setIntervaloReforco] = useState("");
  const [dataProximaDose, setDataProximaDose] = useState("");
  const [comprovanteUrl, setComprovanteUrl] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [alertaReforco, setAlertaReforco] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!petId) return;

    let isMounted = true;
    getPet(petId)
      .then((pet) => {
        if (isMounted && pet?.nome) setPetName(pet.nome);
      })
      .catch(() => {
        if (isMounted) setPetName("");
      });

    return () => {
      isMounted = false;
    };
  }, [petId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!tipo.trim() || !dataAplicacao) {
      setError("Preencha pelo menos o tipo da vacina e a data de aplicação.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await createVaccine({
        pet_id: petId,
        veterinario_id: isVet ? user?.id ?? null : null,
        tipo: tipo.trim(),
        data_aplicacao: dataAplicacao,
        data_proxima_dose: dataProximaDose || null,
        comprovante_url: comprovanteUrl.trim() || null,
        lote: lote.trim() || null,
        fabricante: fabricante.trim() || null,
        origem_registro: isVet ? "VETERINARIO" : "TUTOR",
        alerta_reforco: alertaReforco,
        observacoes: observacoes.trim() || null,
      });

      navigate(returnPath);
    } catch (err) {
      console.error("Erro ao salvar vacina:", err);
      setError("Não foi possível salvar a vacina. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProntuarioLayout showHeaderAndTabs={false}>
      <div className={styles.pageContainer}>
        <header className={styles.headerBlock}>
          <h1 className={styles.pageTitle}>Nova Vacina</h1>
          {petName && <p className={styles.petSubtitle}>Pet: {petName}</p>}
        </header>

        <div className={styles.formCard}>
          <form className={styles.form} onSubmit={handleSubmit}>
            <FormSection title="Dados da vacina" badge="Cadastro inicial">
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="tipo" className={styles.label}>
                    Tipo da vacina
                  </label>
                  <input
                    id="tipo"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: V10 (Polivalente)"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label htmlFor="dataAplicacao" className={styles.label}>
                    Data de aplicação
                  </label>
                  <input
                    id="dataAplicacao"
                    type="date"
                    className={styles.input}
                    value={dataAplicacao}
                    onChange={(e) => setDataAplicacao(e.target.value)}
                  />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="fabricante" className={styles.label}>
                    Fabricante
                  </label>
                  <input
                    id="fabricante"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: Zoetis"
                    value={fabricante}
                    onChange={(e) => setFabricante(e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label htmlFor="lote" className={styles.label}>
                    Lote
                  </label>
                  <input
                    id="lote"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: LT-2026-0987"
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                  />
                </div>
              </div>
            </FormSection>

            <FormSection title="Reforço e próximas doses" badge="Planejamento">
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="intervaloReforco" className={styles.label}>
                    Intervalo de reforço (dias)
                  </label>
                  <input
                    id="intervaloReforco"
                    type="number"
                    min={1}
                    className={styles.input}
                    placeholder="Ex: 365"
                    value={intervaloReforco}
                    onChange={(e) => setIntervaloReforco(e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label htmlFor="dataProximaDose" className={styles.label}>
                    Próxima dose
                  </label>
                  <input
                    id="dataProximaDose"
                    type="date"
                    className={styles.input}
                    value={dataProximaDose}
                    onChange={(e) => setDataProximaDose(e.target.value)}
                  />
                </div>
              </div>
            </FormSection>

            <FormSection title="Comprovante e origem" badge="Documentação">
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="comprovante" className={styles.label}>
                    Comprovante (URL)
                  </label>
                  <input
                    id="comprovante"
                    type="url"
                    className={styles.input}
                    placeholder="Link do comprovante/carteirinha"
                    value={comprovanteUrl}
                    onChange={(e) => setComprovanteUrl(e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label htmlFor="origem" className={styles.label}>
                    Origem do registro
                  </label>
                  <input
                    id="origem"
                    type="text"
                    className={styles.input}
                    value={isVet ? "Veterinário" : "Tutor"}
                    readOnly
                  />
                </div>
              </div>
            </FormSection>

            <FormSection title="Observações" badge="Notas">
              <div className={styles.fieldGroup}>
                <label htmlFor="observacoes" className={styles.label}>
                  Observações
                </label>
                <textarea
                  id="observacoes"
                  className={styles.textarea}
                  placeholder="Observações sobre a vacinação..."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                />
              </div>
            </FormSection>

            <FormSection title="Configurações" badge="Alertas">
              <label className={styles.switchRow}>
                <input
                  type="checkbox"
                  className={styles.switchInput}
                  checked={alertaReforco}
                  onChange={(e) => setAlertaReforco(e.target.checked)}
                />
                <span className={styles.switchLabel}>Emitir alerta de reforço</span>
              </label>
            </FormSection>

            {error && <p className={styles.errorMsg}>{error}</p>}

            <div className={styles.actionsRow}>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar vacina"}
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
