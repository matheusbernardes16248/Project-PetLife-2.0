import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import {
  fetchTreatmentsByPet,
  formatTreatmentDetails,
  type TreatmentView,
} from "../../services/treatmentService";
import styles from "./TreatmentsPage.module.css";

export default function TreatmentsPage() {
  const { petId = "pet-1" } = useParams<{ petId: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const [treatments, setTreatments] = useState<TreatmentView[]>([]);

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";
  const basePath = isVet ? `/vet/pacientes/${petId}` : `/tutor/pets/${petId}`;

  useEffect(() => {
    let isMounted = true;
    fetchTreatmentsByPet(petId).then((data: TreatmentView[]) => {
      if (isMounted) setTreatments(data);
    });
    return () => {
      isMounted = false;
    };
  }, [petId]);

  return (
    <ProntuarioLayout title="Tratamentos" icon="💊" activeTab="tratamentos">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Tratamentos</h2>
        <Link to={`${basePath}/tratamentos/novo`} className={styles.newTreatmentBtn}>
          + Novo tratamento
        </Link>
      </div>

      <div className={styles.treatmentsList}>
        {treatments.length === 0 ? (
          <p className={styles.emptyState}>Nenhum tratamento cadastrado.</p>
        ) : (
          treatments.map((item) => (
            <article key={item.id} className={styles.treatmentCard}>
              <div className={styles.cardLeft}>
                <div className={styles.pillIconBox} aria-hidden="true">
                  💊
                </div>
                <div className={styles.treatmentInfo}>
                  <h3 className={styles.medicationName}>{item.medicamento}</h3>
                  <span className={styles.medicationMeta}>
                    {formatTreatmentDetails(item)}
                  </span>
                </div>
              </div>
              <span
                className={`${styles.statusBadge} ${
                  item.ativo ? styles.statusActive : styles.statusCompleted
                }`}
              >
                {item.ativo ? "Ativo" : "Concluído"}
              </span>
            </article>
          ))
        )}
      </div>
    </ProntuarioLayout>
  );
}