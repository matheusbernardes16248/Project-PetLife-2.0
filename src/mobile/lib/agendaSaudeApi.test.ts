import {
  brParaIso,
  datasDaRotina,
  isoParaBr,
  podeApagarConsulta,
  statusPermitidos,
  type Consulta,
} from "./agendaSaudeApi";

// Os caminhos "@/..." não funcionam no Jest do projeto, então eles são simulados aqui.
jest.mock("@/lib/api", () => ({ __esModule: true, default: {} }), { virtual: true });
jest.mock("@/lib/petApi", () => ({ __esModule: true, listPets: jest.fn() }), { virtual: true });
jest.mock("@/lib/agendaApi", () => jest.requireActual("./agendaApi"), { virtual: true });
jest.mock("@/constants/theme", () => ({ __esModule: true, Colors: {} }), { virtual: true });

const consulta: Consulta = {
  id: "c1",
  pet_id: "p1",
  data: "2026-12-10",
  hora: "10:00",
  tipo_atendimento: "Rotina",
  status: "SOLICITADA",
  origem_registro: "TUTOR",
  autor_id: "u1",
};

describe("agendaSaudeApi", () => {
  it("converte a data entre os formatos", () => {
    expect(brParaIso("20/11/2026")).toBe("2026-11-20");
    expect(isoParaBr("2026-11-20")).toBe("20/11/2026");
  });

  it("consulta nova com veterinário fica como Solicitada", () => {
    expect(statusPermitidos(null, true, "2026-12-10")).toEqual(["SOLICITADA"]);
  });

  it("consulta Solicitada só pode ser cancelada", () => {
    expect(statusPermitidos(consulta, true, "2026-12-10")).toEqual(["SOLICITADA", "CANCELADA"]);
  });

  it("só quem criou a consulta pode apagar", () => {
    expect(podeApagarConsulta(consulta, "u1")).toBe(true);
    expect(podeApagarConsulta(consulta, "u2")).toBe(false);
  });

  it("rotina mensal aparece nas repetições do próximo ano", () => {
    const tosa = {
      id: "e1",
      userId: "u1",
      petId: "p1",
      tipo: "tosa",
      dataHora: "2026-01-01T12:00:00Z",
      recorrente: true,
      intervaloDias: 30,
    };

    expect(datasDaRotina(tosa, new Date(2026, 0, 1))).toHaveLength(13);
    expect(datasDaRotina({ ...tosa, recorrente: false }, new Date(2026, 0, 1))).toHaveLength(1);
  });
});
