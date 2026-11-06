import { useState } from "react";
import { Link } from "react-router-dom";
import api, { baseURL } from "../api/client";
import { getApiErrorMessage } from "../utils/apiError";
import styles from "./AuthPages.module.css";

const ForgotPasswordPage = () => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = formData.get("Email");

    setError(null);
    setSuccess(false);
    setIsSubmitting(true);
    try {
      await api.post(`${baseURL}/api/users/forgotpassword`, { email });
      setSuccess(true);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Não foi possível solicitar a recuperação de senha. Tente novamente.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <aside className={styles.brandSide}>
        <div className={styles.brandLogo}>PetLife</div>
        <h1 className={styles.brandTitle}>Recupere seu acesso</h1>
        <p className={styles.brandSubtitle}>
          Vamos ajudar você a voltar a cuidar do seu pet.
        </p>
      </aside>

      <main className={styles.formSide}>
        <div className={styles.formCard}>
          <h2 className={styles.formTitle}>Esqueceu sua senha?</h2>
          <p className={styles.formSubtitle}>
            Informe o e-mail associado à sua conta para receber as instruções de
            recuperação.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="Email">
                E-mail
              </label>
              <input
                className={styles.input}
                name="Email"
                id="Email"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                required
              />
            </div>

            {error && <p className={styles.errorMsg}>{error}</p>}
            {success && (
              <p role="status">
                Se esse e-mail estiver cadastrado, você receberá instruções para
                redefinir sua senha.
              </p>
            )}

            <button
              className={styles.submitBtn}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Enviando..." : "Enviar instruções"}
            </button>
          </form>

          <p className={styles.footerText}>
            <Link className={styles.footerLink} to="/login">
              Voltar para entrar
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default ForgotPasswordPage;
