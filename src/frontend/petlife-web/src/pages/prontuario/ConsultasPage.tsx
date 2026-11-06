import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import ProntuarioLayout from "../../components/layout/ProntuarioLayout";
import ConsultaCard from "../../components/prontuario/ConsultaCard";
import ConsultaFormModal from "../../components/prontuario/ConsultaFormModal";
import ConsultaDetailsModal from "../../components/prontuario/ConsultaDetailsModal";
import TreatmentFormModal from "../../components/prontuario/TreatmentFormModal";
import SiteFooter from "../../components/layout/SiteFooter";
import { getPet } from "../../services/petService";
import {
  deleteConsulta,
  fetchConsultasByPet,
  updateConsulta,
} from "../../services/consultaService";
import { fetchDocumentsByPet } from "../../services/documentService";
import type { Consulta, Document, Pet, StatusConsulta } from "../../types";

// Status que o tutor pode ver como selo no card. Os demais ficam ocultos para ele.
const STATUS_VISIVEL_TUTOR: Partial<Record<StatusConsulta, string>> = {
  SOLICITADA: "Aguardando confirmação",
  CONFIRMADA: "Confirmada",
};
import styles from "./ConsultasPage.module.css";

function formatPetSummary(pet: Pet): string {
  return [pet.nome, pet.especie, pet.raca]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" • ");
}

export default function ConsultasPage() {
  const { petId = "" } = useParams<{ petId: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [documentos, setDocumentos] = useState<Document[]>([]);
  const [petSummary, setPetSummary] = useState("");
  const [petName, setPetName] = useState("");
  const [petPhoto, setPetPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [consultaParaIniciar, setConsultaParaIniciar] =
    useState<Consulta | null>(null);
  const [selectedConsulta, setSelectedConsulta] = useState<Consulta | null>(
    null,
  );

  const isVet =
    location.pathname.startsWith("/vet") || user?.role === "Veterinário";

  useEffect(() => {
    if (!petId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchConsultasByPet(petId),
      getPet(petId).catch(() => null),
      fetchDocumentsByPet(petId).catch(() => []),
    ])
      .then(([data, pet, docs]) => {
        if (!isMounted) return;
        setConsultas(data);
        setDocumentos(docs);
        if (pet) {
          setPetSummary(formatPetSummary(pet));
          setPetName(pet.nome);
          setPetPhoto(pet.foto_url ?? null);
        }
      })
      .catch(() => {
        if (isMounted) {
          setConsultas([]);
          setError("Não foi possível carregar as consultas do pet.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [petId]);

  const handleCreated = (consulta: Consulta, abrirTratamento?: boolean) => {
    setConsultas((current) => [consulta, ...current]);
    // A consulta já foi salva. Se o vet pediu tratamento, abrimos o modal em seguida.
    if (abrirTratamento) {
      setIsTreatmentModalOpen(true);
    }
  };

  const handleDelete = async (consulta: Consulta) => {
    try {
      await deleteConsulta(consulta.id, user?.id);
      setConsultas((current) =>
        current.filter((item) => item.id !== consulta.id),
      );
    } catch {
      setError("Não foi possível excluir a consulta. Tente novamente.");
    }
  };

  // O veterinário muda o status da consulta (aceitar -> CONFIRMADA, recusar -> CANCELADA).
  const mudarStatus = async (consulta: Consulta, status: StatusConsulta) => {
    try {
      const atualizada = await updateConsulta(consulta.id, {
        solicitante_id: user?.id ?? null,
        status,
      });
      setConsultas((current) =>
        current.map((item) => (item.id === consulta.id ? atualizada : item)),
      );
    } catch {
      setError("Não foi possível atualizar a consulta. Tente novamente.");
    }
  };

  const handleAccept = (consulta: Consulta) => mudarStatus(consulta, "CONFIRMADA");
  const handleReject = (consulta: Consulta) => mudarStatus(consulta, "CANCELADA");

  // Vet inicia o atendimento: abre o modal de preenchimento da consulta confirmada.
  const handleStart = (consulta: Consulta) => {
    setConsultaParaIniciar(consulta);
    setIsModalOpen(true);
  };

  // Consulta concluída (modo iniciar): atualiza a lista e, se pedido, abre tratamento.
  const handleUpdated = (consulta: Consulta, abrirTratamento?: boolean) => {
    setConsultas((current) =>
      current.map((item) => (item.id === consulta.id ? consulta : item)),
    );
    setConsultaParaIniciar(null);
    if (abrirTratamento) {
      setIsTreatmentModalOpen(true);
    }
  };

  // Decide o selo de status por consulta: o vet vê todos; o tutor só vê
  // "Aguardando confirmação" (SOLICITADA) e "Confirmada" (CONFIRMADA).
  const statusDoCard = (consulta: Consulta) => {
    if (isVet) return { show: true, label: undefined as string | undefined };
    const label = STATUS_VISIVEL_TUTOR[consulta.status];
    return { show: Boolean(label), label };
  };

  return (
    <ProntuarioLayout
      title="Consultas"
      icon="🩺"
      activeTab="consultas"
      petSummary={petSummary}
      petPhoto={petPhoto}
      fullWidth
    >
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Consultas</h2>
        {isVet && (
          <button
            type="button"
            className={styles.newConsultaBtn}
            onClick={() => setIsModalOpen(true)}
          >
            + Nova consulta
          </button>
        )}
      </div>

      {loading && <p className={styles.statusMessage}>Carregando...</p>}

      {error && <p className={styles.errorMessage}>{error}</p>}

      {!loading && !error && consultas.length === 0 && (
        <p className={styles.emptyState}>Nenhuma consulta cadastrada.</p>
      )}

      {!loading && !error && consultas.length > 0 && (
        <div className={styles.consultasGrid}>
          {consultas.map((consulta) => {
            const selo = statusDoCard(consulta);
            return (
              <ConsultaCard
                key={consulta.id}
                consulta={consulta}
                onView={
                  consulta.status === "SOLICITADA" ||
                  consulta.status === "CONFIRMADA"
                    ? undefined
                    : setSelectedConsulta
                }
                onDelete={
                  isVet &&
                  consulta.status !== "SOLICITADA" &&
                  consulta.status !== "REALIZADA"
                    ? handleDelete
                    : undefined
                }
                onAccept={isVet ? handleAccept : undefined}
                onReject={isVet ? handleReject : undefined}
                onStart={isVet ? handleStart : undefined}
                showStatus={selo.show}
                statusLabel={selo.label}
              />
            );
          })}
        </div>
      )}

      <div className={styles.footerWrapper}>
        <SiteFooter showBrand={false} />
      </div>

      {isVet && (
        <ConsultaFormModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setConsultaParaIniciar(null);
          }}
          onCreated={handleCreated}
          onUpdated={handleUpdated}
          consultaParaIniciar={consultaParaIniciar}
          petId={petId}
          petName={petName}
          isVet={isVet}
          userId={user?.id}
        />
      )}

      <ConsultaDetailsModal
        isOpen={selectedConsulta !== null}
        onClose={() => setSelectedConsulta(null)}
        consulta={selectedConsulta}
        documentos={documentos.filter(
          (doc) => doc.consulta_id === selectedConsulta?.id,
        )}
      />

      <TreatmentFormModal
        isOpen={isTreatmentModalOpen}
        onClose={() => setIsTreatmentModalOpen(false)}
        onSaved={() => setIsTreatmentModalOpen(false)}
        petId={petId}
        petName={petName}
        isVet={isVet}
        vetId={user?.id}
      />
    </ProntuarioLayout>
  );
}
