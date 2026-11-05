import React, { useState, ChangeEvent, FormEvent, useEffect } from "react";
import styles from "./UserForm.module.css";
import { useAuth } from "../contexts/AuthContext";
import api, { baseURL } from "../api/client";
import { Plus, User } from "lucide-react";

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

  const [warning, setWarning] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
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
    if (hasEmpty) {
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
        setUser(data.data);
        setSuccess(true);
      })
      .finally(() => {
        setWarning(false);
        setLoading(false);
      });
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
      </div>
    </div>
  );
}
