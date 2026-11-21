import React, { useState, ChangeEvent, FormEvent, useEffect } from "react";
import styles from "./UserForm.module.css";
import { useAuth } from "../contexts/AuthContext";
import api, { applyAccessToken, baseURL } from "../api/client";
import { useNavigate } from "react-router-dom";
import { Plus, User } from "lucide-react";
import { getApiErrorMessage } from "../utils/apiError";

interface UserFormData {
  Image: string | File;
  Name: string;
  Cpf: string;
  Crmv: string;
  Telefone: string;
  Endereço: string;
}

export default function UserForm(): React.JSX.Element {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [warning, setWarning] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    Image: user?.imagem ?? "",
    Name: user?.name ?? "",
    Cpf: user?.cpf ?? "",
    Crmv: user?.crmv ?? "",
    Telefone: user?.telefone ?? "",
    Endereço: user?.endereço ?? "",
  });

  const isTutor = user?.role === "Tutor";
  const imgUrl = previewUrl ?? user?.imagem ?? null;
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "Telefone" || name === "Cpf"
          ? value.replace(/[^0-9]/g, "")
          : value,
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      setFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { Crmv, ...tutorData } = formData;
    const { Cpf, ...vetData } = formData;
    console.log(Crmv, Cpf);
    const data = isTutor ? tutorData : vetData;
    if (file) {
      data.Image = file;
    }
    const hasEmpty = Object.entries(data).some(([key, val]) => {
      if (key === "Image") return false;
      return val === "";
    });
    if (hasEmpty || (!isTutor && formData.Crmv.replace(/\D/g, "").length < 4)) {
      setWarning(true);
      setSuccess(false);
      return;
    }
    const sendData = new FormData();
    sendData.append("Image", data.Image);
    sendData.append("Name", formData.Name);
    sendData.append("Cpf", formData.Cpf);
    sendData.append("Crmv", formData.Crmv);
    sendData.append("Telefone", formData.Telefone);
    sendData.append("Endereço", formData.Endereço);

    setLoading(true);
    api
      .post(`${baseURL}/api/users/changeprofile`, sendData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((data) => {
        applyAccessToken(data.headers);
        setUser(data.data);
        setSuccess(true);
        if (
          data.data?.role === "Tutor" &&
          window.location.pathname.startsWith("/vet")
        ) {
          navigate("/tutor/perfil", { replace: true });
        }
      })
      .finally(() => {
        setWarning(false);
        setLoading(false);
      });
  };

  const handlePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const currentPassword = formData.get("CurrentPassword");
    const newPassword = formData.get("NewPassword");
    const confirmPassword = formData.get("ConfirmPassword");

    setPasswordError(null);
    setPasswordSuccess(false);
    if (newPassword !== confirmPassword) {
      setPasswordError("A nova senha e a confirmação não coincidem.");
      return;
    }

    setPasswordLoading(true);
    try {
      await api.post(`${baseURL}/api/users/changepassword`, {
        CurrentPassword: currentPassword,
        NewPassword: newPassword,
        ConfirmPassword: confirmPassword,
      });
      form.reset();
      setPasswordSuccess(true);
    } catch (error) {
      setPasswordError(
        getApiErrorMessage(
          error,
          "Não foi possível alterar a senha. Verifique sua senha atual e tente novamente.",
        ),
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Perfil</h2>
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Seções do perfil"
        >
          <button
            className={`${styles.tab} ${activeTab === "profile" ? styles.activeTab : ""}`}
            type="button"
            role="tab"
            aria-selected={activeTab === "profile"}
            onClick={() => setActiveTab("profile")}
          >
            Dados do perfil
          </button>
          <button
            className={`${styles.tab} ${activeTab === "password" ? styles.activeTab : ""}`}
            type="button"
            role="tab"
            aria-selected={activeTab === "password"}
            onClick={() => setActiveTab("password")}
          >
            Alterar senha
          </button>
        </div>
        {activeTab === "profile" ? (
          <form onSubmit={handleSubmit}>
            <div className={styles.photoSection}>
              <label htmlFor="file-upload" style={{ display: "flex" }}>
                <div className={styles.avatarWrapper}>
                  {imgUrl ? (
                    <img
                      className={styles.image}
                      src={imgUrl}
                      alt="imagem do usuário"
                    />
                  ) : (
                    <User width={60} height={60} color="gray" />
                  )}
                </div>
              </label>
              <div className={styles.badge}>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className={styles.fileInput}
                />

                <Plus height={10} width={10} />
              </div>
              <span className={styles.photoLabel}>Foto (opcional)</span>
            </div>
            {warning && (
              <p className={styles.warning}>Preencha todos os campos</p>
            )}
            {success && (
              <p className={styles.success}>Perfil atualizado com sucesso!</p>
            )}
            <div className={styles.grid}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Nome Completo *</label>
                <input
                  disabled={loading}
                  type="text"
                  name="Name"
                  value={formData.Name}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  {isTutor ? "CPF *" : "CRMV *"}
                </label>
                <input
                  disabled={loading}
                  type="text"
                  name={isTutor ? "Cpf" : "Crmv"}
                  placeholder={isTutor ? "00000000000" : "CRMV-SP 00000"}
                  value={isTutor ? formData.Cpf : formData.Crmv}
                  onChange={handleChange}
                  className={styles.input}
                  maxLength={isTutor ? 11 : 50}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Telefone *</label>
                <input
                  disabled={loading}
                  type="text"
                  name="Telefone"
                  placeholder="00000000000"
                  maxLength={11}
                  value={formData.Telefone}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Endereço *</label>
                <input
                  disabled={loading}
                  type="text"
                  name="Endereço"
                  placeholder="Insira seu endereço completo"
                  value={formData.Endereço}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>
            </div>
            <div className={styles.actions}>
              <button
                disabled={loading}
                type="submit"
                className={`${styles.submitButton} ${user?.role === "Veterinário" ? styles.submitVet : ""}`}
              >
                Salvar
              </button>
            </div>
          </form>
        ) : (
          <form className={styles.passwordForm} onSubmit={handlePasswordSubmit}>
            <div className={styles.grid}>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="CurrentPassword">
                  Senha atual
                </label>
                <input
                  className={styles.input}
                  id="CurrentPassword"
                  name="CurrentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  disabled={passwordLoading}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="NewPassword">
                  Nova senha
                </label>
                <input
                  className={styles.input}
                  id="NewPassword"
                  name="NewPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={passwordLoading}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="ConfirmPassword">
                  Confirmar nova senha
                </label>
                <input
                  className={styles.input}
                  id="ConfirmPassword"
                  name="ConfirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={passwordLoading}
                />
              </div>
            </div>
            {passwordError && (
              <p className={styles.warning} role="alert">
                {passwordError}
              </p>
            )}
            {passwordSuccess && (
              <p className={styles.success} role="status">
                Senha alterada com sucesso.
              </p>
            )}
            <div className={styles.actions}>
              <button
                className={`${styles.submitButton} ${user?.role === "Veterinário" ? styles.submitVet : ""}`}
                type="submit"
                disabled={passwordLoading}
              >
                {passwordLoading ? "Salvando..." : "Alterar senha"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
