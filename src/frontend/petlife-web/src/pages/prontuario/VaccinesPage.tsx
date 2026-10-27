import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import VaccineCard from "../../components/prontuario/VaccineCard";
import { getPet } from "../../services/petService";
import { deleteVaccine, fetchVaccinesByPet } from "../../services/vaccineService";
import type { Pet, Vaccine } from "../../types";
import styles from "./VaccinesPage.module.css";

function formatPetSummary(pet: Pet): string {
  return [pet.nome, pet.especie, pet.raca]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" • ");
}

export default function VaccinesPage() {
  const { petId = "" } = useParams<{ petId: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [petSummary, setPetSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";
  const basePath = isVet ? `/vet/pacientes/${petId}` : `/tutor/pets/${petId}`;

  useEffect(() => {
    if (!petId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    Promise.all([fetchVaccinesByPet(petId), getPet(petId).catch(() => null)])
      .then(([data, pet]) => {
        if (!isMounted) return;
        setVaccines(data);
        if (pet) setPetSummary(formatPetSummary(pet));
      })
      .catch(() => {
        if (isMounted) {
          setVaccines([]);
          setError("Não foi possível carregar as vacinas do pet.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [petId]);

  const handleDelete = async (vaccine: Vaccine) => {
    try {
      await deleteVaccine(vaccine.id);
      setVaccines((current) => current.filter((item) => item.id !== vaccine.id));
    } catch {
      setError("Não foi possível excluir a vacina. Tente novamente.");
    }
  };

  return (
    <ProntuarioLayout
      title="Vacinas"
      icon="💉"
      activeTab="vacinas"
      petSummary={petSummary}
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Vacinas</h2>
        <Link to={`${basePath}/vacinas/novo`} className={styles.newVaccineBtn}>
          + Nova vacina
        </Link>
      </div>

      {loading && <p className={styles.statusMessage}>Carregando...</p>}

      {error && <p className={styles.errorMessage}>{error}</p>}

      {!loading && !error && vaccines.length === 0 && (
        <p className={styles.emptyState}>Nenhuma vacina cadastrada.</p>
      )}

      {!loading && !error && vaccines.length > 0 && (
        <div className={styles.vaccinesGrid}>
          {vaccines.map((vaccine) => (
            <VaccineCard
              key={vaccine.id}
              vaccine={vaccine}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </ProntuarioLayout>
  );
}
