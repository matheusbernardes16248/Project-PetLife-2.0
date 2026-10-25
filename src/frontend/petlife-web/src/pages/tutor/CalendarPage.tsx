import { CalendarDays, Plus } from "lucide-react";
import styles from "./CalendarPage.module.css";

export default function CalendarPage() {
  return (
    <div className={styles.pageContainer}>
      <header className={styles.topHeader}>
        <div className={styles.titleGroup}>
          <div className={styles.iconCircle}>
            <CalendarDays size={28} strokeWidth={2} />
          </div>
          <div>
            <h1 className={styles.title}>Calendário</h1>
            <p className={styles.subtitle}>
              Acompanhe os eventos e compromissos dos seus pets.
            </p>
          </div>
        </div>

        <button type="button" className={styles.btnPrimary}>
          <Plus size={20} strokeWidth={2.5} />
          Novo evento
        </button>
      </header>

      {/* Nas próximas etapas, a grade do mês entra aqui */}
      <section className={styles.calendarCard}>
        A grade do calendário vai aparecer aqui.
      </section>
    </div>
  );
}