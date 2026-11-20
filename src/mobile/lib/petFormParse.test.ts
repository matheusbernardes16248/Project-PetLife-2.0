import {
  ageLabelFromBirth,
  isoDateToLocalDate,
  localDateToIso,
  parsePesoKg,
  sliceIsoDate,
} from "./petFormParse";

describe("parsePesoKg", () => {
  it("aceita decimal com virgula e sufixo kg", () => {
    expect(parsePesoKg("28,5 kg")).toBe(28.5);
  });

  it("retorna null para vazio", () => {
    expect(parsePesoKg("")).toBeNull();
  });
});

describe("isoDateToLocalDate / localDateToIso", () => {
  it("converte yyyy-mm-dd sem deslocar o dia", () => {
    const date = isoDateToLocalDate("2022-03-01");
    expect(date).not.toBeNull();
    expect(localDateToIso(date!)).toBe("2022-03-01");
  });

  it("rejeita data invalida", () => {
    expect(isoDateToLocalDate("2022-13-01")).toBeNull();
    expect(isoDateToLocalDate("nao-e-data")).toBeNull();
  });
});

describe("sliceIsoDate", () => {
  it("corta datetime ISO para a data", () => {
    expect(sliceIsoDate("2022-03-01T12:00:00.000Z")).toBe("2022-03-01");
  });

  it("retorna vazio quando ausente", () => {
    expect(sliceIsoDate(null)).toBe("");
  });
});

describe("ageLabelFromBirth", () => {
  const now = new Date(2025, 2, 1);

  it("calcula anos completos a partir da data", () => {
    expect(ageLabelFromBirth("2022-03-01", now)).toBe("3 anos");
  });

  it("usa singular para 1 ano", () => {
    expect(ageLabelFromBirth("2024-03-01", now)).toBe("1 ano");
  });

  it("retorna menos de 1 ano quando ainda nao completou", () => {
    expect(ageLabelFromBirth("2024-09-01", now)).toBe("menos de 1 ano");
  });

  it("retorna vazio para iso invalido", () => {
    expect(ageLabelFromBirth("nao-e-data", now)).toBe("");
    expect(ageLabelFromBirth(null, now)).toBe("");
  });
});
