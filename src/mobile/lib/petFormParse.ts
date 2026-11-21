export function parsePesoKg(raw: string): number | null {
  const s = raw.replaceAll(/\s/g, "").replace(",", ".").replaceAll(/kg/gi, "");
  if (!s) return null;
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/** Converte `yyyy-mm-dd` em Date local, ou null se inválido. */
export function isoDateToLocalDate(iso: string | null | undefined): Date | null {
  if (!iso?.trim()) return null;
  const p = iso.trim().slice(0, 10).split("-");
  if (p.length !== 3) return null;
  const year = Number(p[0]);
  const month = Number(p[1]);
  const day = Number(p[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function localDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function sliceIsoDate(raw: string | null | undefined): string {
  if (!raw?.trim()) return "";
  const iso = raw.trim().slice(0, 10);
  return isoDateToLocalDate(iso) ? iso : "";
}

/** Idade derivada da data de nascimento (nunca armazenada como string livre). */
export function ageLabelFromBirth(
  iso: string | null | undefined,
  now: Date = new Date(),
): string {
  const birth = isoDateToLocalDate(iso);
  if (!birth) return "";
  let years = now.getFullYear() - birth.getFullYear();
  const monthDelta = now.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < birth.getDate())) {
    years--;
  }
  if (years <= 0) return "menos de 1 ano";
  return `${years} ${years === 1 ? "ano" : "anos"}`;
}
