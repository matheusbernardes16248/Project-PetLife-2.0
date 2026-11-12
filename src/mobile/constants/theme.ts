import { Platform } from "react-native";

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

export const Colors = {
  orangeMedium: "#ff6900",
  pinkMedium: "#f4359b",
  blueMedium: "#497dfd",
  blueDark: "#155dfc",
  greenMedium: "#00bba7",

  purpleMedium: "#9333ea",

  // gradient colors
  orangeTransparent: "#ff8a04d0",
  pinkTransparent: "#fb64b7d8",
  blueTransparent: "#51a2ffd7",
  transparentWhiteBg: "#ffffff2d",
  transparentWhiteBorder: "#ffffff3f",

  white: "#FFFFFF",
  black: "#000000",

  border: "#E5E7EB",
  borderStrong: "#D1D5DB",

  default: "#ff6900",
  defaultSoft: "#ffaa6d",
  success: "#16A34A",
  successSoft: "#9ddbb5",
  warning: "#f1b307",
  warningSoft: "#f7d885",
  danger: "#DC2626",
  dangerSoft: "#fd9d9d",
  info: "#2563EB",
  infoSoft: "#8aafff",

  textMuted: "#6B7280",
  textLight: "#9CA3AF",

  light: {
    text: "#11181C",
    background: "#fff",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: "#ECEDEE",
    background: "#151718",
    tint: tintColorDark,
    icon: "#9BA1A6",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: tintColorDark,
  },
};

/**
 * FontFamily — Família de fontes global do projeto PetLife
 *
 * Utiliza a fonte Nunito carregada via @expo-google-fonts/nunito.
 *
 * Como usar:
 *   import { FontFamily } from '@/constants/theme';
 *
 *   StyleSheet.create({
 *     meuTexto: { fontFamily: FontFamily.primary }
 *   })
 *
 * Variantes disponíveis:
 *   FontFamily.primary   → Nunito ExtraBold (800) — títulos, cabeçalhos, destaques
 *   FontFamily.secondary → Nunito SemiBold  (600) — subtítulos, labels, botões
 *   FontFamily.body      → Nunito Regular   (400) — textos corridos, inputs, texto geral
 *
 * IMPORTANTE: Sempre mantenha o fontWeight junto ao fontFamily para compatibilidade com a web.
 * NÃO hardcode o nome da fonte — sempre importe FontFamily de '@/constants/theme'.
 */
export const FontFamily = {
  /** Nunito ExtraBold (800) — use em títulos, cabeçalhos e elementos de destaque */
  primary: "Nunito_800ExtraBold",
  /** Nunito SemiBold (600) — use em subtítulos, labels de formulário e textos de botões */
  secondary: "Nunito_600SemiBold",
  /** Nunito Regular (400) — use em textos de parágrafo, inputs e texto geral */
  body: "Nunito_400Regular",
} as const;

/**
 * Fonts — mapeamento legado por plataforma.
 * `sans` é o texto corrido do app (Nunito Regular), alinhado a FontFamily.body.
 * Para títulos e rótulos, prefira FontFamily.primary / FontFamily.secondary.
 */
export const Fonts = Platform.select({
  ios: {
    sans: FontFamily.body,
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: FontFamily.body,
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: FontFamily.body,
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const Spacing = {
  //Espaçamento
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  //border radius
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
};

export const Typography = {
  //tipografia
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

export const IconSize = {
  //tamanho do ícone
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
};

export const Shadows = {
  //sombras
  sm: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  md: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  lg: {
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
};
