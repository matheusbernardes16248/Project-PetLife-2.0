import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PreferenciasNotificacaoModal from "./PreferenciasNotificacaoModal";
import { fetchPreferencias, salvarPreferencias } from "../../services/notificacaoService";

vi.mock("../../services/notificacaoService", () => ({
  fetchPreferencias: vi.fn(),
  salvarPreferencias: vi.fn(),
}));

const mockedFetch = vi.mocked(fetchPreferencias);
const mockedSalvar = vi.mocked(salvarPreferencias);

const preferencias = {
  id: "cfg-1",
  userId: "tutor-1",
  emailAtivo: true,
  pushAtivo: true,
  fcmToken: "token-do-celular",
};

function renderModal(isOpen = true) {
  return render(<PreferenciasNotificacaoModal isOpen={isOpen} onClose={vi.fn()} />);
}

describe("PreferenciasNotificacaoModal", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    mockedSalvar.mockReset();
  });

  it("mostra as preferências atuais nos interruptores", async () => {
    mockedFetch.mockResolvedValue({ ...preferencias, emailAtivo: false });
    renderModal();

    const email = await screen.findByRole("switch", { name: "E-mail" });
    expect(email).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("switch", { name: "Avisos no app" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("não busca nada enquanto está fechado", () => {
    renderModal(false);

    expect(mockedFetch).not.toHaveBeenCalled();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("salva ao alternar, mandando o objeto completo com o fcmToken", async () => {
    mockedFetch.mockResolvedValue(preferencias);
    mockedSalvar.mockImplementation(async (p) => p);
    renderModal();

    await userEvent.click(await screen.findByRole("switch", { name: "E-mail" }));

    expect(mockedSalvar).toHaveBeenCalledWith({ ...preferencias, emailAtivo: false });
    await waitFor(() => {
      expect(screen.getByText("Preferências salvas.")).toBeInTheDocument();
    });
    expect(screen.getByRole("switch", { name: "E-mail" })).toHaveAttribute("aria-checked", "false");
  });

  it("volta ao valor anterior quando salvar falha", async () => {
    mockedFetch.mockResolvedValue(preferencias);
    mockedSalvar.mockRejectedValue(new Error("falha"));
    renderModal();

    await userEvent.click(await screen.findByRole("switch", { name: "Avisos no app" }));

    await waitFor(() => {
      expect(screen.getByText("Não foi possível salvar. Tente de novo.")).toBeInTheDocument();
    });
    expect(screen.getByRole("switch", { name: "Avisos no app" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("avisa quando as duas opções ficam desligadas", async () => {
    mockedFetch.mockResolvedValue({ ...preferencias, emailAtivo: false, pushAtivo: false });
    renderModal();

    expect(
      await screen.findByText("Com as duas opções desligadas, você não recebe nenhum aviso."),
    ).toBeInTheDocument();
  });

  it("mostra erro quando não consegue carregar", async () => {
    mockedFetch.mockRejectedValue(new Error("falha"));
    renderModal();

    expect(
      await screen.findByText("Não foi possível carregar suas preferências."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
