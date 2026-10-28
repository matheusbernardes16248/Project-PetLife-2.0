import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import FormSection from "./FormSection";
import Popup from "../common/Popup";
import { createConsulta } from "../../services/consultaService";
import { getApiErrorMessage } from "../../utils/apiError";
import type { Consulta, StatusConsulta } from "../../types";
import styles from "./VaccineFormModal.module.css";

interface ConsultaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (consulta: Consulta) => void;
  petId: string;
  petName?: string;
  isVet: boolean;
  userId?: string | null;
}

const STATUS_OPTIONS: { value: StatusConsulta; label: string }[] = [
  { value: "SOLICITADA", label: "Solicitada" },
  { value: "CONFIRMADA", label: "Confirmada" },
  { value: "REALIZADA", label: "Realizada" },
  { value: "CANCELADA", label: "Cancelada" },
  { value: "NAO_COMPARECEU", label: "Não compareceu" },
];

function todayInputValue(): string {
  return new Date().toISOString().split("T")[0];
}

export default function ConsultaFormModal({
  isOpen,
  onClose,
  onCreated,
  petId,
  petName,
  isVet,
  userId,
}: ConsultaFormModalProps) {
  const [tipoAtendimento, setTipoAtendimento] = useState("");
  const [clinica, setClinica] = useState("");
  const [data, setData] = useState(todayInputValue());
  const [hora, setHora] = useState("");
  const [status, setStatus] = useState<StatusConsulta>("SOLICITADA");
  const [valor, setValor] = useState("");
  const [motivo, setMotivo] = useState("");
  const [descricaoClinica, setDescricaoClinica] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorDialog, setErrorDialog] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTipoAtendimento("");
      setClinica("");
      setData(todayInputValue());
      setHora("");
      setStatus("SOLICITADA");
      setValor("");
      setMotivo("");
      setDescricaoClinica("");
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!tipoAtendimento.trim() || !data) {
      setError("Preencha pelo menos o tipo de atendimento e a data.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const created = await createConsulta({
        pet_id: petId,
        autor_id: userId ?? "",
        tutor_id: isVet ? null : userId ?? null,
        veterinario_id: isVet ? userId ?? null : null,
        clinica: clinica.trim() || null,
        data,
        hora: hora || null,
        tipo_atendimento: tipoAtendimento.trim(),
        motivo: motivo.trim() || null,
        status,
        origem_registro: isVet ? "VETERINARIO" : "TUTOR",
        descricao_clinica: isVet ? descricaoClinica.trim() || null : null,
        valor: valor ? Number(valor) : null,
      });

      onCreated(created);
      onClose();
    } catch (err) {
      console.error("Erro ao salvar consulta:", err);
      setErrorDialog(
        getApiErrorMessage(
          err,
          "Não foi possível salvar a consulta. Tente novamente.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className={styles.overlay} role="presentation" onClick={onClose}>
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="consulta-modal-title"
          onClick={(e) => e.stopPropagation()}
        >
          <header className={styles.header}>
            <div>
              <h2 id="consulta-modal-title" className={styles.title}>
                Nova Consulta
              </h2>
              {petName && <p className={styles.subtitle}>Pet: {petName}</p>}
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Fechar"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </header>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.body}>
              <FormSection title="Atendimento" badge="Informações principais">
                <div className={styles.fieldRow}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="tipoAtendimento" className={styles.label}>
                      Tipo de atendimento
                    </label>
                    <input
                      id="tipoAtendimento"
                      type="text"
                      className={styles.input}
                      placeholder="Ex: Consulta de rotina"
                      value={tipoAtendimento}
                      onChange={(e) => setTipoAtendimento(e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="clinica" className={styles.label}>
                      Clínica
                    </label>
                    <input
                      id="clinica"
                      type="text"
                      className={styles.input}
                      placeholder="Nome da clínica"
                      value={clinica}
                      onChange={(e) => setClinica(e.target.value)}
                    />
                  </div>
                </div>
              </FormSection>

              <FormSection title="Agendamento" badge="Data e valor">
                <div className={styles.fieldRow}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="data" className={styles.label}>
                      Data
                    </label>
                    <input
                      id="data"
                      type="date"
                      className={styles.input}
                      value={data}
                      onChange={(e) => setData(e.target.value)}
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="hora" className={styles.label}>
                      Hora
                    </label>
                    <input
                      id="hora"
                      type="time"
                      className={styles.input}
                      value={hora}
                      onChange={(e) => setHora(e.target.value)}
                    />
                  </div>
                </div>
                <div className={styles.fieldRow}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="status" className={styles.label}>
                      Status
                    </label>
                    <select
                      id="status"
                      className={styles.input}
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as StatusConsulta)
                      }
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="valor" className={styles.label}>
                      Valor (R$)
                    </label>
                    <input
                      id="valor"
                      type="number"
                      min={0}
                      step="0.01"
                      className={styles.input}
                      placeholder="0,00"
                      value={valor}
                      onChange={(e) => setValor(e.target.value)}
                    />
                  </div>
                </div>
              </FormSection>

              <FormSection title="Descrição clínica" badge="Motivo e diagnóstico">
                <div className={styles.fieldGroup}>
                  <label htmlFor="motivo" className={styles.label}>
                    Motivo
                  </label>
                  <input
                    id="motivo"
                    type="text"
                    className={styles.input}
                    placeholder="Motivo da consulta"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                  />
                </div>
                {isVet && (
                  <div className={styles.fieldGroup}>
                    <label htmlFor="descricaoClinica" className={styles.label}>
                      Descrição clínica
                    </label>
                    <textarea
                      id="descricaoClinica"
                      className={styles.textarea}
                      placeholder="Diagnóstico e observações clínicas..."
                      value={descricaoClinica}
                      onChange={(e) => setDescricaoClinica(e.target.value)}
                    />
                  </div>
                )}
              </FormSection>

              {error && <p className={styles.errorMsg}>{error}</p>}
            </div>

            <footer className={styles.footer}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={onClose}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar consulta"}
              </button>
            </footer>
          </form>
        </div>
      </div>

      <Popup
        isOpen={errorDialog !== null}
        title="Não foi possível salvar"
        message={errorDialog ?? ""}
        variant="error"
        onClose={() => setErrorDialog(null)}
      />
    </>
  );
}
