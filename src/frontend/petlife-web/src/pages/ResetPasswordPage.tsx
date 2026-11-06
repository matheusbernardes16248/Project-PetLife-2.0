import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { baseURL } from "../api/client";
import { getApiErrorMessage } from "../utils/apiError";
import styles from "./AuthPages.module.css";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = formData.get("Password");
    const confirmPassword = formData.get("ConfirmPassword");

    setError(null);
    setSuccess(false);

    if (password !== confirmPassword) {
      setError("As senhas não conferem.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(`${baseURL}/api/users/resetpassword`, {
        Email: searchParams.get("user"),
        Token: searchParams.get("token"),
        Password: password,
        ConfirmPassword: confirmPassword,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Não foi possível redefinir sua senha. Verifique o link e tente novamente.",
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
        <h1 className={styles.brandTitle}>Acesso renovado</h1>
        <p className={styles.brandSubtitle}>
          Escolha uma nova senha para voltar a cuidar do seu pet.
        </p>
      </aside>

      <main className={styles.formSide}>
        <div className={styles.formCard}>
          <h2 className={styles.formTitle}>Redefinir senha</h2>
          <p className={styles.formSubtitle}>
            Digite e confirme sua nova senha.
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="Password">
                Nova senha
              </label>
              <input
                className={styles.input}
                name="Password"
                id="Password"
                type="password"
                autoComplete="new-password"
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="ConfirmPassword">
                Confirmar nova senha
              </label>
              <input
                className={styles.input}
                name="ConfirmPassword"
                id="ConfirmPassword"
                type="password"
                autoComplete="new-password"
                required
              />
            </div>

            {error && <p className={styles.errorMsg}>{error}</p>}
            {success && <p role="status">Senha redefinida com sucesso.</p>}

            <button
              className={styles.submitBtn}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Salvando..." : "Salvar nova senha"}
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

export default ResetPasswordPage;
