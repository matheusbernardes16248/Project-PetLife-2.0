import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";
import TutorLayout from "../../components/layout/TutorLayout";
import { createPet, uploadPetPhoto } from "../../services/petService";
import styles from "./PetFormPage.module.css";

const PHOTO_WARNING =
  "O pet foi salvo, mas a foto não pôde ser enviada.";

export default function PetFormPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nome, setNome] = useState("");
  const [especie, setEspecie] = useState("");
  const [raca, setRaca] = useState("");
  const [pesoKg, setPesoKg] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [microchip, setMicrochip] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!nome.trim() || !especie) {
      setError("Preencha o nome e a espécie do pet.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const created = await createPet({
        nome: nome.trim(),
        especie,
        raca: raca.trim() || null,
        peso_kg: pesoKg ? Number(pesoKg) : null,
        data_nascimento: dataNascimento || null,
        microchip: microchip.trim() || null,
      });

      if (photoFile) {
        try {
          await uploadPetPhoto(created.id, photoFile);
        } catch {
          navigate("/tutor/pets", { state: { photoWarning: PHOTO_WARNING } });
          return;
        }
      }

      navigate("/tutor/pets");
    } catch {
      setError("Não foi possível cadastrar o pet. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <TutorLayout>
      <div className={styles.pageContainer}>
        <header className={styles.headerBlock}>
          <h1 className={styles.pageTitle}>Adicionar Pet</h1>
        </header>

        <div className={styles.formCard}>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.photoRow}>
              <div className={styles.avatar}>
                {photoPreview ? (
                  <img src={photoPreview} alt="Prévia da foto" className={styles.avatarImg} />
                ) : (
                  <Camera size={22} strokeWidth={2} aria-hidden="true" />
                )}
              </div>
              <button
                type="button"
                className={styles.photoBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                Enviar foto
              </button>
              <input
                ref={fileInputRef}
                id="pet-photo"
                type="file"
                accept="image/*"
                className={styles.hiddenFile}
                aria-label="Selecionar foto do pet"
                onChange={handlePhotoChange}
              />
            </div>

            <div className={styles.fieldsGrid}>
              <div className={styles.fieldGroup}>
                <label htmlFor="nome" className={styles.label}>
                  Nome
                </label>
                <input
                  id="nome"
                  type="text"
                  className={styles.input}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="especie" className={styles.label}>
                  Espécie
                </label>
                <select
                  id="especie"
                  className={styles.select}
                  value={especie}
                  onChange={(e) => setEspecie(e.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="Cão">Cão</option>
                  <option value="Gato">Gato</option>
                </select>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="raca" className={styles.label}>
                  Raça
                </label>
                <input
                  id="raca"
                  type="text"
                  className={styles.input}
                  value={raca}
                  onChange={(e) => setRaca(e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="pesoKg" className={styles.label}>
                  Peso (kg)
                </label>
                <input
                  id="pesoKg"
                  type="number"
                  min={0}
                  step="0.1"
                  className={styles.input}
                  value={pesoKg}
                  onChange={(e) => setPesoKg(e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="dataNascimento" className={styles.label}>
                  Data de nascimento
                </label>
                <input
                  id="dataNascimento"
                  type="date"
                  className={styles.input}
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="microchip" className={styles.label}>
                  Microchip
                </label>
                <input
                  id="microchip"
                  type="text"
                  className={styles.input}
                  value={microchip}
                  onChange={(e) => setMicrochip(e.target.value)}
                />
              </div>
            </div>

            {error && <p className={styles.errorMsg}>{error}</p>}

            <div className={styles.actionsRow}>
              <button
                type="submit"
                className={styles.submitBtn}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Salvando..." : "Salvar pet"}
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => navigate("/tutor/pets")}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </TutorLayout>
  );
}
