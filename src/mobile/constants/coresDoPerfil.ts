// Cor de destaque de cada perfil (arquivo da Lara), igual à web:
// tutor usa o laranja e o degradê oficial; veterinário usa o azul do vet
// (o mesmo degradê verde-água → azul da tela inicial do vet).

import { Colors } from "@/constants/theme";

export type CoresDoPerfil = {
  /** Cor de botões, filtros e marcações. */
  destaque: string;
  /** Fundo clarinho para itens destacados (ex.: notificação não lida). */
  fundoSuave: string;
  /** Degradê de botões principais e do dia escolhido. */
  degrade: readonly [string, string, ...string[]];
};

export const PERFIL_TUTOR: CoresDoPerfil = {
  destaque: Colors.orangeMedium,
  fundoSuave: "#FFF4EC",
  degrade: [Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium],
};

export const PERFIL_VET: CoresDoPerfil = {
  destaque: "#1b7df5",
  fundoSuave: "#EFF6FF",
  degrade: ["#18c4ad", "#1b7df5"],
};

/** Degradê dos headers de saúde / perfil do paciente na visão do veterinário. */
export const DEGRADE_HEADER_VET: [string, string, ...string[]] = [
  "#00B8A9",
  "#149CE3",
  "#2563EB",
];

export function coresDoPerfil(ehVeterinario: boolean): CoresDoPerfil {
  return ehVeterinario ? PERFIL_VET : PERFIL_TUTOR;
}
