import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronRight,
  FileText,
  Pill,
  Settings,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from "lucide-react";
import TutorLayout from "../components/layout/TutorLayout";
import VetLayout from "../components/layout/VetLayout";
import PreferenciasNotificacaoModal from "../components/notificacoes/PreferenciasNotificacaoModal";
import {
  fetchNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
} from "../services/notificacaoService";
import { formatRelativeDate } from "../utils/homeFormat";
import type { Notificacao } from "../types";
import styles from "./NotificationsPage.module.css";

interface NotificationsPageProps {
  variant?: "tutor" | "vet";
}

type Filtro = "todas" | "naoLidas";

// Escolhe o ícone e a cor do card a partir do tipo da notificação.
function getVisual(tipo?: string): { Icon: LucideIcon; tone: string } {
  const t = (tipo ?? "").toLowerCase();
  if (t.includes("vacina")) return { Icon: Syringe, tone: styles.toneGreen };
  if (t.includes("consulta")) return { Icon: Stethoscope, tone: styles.toneBlue };
  if (t.includes("document") || t.includes("laudo") || t.includes("exame")) {
    return { Icon: FileText, tone: styles.tonePurple };
  }
  if (
    t.includes("vermifugo") ||
    t.includes("antipulgas") ||
    t.includes("tratamento") ||
    t.includes("medica")
  ) {
    return { Icon: Pill, tone: styles.toneOrange };
  }
  return { Icon: Bell, tone: styles.tonePink };
}

export default function NotificationsPage({ variant = "tutor" }: NotificationsPageProps) {
  const Layout = variant === "vet" ? VetLayout : TutorLayout;
  const [itens, setItens] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [marcandoTodas, setMarcandoTodas] = useState(false);
  const [preferenciasAbertas, setPreferenciasAbertas] = useState(false);

  useEffect(() => {
    let active = true;
    fetchNotificacoes()
      .then((lista) => {
        if (active) setItens(lista);
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar as notificações.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const idsNaoLidas = itens
    .filter((n) => !n.lida)
    .map((n) => n.id)
    .filter((id): id is string => Boolean(id));
  const visiveis = filtro === "naoLidas" ? itens.filter((n) => !n.lida) : itens;

  const setLida = (ids: string[], lida: boolean) =>
    setItens((lista) =>
      lista.map((n) => (n.id && ids.includes(n.id) ? { ...n, lida } : n)),
    );

  // Ao clicar numa notificação não lida, ela é marcada como lida.
  const handleClick = async (notificacao: Notificacao) => {
    if (!notificacao.id || notificacao.lida) return;
    setActionError(null);
    setLida([notificacao.id], true);
    try {
      await marcarComoLida(notificacao.id);
    } catch {
      setLida([notificacao.id], false);
      setActionError("Não foi possível marcar a notificação como lida.");
    }
  };

  const handleMarcarTodas = async () => {
    if (idsNaoLidas.length === 0) return;
    setActionError(null);
    setMarcandoTodas(true);
    const marcadas = await marcarTodasComoLidas(idsNaoLidas);
    setLida(marcadas, true);
    if (marcadas.length < idsNaoLidas.length) {
      setActionError("Algumas notificações não puderam ser marcadas como lidas.");
    }
    setMarcandoTodas(false);
  };

  const renderLista = () => {
    if (loading) return <p className={styles.feedback}>Carregando notificações...</p>;
    if (error) return <p className={styles.feedback}>{error}</p>;
    if (visiveis.length === 0) {
      return (
        <div className={styles.empty}>
          <Bell size={28} />
          <p>
            {filtro === "naoLidas"
              ? "Nenhuma notificação não lida."
              : "Você não tem notificações."}
          </p>
        </div>
      );
    }

    return (
      <ul className={styles.list}>
        {visiveis.map((n, index) => {
          const { Icon, tone } = getVisual(n.tipo);
          return (
            <li key={n.id ?? index}>
              <button
                type="button"
                className={`${styles.card} ${n.lida ? "" : styles.unread}`}
                onClick={() => handleClick(n)}
                title={n.lida ? undefined : "Marcar como lida"}
              >
                <span className={`${styles.iconBox} ${tone}`}>
                  <Icon size={16} strokeWidth={2.2} />
                </span>
                <span className={styles.content}>
                  <span className={styles.cardTitle}>{n.titulo}</span>
                  <span className={styles.message}>{n.mensagem}</span>
                  <span className={styles.time}>{formatRelativeDate(n.dataHora)}</span>
                </span>
                <ChevronRight className={styles.chevron} size={18} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <Layout>
      <div className={`${styles.container} ${variant === "vet" ? styles.vet : ""}`}>
        <div className={styles.wrapper}>
          <header className={styles.header}>
            <div className={styles.headerText}>
              <div className={styles.titleRow}>
                <span className={styles.titleIcon}>
                  <Bell size={20} strokeWidth={2.4} />
                </span>
                <h1 className={styles.title}>Notificações</h1>
              </div>
              <p className={styles.subtitle}>
                Acompanhe os avisos e atualizações dos seus{" "}
                {variant === "vet" ? "pacientes" : "pets"}.
              </p>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.preferencesButton}
                onClick={() => setPreferenciasAbertas(true)}
              >
                <Settings size={16} strokeWidth={2.4} />
                <span>Preferências</span>
              </button>
              <button
                type="button"
                className={styles.markAllButton}
                onClick={handleMarcarTodas}
                disabled={loading || marcandoTodas || idsNaoLidas.length === 0}
              >
                <Check size={16} strokeWidth={2.6} />
                <span>Marcar todas como lidas</span>
              </button>
            </div>
          </header>

          <div className={styles.filters} role="group" aria-label="Filtrar notificações">
            <button
              type="button"
              className={`${styles.filterButton} ${filtro === "todas" ? styles.filterActive : ""}`}
              aria-pressed={filtro === "todas"}
              onClick={() => setFiltro("todas")}
            >
              Todas
            </button>
            <button
              type="button"
              className={`${styles.filterButton} ${filtro === "naoLidas" ? styles.filterActive : ""}`}
              aria-pressed={filtro === "naoLidas"}
              onClick={() => setFiltro("naoLidas")}
            >
              Não lidas
              {idsNaoLidas.length > 0 && (
                <span className={styles.badge}>{idsNaoLidas.length}</span>
              )}
            </button>
          </div>

          {actionError && (
            <p className={styles.actionError} role="alert">
              {actionError}
            </p>
          )}

          {renderLista()}
        </div>
      </div>

      <PreferenciasNotificacaoModal
        isOpen={preferenciasAbertas}
        onClose={() => setPreferenciasAbertas(false)}
        variant={variant}
      />
    </Layout>
  );
}
