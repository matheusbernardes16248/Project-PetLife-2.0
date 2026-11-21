import { useState } from "react";
import { Heart, Stethoscope } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api, { baseURL } from "../api/client";
import { Navigate, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../utils/apiError";
import styles from "./RegisterRole.module.css";

function hasValidCrmv(crmv: string): boolean {
  return (crmv.match(/\d/g) ?? []).length >= 4;
}

const RegisterRole = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [crmv, setCrmv] = useState(user?.crmv ?? "");
  const [submitting, setSubmitting] = useState(false);

  const submitRole = async (role: "Tutor" | "Veterinário") => {
    if (submitting) {
      return;
    }

    if (role === "Veterinário" && !hasValidCrmv(crmv)) {
      setError("Informe um CRMV válido, com pelo menos 4 dígitos.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const response = await api.post(`${baseURL}/api/users/registerrole`, {
        role,
        ...(role === "Veterinário" ? { crmv: crmv.trim() } : {}),
      });
      login(response.data.user, response.data.token);
      navigate(role === "Veterinário" ? "/vet" : "/tutor", { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Não foi possível salvar o perfil. Tente novamente.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (user?.hasSelectedRole === true) {
    const url = user?.role === "Veterinário" ? "/vet" : "/tutor";
    return <Navigate to={url} />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {user?.name && <p className={styles.greeting}>Olá, {user.name}</p>}
        <h1 className={styles.title}>Qual é o seu perfil?</h1>
        <p className={styles.subtitle}>
          Selecione como você vai usar o PetLife
        </p>

        <div className={styles.options}>
          <button
            className={styles.optionCard}
            type="button"
            disabled={submitting}
            onClick={() => void submitRole("Tutor")}
          >
            <span className={`${styles.optionIcon} ${styles.optionIconTutor}`}>
              <Heart size={28} />
            </span>
            <span className={styles.optionTitle}>Sou tutor</span>
            <span className={styles.optionDesc}>
              Gerencie a saúde e rotina dos seus pets
            </span>
          </button>

          <div className={`${styles.optionCard} ${styles.optionCardStatic}`}>
            <span className={`${styles.optionIcon} ${styles.optionIconVet}`}>
              <Stethoscope size={28} />
            </span>
            <span className={styles.optionTitle}>Sou veterinário</span>
            <span className={styles.optionDesc}>
              Acompanhe e cuide dos seus pacientes
            </span>
            <label className={styles.crmvField}>
              <span className={styles.crmvLabel}>CRMV</span>
              <input
                className={styles.crmvInput}
                name="crmv"
                placeholder="MG-12345"
                value={crmv}
                onChange={(event) => setCrmv(event.target.value)}
                disabled={submitting}
              />
            </label>
            <button
              className={styles.vetConfirm}
              type="button"
              disabled={submitting}
              onClick={() => void submitRole("Veterinário")}
            >
              Continuar como veterinário
            </button>
          </div>
        </div>

        {error && <p className={styles.errorMsg}>{error}</p>}
      </div>
    </div>
  );
};

export default RegisterRole;
