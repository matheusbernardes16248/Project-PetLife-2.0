import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Consulta } from "../../types";
import ConsultaCard from "./ConsultaCard";

const consulta: Consulta = {
  id: "consulta-1",
  pet_id: "pet-1",
  clinica: "Clínica PetLife Centro",
  data: "2026-10-05",
  hora: "14:30",
  tipo_atendimento: "Consulta de rotina",
  motivo: "Check-up anual",
  status: "REALIZADA",
  origem_registro: "VETERINARIO",
  autor_id: "vet-1",
  valor: 150,
};

describe("ConsultaCard", () => {
  it("exibe tipo, clínica, status e motivo", () => {
    render(<ConsultaCard consulta={consulta} />);

    expect(screen.getByText("Consulta de rotina")).toBeInTheDocument();
    expect(screen.getByText("Clínica PetLife Centro")).toBeInTheDocument();
    expect(screen.getByText("Realizada")).toBeInTheDocument();
    expect(screen.getByText("Check-up anual")).toBeInTheDocument();
    expect(screen.getByText(/05\/10\/2026/)).toBeInTheDocument();
  });

  it("dispara onDelete ao clicar em excluir", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<ConsultaCard consulta={consulta} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(onDelete).toHaveBeenCalledWith(consulta);
  });

  it("não renderiza excluir sem callback", () => {
    render(<ConsultaCard consulta={consulta} />);
    expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
  });

  it("oculta o selo de status quando showStatus é false", () => {
    render(<ConsultaCard consulta={consulta} showStatus={false} />);
    expect(screen.queryByText("Realizada")).not.toBeInTheDocument();
    // o restante do card continua visível
    expect(screen.getByText("Consulta de rotina")).toBeInTheDocument();
  });

  it("sobrescreve o texto do selo com statusLabel", () => {
    const solicitada: Consulta = { ...consulta, status: "SOLICITADA" };
    render(
      <ConsultaCard
        consulta={solicitada}
        statusLabel="Aguardando confirmação"
      />,
    );
    expect(screen.getByText("Aguardando confirmação")).toBeInTheDocument();
    expect(screen.queryByText("Solicitada")).not.toBeInTheDocument();
  });

  it("mostra aceitar/recusar apenas em consulta SOLICITADA e dispara os callbacks", async () => {
    const user = userEvent.setup();
    const onAccept = vi.fn();
    const onReject = vi.fn();
    const solicitada: Consulta = { ...consulta, status: "SOLICITADA" };
    render(
      <ConsultaCard
        consulta={solicitada}
        onAccept={onAccept}
        onReject={onReject}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Aceitar" }));
    expect(onAccept).toHaveBeenCalledWith(solicitada);

    await user.click(screen.getByRole("button", { name: "Recusar" }));
    expect(onReject).toHaveBeenCalledWith(solicitada);
  });

  it("não mostra aceitar/recusar fora do status SOLICITADA", () => {
    // a consulta base é REALIZADA
    render(
      <ConsultaCard consulta={consulta} onAccept={vi.fn()} onReject={vi.fn()} />,
    );
    expect(
      screen.queryByRole("button", { name: "Aceitar" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Recusar" }),
    ).not.toBeInTheDocument();
  });

  it("mostra iniciar apenas em consulta CONFIRMADA e dispara o callback", async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    const confirmada: Consulta = { ...consulta, status: "CONFIRMADA" };
    render(<ConsultaCard consulta={confirmada} onStart={onStart} />);

    await user.click(screen.getByRole("button", { name: "Iniciar" }));
    expect(onStart).toHaveBeenCalledWith(confirmada);
  });
});
