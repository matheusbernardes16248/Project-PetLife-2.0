import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  addReforco,
  formatVaccineDate,
} from "../../services/vaccineService";
import { getApiErrorMessage } from "../../utils/apiError";
import type { Vaccine } from "../../types";
import base from "./ConsultaDetailsModal.module.css";
import styles from "./VaccineDetailsModal.module.css";

interface VaccineDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaccine: Vaccine | null;
  /** Permite registrar reforço (ex.: visão do veterinário). */
  podeRegistrarReforco?: boolean;
  /** Abre já no formulário de reforço (ex.: botão "Reforço" do card). */
  abrirFormReforco?: boolean;
  /** Nome de quem está registrando (pré-preenche "aplicado por"). */
  aplicadoPorPadrao?: string;
  /** Chamado com a vacina atualizada após registrar um reforço. */
  onReforcoAdded?: (vaccine: Vaccine) => void;
  /** Abre a edição da vacina (só disponível na janela de 24h após o registro). */
  onEditar?: (vaccine: Vaccine) => void;
}

// A vacina só pode ser editada até 24h após o registro (criado_at).
function dentroDaJanelaDeEdicao(criadoAt?: string): boolean {
  if (!criadoAt) return false;
  const criado = new Date(criadoAt);
  if (Number.isNaN(criado.getTime())) return false;
  const horas = (Date.now() - criado.getTime()) / (1000 * 60 * 60);
  return horas >= 0 && horas < 24;
}

function todayInputValue(): string {
  return new Date().toISOString().split("T")[0];
}

