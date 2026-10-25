
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { criarEvento } from "../../services/eventoRotinaService";
import type { Pet } from "../../types";
import styles from "./NewEventModal.module.css";

type Props = {
  pets: Pet[];
  aoFechar: () => void;
  aoSalvar: () => void;
};

export default function NewEventModal({
  pets,
  aoFechar,
  aoSalvar,
}: Props) {
  const { user } = useAuth();

  const [petId, setPetId] = useState(
    pets.length > 0 ? pets[0].id : ""
  );
  const [tipo, setTipo] = useState("vacina");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [recorrente, setRecorrente] = useState(false);
  const [intervaloDias, setIntervaloDias] = useState("30");
  const [observacoes, setObservacoes] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function enviar(e: FormEvent) {
    e.preventDefault();

    if (!petId) {
      setErro("Escolha um pet.");
      return;
    }

    if (!data) {
      setErro("Escolha a data do evento.");
      return;
    }

    if (!hora) {
      setErro("Escolha o horário do evento.");
      return;
    }

    if (recorrente && (!intervaloDias || Number(intervaloDias) < 1)) {
      setErro("Informe um intervalo de pelo menos 1 dia.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await criarEvento({
        userId: user?.id ?? "",
        petId: petId,
        tipo: tipo,
        dataHora: `${data}T${hora}:00`,
        recorrente: recorrente,
        intervaloDias: recorrente ? Number(intervaloDias) : null,
        observacoes: observacoes,
        status: "pendente",
      });

      aoSalvar();
    } catch {
      setErro("Não foi possível salvar o evento. Tente novamente.");
      setSalvando(false);
    }
  }

  return (
    <div className={styles.fundo} onClick={aoFechar}>
      <div
        className={styles.janela}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.cabecalho}>
  <div className={styles.infoCabecalho}>
    <h2 className={styles.titulo}>Novo evento</h2>
    <p className={styles.subtitulo}>
      Adicione um novo compromisso para o seu pet.
    </p>
  </div>


          <button
            type="button"
            className={styles.btnFechar}
            onClick={aoFechar}
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={enviar} className={styles.formulario}>
          <label className={styles.campo}>
            Pet

            <select
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              required
            >
              {pets.length === 0 && (
                <option value="">Nenhum pet cadastrado</option>
              )}

              {pets.map((pet) => (
                <option key={pet.id} value={pet.id}>
                  {pet.nome}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.campo}>
            Tipo

            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              required
            >
              <option value="vacina">Vacina</option>
              <option value="vermifugo">Vermífugo</option>
              <option value="antipulgas">Antipulgas</option>
              <option value="consulta">Consulta</option>
              <option value="tosa">Tosa</option>
            </select>
          </label>

          <label className={styles.campo}>
            Data do evento

            <input
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              required
            />
          </label>

          <label className={styles.campo}>
            Horário do evento

            <input
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              required
            />
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={recorrente}
              onChange={(e) => setRecorrente(e.target.checked)}
            />

            Evento recorrente
          </label>

          {recorrente && (
            <label className={styles.campo}>
              Repetir a cada quantos dias?

              <input
                type="number"
                min="1"
                step="1"
                value={intervaloDias}
                onChange={(e) => setIntervaloDias(e.target.value)}
                required
              />
            </label>
          )}

          <label className={styles.campo}>
            Observações

            <textarea
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Adicione detalhes sobre o evento..."
            />
          </label>

          {erro && (
            <p className={styles.erro} role="alert">
              {erro}
            </p>
          )}

          <div className={styles.botoes}>
            <button
              type="button"
              className={styles.btnCancelar}
              onClick={aoFechar}
              disabled={salvando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.btnSalvar}
              disabled={salvando || pets.length === 0}
            >
              {salvando ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
