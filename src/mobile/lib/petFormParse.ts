export function parsePesoKg(raw: string): number | null {
  const s = raw.replaceAll(/\s/g, "").replace(",", ".").replaceAll(/kg/gi, "");
  if (!s) return null;
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

export function parseIdadeToDataNascimento(idadeStr: string): string | null {
  const t = idadeStr.trim().toLowerCase();
  const re = /^(\d+)\s*(ano|anos)?$/;
  const mYears = re.exec(t);
  if (!mYears) return null;
  const years = Number.parseInt(mYears[1], 10);
  if (!Number.isFinite(years) || years < 0 || years > 40) return null;
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  return d.toISOString().slice(0, 10);
}

/** Preenche o campo de idade a partir de data ISO; round-trip com parseIdade só quando anos ≥ 1. */
export function birthIsoToApproximateIdadeField(iso: string | null | undefined): {
  idadeDisplay: string;
  canRoundTripWithParser: boolean;
} {
  if (!iso?.trim()) {
    return { idadeDisplay: "", canRoundTripWithParser: true };
  }
  const birth = new Date(iso);
  if (Number.isNaN(birth.getTime())) {
    return { idadeDisplay: "", canRoundTripWithParser: false };
  }
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    years--;
  }
  if (years <= 0) {
    return { idadeDisplay: "", canRoundTripWithParser: false };
  }
  return {
    idadeDisplay: `${years} ${years === 1 ? "ano" : "anos"}`,
    canRoundTripWithParser: true,
  };
}