export default function VaccineDetailsModal({
  isOpen,
  onClose,
  vaccine,
  podeRegistrarReforco = false,
  abrirFormReforco = false,
  aplicadoPorPadrao = "",
  onReforcoAdded,
  onEditar,
}: VaccineDetailsModalProps) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [data, setData] = useState(todayInputValue());
  const [lote, setLote] = useState("");
  const [aplicadoPor, setAplicadoPor] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [teraProximo, setTeraProximo] = useState(false);
  const [proximaDose, setProximaDose] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Reseta o formulário sempre que o modal abre ou troca de vacina.
  useEffect(() => {
    if (!isOpen) return;
    setMostrarForm(podeRegistrarReforco && abrirFormReforco);
    setData(todayInputValue());
    setLote("");
    setAplicadoPor(aplicadoPorPadrao);
    setObservacoes("");
    setTeraProximo(false);
    setProximaDose("");
    setError(null);
  }, [isOpen, vaccine, aplicadoPorPadrao, abrirFormReforco, podeRegistrarReforco]);

  if (!isOpen || !vaccine) return null;

  const rows: { label: string; value: string }[] = [
    { label: "Vacina", value: vaccine.tipo || "—" },
    { label: "Aplicação", value: formatVaccineDate(vaccine.data_aplicacao) || "—" },
    { label: "Próxima dose", value: formatVaccineDate(vaccine.data_proxima_dose) || "—" },
    { label: "Lote", value: vaccine.lote || "—" },
    { label: "Fabricante", value: vaccine.fabricante || "—" },
    { label: "Laboratório", value: vaccine.laboratorio || "—" },
    { label: "Dose", value: vaccine.dose || "—" },
    { label: "Via de administração", value: vaccine.via_administracao || "—" },
    { label: "Local de aplicação", value: vaccine.local_aplicacao || "—" },
    { label: "Situação", value: vaccine.situacao || "—" },
    { label: "Observações", value: vaccine.observacoes || "—" },
  ];

  const reforcos = vaccine.reforcos ?? [];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!data) {
      setError("Informe a data de aplicação do reforço.");
      return;
    }
    if (teraProximo && !proximaDose) {
      setError("Informe a data do próximo reforço.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const atualizada = await addReforco(vaccine.id, {
        data_aplicacao: data,
        lote: lote.trim() || null,
        aplicado_por: aplicadoPor.trim() || null,
        observacoes: observacoes.trim() || null,
        tera_proximo_reforco: teraProximo,
        proxima_dose: teraProximo ? proximaDose : null,
      });
      onReforcoAdded?.(atualizada);
      setMostrarForm(false);
      setLote("");
      setObservacoes("");
      setTeraProximo(false);
      setProximaDose("");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Não foi possível registrar o reforço. Tente novamente.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={base.overlay} role="presentation" onClick={onClose}>
      <div
        className={base.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vaccine-details-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={base.header}>
          <div>
            <h2 id="vaccine-details-title" className={base.title}>
              Detalhes da vacina
            </h2>
            <p className={base.subtitle}>{vaccine.tipo}</p>
          </div>
          <button
            type="button"
            className={base.closeBtn}
            aria-label="Fechar"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <div className={base.body}>
          <dl className={base.detailsGrid}>
            {rows.map((row) => (
              <div key={row.label} className={base.detailItem}>
                <dt className={base.detailLabel}>{row.label}</dt>
                <dd className={base.detailValue}>{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className={base.docsSection}>
            <h3 className={base.docsTitle}>Reforços</h3>
            {reforcos.length === 0 ? (
              <p className={base.docsEmpty}>Nenhum reforço registrado.</p>
            ) : (
              <ul className={base.docsList}>
                {reforcos.map((reforco, index) => {
                  const partes = [
                    formatVaccineDate(reforco.data_aplicacao),
                    reforco.lote ? `Lote ${reforco.lote}` : null,
                    reforco.aplicado_por
                      ? `Aplicado por ${reforco.aplicado_por}`
                      : null,
                    reforco.observacoes,
                    reforco.proxima_dose
                      ? `Próximo reforço: ${formatVaccineDate(reforco.proxima_dose)}`
                      : null,
                  ].filter((p): p is string => Boolean(p?.trim()));
                  return (
                    <li key={index} className={base.docItem}>
                      {partes.join(" • ")}
                    </li>
                  );
                })}
              </ul>
            )}

            {podeRegistrarReforco && !mostrarForm && (
              <button
                type="button"
                className={base.closeActionBtn}
                onClick={() => setMostrarForm(true)}
              >
                + Registrar reforço
              </button>
            )}

            {podeRegistrarReforco && mostrarForm && (
              <form className={styles.reforcoForm} onSubmit={handleSubmit}>
                <div className={styles.reforcoRow}>
                  <label className={styles.reforcoField}>
                    <span>Data de aplicação</span>
                    <input
                      type="date"
                      value={data}
                      onChange={(e) => setData(e.target.value)}
                    />
                  </label>
                  <label className={styles.reforcoField}>
                    <span>Lote</span>
                    <input
                      type="text"
                      value={lote}
                      placeholder="Ex: LT-2026-0987"
                      onChange={(e) => setLote(e.target.value)}
                    />
                  </label>
                </div>
                <label className={styles.reforcoField}>
                  <span>Quem aplicou</span>
                  <input
                    type="text"
                    value={aplicadoPor}
                    placeholder="Nome de quem aplicou"
                    onChange={(e) => setAplicadoPor(e.target.value)}
                  />
                </label>
                <label className={styles.reforcoField}>
                  <span>Observações</span>
                  <textarea
                    value={observacoes}
                    placeholder="Observações do reforço..."
                    onChange={(e) => setObservacoes(e.target.value)}
                  />
                </label>

                <label className={styles.reforcoCheck}>
                  <input
                    type="checkbox"
                    checked={teraProximo}
                    onChange={(e) => setTeraProximo(e.target.checked)}
                  />
                  <span>Haverá outro reforço</span>
                </label>

                {teraProximo && (
                  <label className={styles.reforcoField}>
                    <span>Data do próximo reforço</span>
                    <input
                      type="date"
                      value={proximaDose}
                      onChange={(e) => setProximaDose(e.target.value)}
                    />
                  </label>
                )}

                {error && <p className={styles.reforcoError}>{error}</p>}

                <div className={styles.reforcoActions}>
                  <button
                    type="button"
                    className={base.closeActionBtn}
                    onClick={() => setMostrarForm(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.reforcoSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Salvando..." : "Salvar reforço"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <footer className={base.footer}>
          {onEditar && dentroDaJanelaDeEdicao(vaccine.criado_at) && (
            <button
              type="button"
              className={styles.editarBtn}
              onClick={() => onEditar(vaccine)}
            >
              Editar
            </button>
          )}
          <button type="button" className={base.closeActionBtn} onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  );
}
