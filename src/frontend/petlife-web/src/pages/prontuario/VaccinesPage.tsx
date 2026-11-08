import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import VaccineCard from "../../components/prontuario/VaccineCard";
import VaccineFormModal from "../../components/prontuario/VaccineFormModal";
import VaccineDetailsModal from "../../components/prontuario/VaccineDetailsModal";
import SiteFooter from "../../components/layout/SiteFooter";
import { getPet } from "../../services/petService";
import {
  fetchVaccinesByPet,
  confirmarVacina,
} from "../../services/vaccineService";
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
  const [petName, setPetName] = useState("");
  const [petPhoto, setPetPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVaccine, setSelectedVaccine] = useState<Vaccine | null>(null);
  const [vaccineParaEditar, setVaccineParaEditar] = useState<Vaccine | null>(
    null,
  );
  const [vaccineParaAplicar, setVaccineParaAplicar] = useState<Vaccine | null>(
    null,
  );
  // Abre o modal de detalhes já no formulário de reforço (botão "Reforço" do card).
  const [abrirReforco, setAbrirReforco] = useState(false);

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";

  useEffect(() => {
    if (!petId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    // Carrega pet e vacinas de forma independente: se a listagem de vacinas
    // falhar, o cabeçalho do pet (nome/foto) ainda deve aparecer.
    Promise.allSettled([fetchVaccinesByPet(petId), getPet(petId)])
      .then(([vaccinesResult, petResult]) => {
        if (!isMounted) return;

        if (vaccinesResult.status === "fulfilled") {
          setVaccines(vaccinesResult.value);
        } else {
          setVaccines([]);
          setError("Não foi possível carregar as vacinas do pet.");
        }

        if (petResult.status === "fulfilled" && petResult.value) {
          const pet = petResult.value;
          setPetSummary(formatPetSummary(pet));
          setPetName(pet.nome);
          setPetPhoto(pet.foto_url ?? null);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [petId]);

  const handleCreated = (vaccine: Vaccine) => {
    setVaccines((current) => [vaccine, ...current]);
  };

  // Após registrar um reforço, atualiza a vacina na lista e no modal aberto.
  const handleReforcoAdded = (vaccine: Vaccine) => {
    setVaccines((current) =>
      current.map((item) => (item.id === vaccine.id ? vaccine : item)),
    );
    setSelectedVaccine(vaccine);
  };

  // Botão "Reforço" do card: abre o modal de detalhes já no formulário.
  const handleReforco = (vaccine: Vaccine) => {
    setSelectedVaccine(vaccine);
    setAbrirReforco(true);
  };

  // "Editar" no modal de detalhes: fecha detalhes e abre o formulário em edição.
  const handleEditar = (vaccine: Vaccine) => {
    setSelectedVaccine(null);
    setVaccineParaEditar(vaccine);
    setIsModalOpen(true);
  };

  // Após editar/aplicar, atualiza a vacina na lista.
  const handleUpdated = (vaccine: Vaccine) => {
    setVaccines((current) =>
      current.map((item) => (item.id === vaccine.id ? vaccine : item)),
    );
  };

  // Vet confirma o agendamento (AGENDADA -> CONFIRMADA).
  const handleConfirmar = async (vaccine: Vaccine) => {
    try {
      const atualizada = await confirmarVacina(vaccine.id);
      handleUpdated(atualizada);
    } catch {
      setError("Não foi possível confirmar a vacina. Tente novamente.");
    }
  };

  // Vet inicia o atendimento: abre o form de registro clínico da vacina agendada.
  const handleIniciar = (vaccine: Vaccine) => {
    setVaccineParaAplicar(vaccine);
    setIsModalOpen(true);
  };

  const handleAplicada = (vaccine: Vaccine) => {
    handleUpdated(vaccine);
    setVaccineParaAplicar(null);
  };

  const fecharForm = () => {
    setIsModalOpen(false);
    setVaccineParaEditar(null);
    setVaccineParaAplicar(null);
  };

  const fecharDetalhes = () => {
    setSelectedVaccine(null);
    setAbrirReforco(false);
  };

  return (
    <ProntuarioLayout
      title="Vacinas"
      icon="💉"
      activeTab="vacinas"
      petSummary={petSummary}
      petPhoto={petPhoto}
      fullWidth
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Vacinas</h2>
        <button
          type="button"
          className={styles.newVaccineBtn}
          onClick={() => setIsModalOpen(true)}
        >
          + Nova vacina
        </button>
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
              onView={setSelectedVaccine}
              onReforco={isVet ? handleReforco : undefined}
              onConfirmar={isVet ? handleConfirmar : undefined}
              onIniciar={isVet ? handleIniciar : undefined}
            />
          ))}
        </div>
      )}

      <div className={styles.footerWrapper}>
        <SiteFooter showBrand={false} />
      </div>

      <VaccineFormModal
        isOpen={isModalOpen}
        onClose={fecharForm}
        onCreated={handleCreated}
        onUpdated={handleUpdated}
        vaccineParaEditar={vaccineParaEditar}
        vaccineParaAplicar={vaccineParaAplicar}
        onAplicada={handleAplicada}
        petId={petId}
        petName={petName}
        isVet={isVet}
        vetId={user?.id}
      />

      <VaccineDetailsModal
        isOpen={selectedVaccine !== null}
        onClose={fecharDetalhes}
        vaccine={selectedVaccine}
        podeRegistrarReforco={isVet}
        abrirFormReforco={abrirReforco}
        aplicadoPorPadrao={user?.name ?? ""}
        onReforcoAdded={handleReforcoAdded}
        onEditar={handleEditar}
      />
    </ProntuarioLayout>
  );
}
