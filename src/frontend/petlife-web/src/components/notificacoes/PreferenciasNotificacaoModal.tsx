import { useEffect, useState } from "react";
import { Modal } from "../Modal";
import {
  fetchPreferencias,
  salvarPreferencias,
  type PreferenciasNotificacao,
} from "../../services/notificacaoService";
import styles from "./PreferenciasNotificacaoModal.module.css";

interface PreferenciasNotificacaoModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: "tutor" | "vet";
}

type Campo = "emailAtivo" | "pushAtivo";

const OPCOES: { campo: Campo; titulo: string; descricao: string }[] = [
  {
    campo: "pushAtivo",
    titulo: "Avisos no app",
    descricao: "Mostra os novos avisos aqui na tela de Notificações.",
  },
  {
    campo: "emailAtivo",
    titulo: "E-mail",
    descricao: "Envia uma cópia de cada aviso para o seu e-mail.",
  },
];

export default function PreferenciasNotificacaoModal({
  isOpen,
  onClose,
  variant = "tutor",
}: PreferenciasNotificacaoModalProps) {
  const [preferencias, setPreferencias] = useState<PreferenciasNotificacao | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);

  // Busca as preferências sempre que a janela é aberta.
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setCarregando(true);
    setErro(null);
    setSalvo(false);
    fetchPreferencias()
      .then((dados) => {
        if (active) setPreferencias(dados);
      })
      .catch(() => {
        if (active) setErro("Não foi possível carregar suas preferências.");
      })
      .finally(() => {
        if (active) setCarregando(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Cada interruptor salva na hora; se o backend falhar, volta ao valor anterior.
  const alternar = async (campo: Campo) => {
    if (!preferencias || salvando) return;
    const anterior = preferencias;
    const nova: PreferenciasNotificacao = { ...preferencias, [campo]: !preferencias[campo] };
    setPreferencias(nova);
    setSalvando(true);
    setErro(null);
    setSalvo(false);
    try {
      const salva = await salvarPreferencias(nova);
      setPreferencias({ ...nova, ...salva });
      setSalvo(true);
    } catch {
      setPreferencias(anterior);
      setErro("Não foi possível salvar. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  };

  const tudoDesligado = preferencias && !preferencias.emailAtivo && !preferencias.pushAtivo;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Preferências" size="sm">
      <div className={`${styles.content} ${variant === "vet" ? styles.vet : ""}`}>
        <p className={styles.intro}>Escolha como você quer receber os avisos.</p>

        {carregando ? (
          <p className={styles.feedback}>Carregando preferências...</p>
        ) : preferencias ? (
          <ul className={styles.options}>
            {OPCOES.map(({ campo, titulo, descricao }) => (
              <li key={campo} className={styles.option}>
                <div className={styles.optionText}>
                  <span className={styles.optionTitle}>{titulo}</span>
                  <span className={styles.optionDescription}>{descricao}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferencias[campo]}
                  aria-label={titulo}
                  className={`${styles.switch} ${preferencias[campo] ? styles.switchOn : ""}`}
                  onClick={() => alternar(campo)}
                  disabled={salvando}
                >
                  <span className={styles.knob} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {tudoDesligado && (
          <p className={styles.warning}>Com as duas opções desligadas, você não recebe nenhum aviso.</p>
        )}
        {erro && (
          <p className={styles.error} role="alert">
            {erro}
          </p>
        )}
        {salvo && !erro && <p className={styles.saved}>Preferências salvas.</p>}
      </div>
    </Modal>
  );
}
