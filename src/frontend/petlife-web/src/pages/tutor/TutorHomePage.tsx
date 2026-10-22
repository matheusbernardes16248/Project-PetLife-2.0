import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import TutorLayout from "../../components/layout/TutorLayout";
import FeaturedPetCard from "../../components/tutor/FeaturedPetCard";
import AlertsList from "../../components/tutor/AlertsList";
import VetUpdatesList from "../../components/tutor/VetUpdatesList";
import {
  fetchTutorHomeData,
  type TutorHomeData,
} from "../../services/tutorHomeService";
import styles from "./TutorHomePage.module.css";

export default function TutorHomePage() {
  const { user } = useAuth();
  const [data, setData] = useState<TutorHomeData | null>(null);

  // Nome do usuário ou fallback "Ana" conforme a imagem de referência
  const firstName = user?.name ? user.name.split(" ")[0] : "Ana";

  useEffect(() => {
    let isMounted = true;

    fetchTutorHomeData(user?.id)
      .then((res) => {
        if (isMounted) setData(res);
      });

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  return (
    <TutorLayout>
      <div className={styles.pageContainer}>
        {/* Cabeçalho superior: Saudação + Notificações */}
        <header className={styles.topHeader}>
          <h1 className={styles.greetingTitle}>
            Olá, {firstName} <span className={styles.waveEmoji}>👋</span>
          </h1>

          <Link
            to="/tutor/notificacoes"
            className={styles.notificationBtn}
            aria-label="Notificações"
            title="Notificações"
          >
            <Bell size={20} />
            {data && data.unreadNotificationsCount > 0 && (
              <span className={styles.badge}>
                {data.unreadNotificationsCount}
              </span>
            )}
          </Link>
        </header>

        {/* Card Destaque: Pet do Dia */}
        <FeaturedPetCard featuredPet={data?.featured ?? null} />

        {/* Grade de 2 colunas: Alertas e Atualizações do Veterinário */}
        <div className={styles.dashboardGrid}>
          <AlertsList alerts={data?.alerts ?? []} />
          <VetUpdatesList updates={data?.vetUpdates ?? []} />
        </div>
      </div>
    </TutorLayout>
  );
}
