import { useEffect, useState, useMemo } from "react";
import { Bell, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import VetLayout from "../../components/layout/VetLayout";
import VetPatientCard from "../../components/vet/VetPatientCard";
import {
  fetchVetHomeData,
  type VetHomeData,
} from "../../services/vetHomeService";
import styles from "./VetHomePage.module.css";

export default function VetHomePage() {
  const { user } = useAuth();
  const [data, setData] = useState<VetHomeData | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const vetName = user?.name || "Dra. Paula";

  useEffect(() => {
    let isMounted = true;

    fetchVetHomeData(user?.id).then((res) => {
      if (isMounted) setData(res);
    });

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const patients = data?.patients ?? [];

  const filteredPatients = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return patients;

    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.species.toLowerCase().includes(q) ||
        p.breed.toLowerCase().includes(q) ||
        p.tutor.toLowerCase().includes(q),
    );
  }, [patients, searchTerm]);

  return (
    <VetLayout>
      <div className={styles.pageContainer}>
        {/* Cabeçalho superior: Saudação + Notificações */}
        <header className={styles.topHeader}>
          <h1 className={styles.greetingTitle}>Bem-vinda, {vetName}</h1>

          <Link
            to="/vet/notificacoes"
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

        {/* Card de Estatísticas do Veterinário */}
        <div className={styles.statsCard}>
          <span className={styles.statsValue}>
            {data?.patientCount ?? 0}
          </span>
          <span className={styles.statsLabel}>
            Pacientes sob meus cuidados
          </span>
        </div>

        {/* Barra de Pesquisa de Pacientes */}
        <div className={styles.searchContainer}>
          <Search className={styles.searchIcon} size={20} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Buscar pacientes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Buscar pacientes"
          />
        </div>

        {/* Seção Meus Pacientes */}
        <section aria-labelledby="patients-heading">
          <div className={styles.sectionHeader}>
            <h2 id="patients-heading" className={styles.sectionTitle}>
              Meus Pacientes
            </h2>
          </div>

          <div className={styles.patientsGrid}>
            {filteredPatients.length === 0 ? (
              <p className={styles.emptyState}>
                Nenhum paciente encontrado com o termo "{searchTerm}".
              </p>
            ) : (
              filteredPatients.map((patient) => (
                <VetPatientCard key={patient.id} patient={patient} />
              ))
            )}
          </div>
        </section>
      </div>
    </VetLayout>
  );
}
