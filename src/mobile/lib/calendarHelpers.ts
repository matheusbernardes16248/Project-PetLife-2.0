import { Colors } from "@/constants/theme";

export const getEventoStyleMeta = (tipo: string) => {
  switch (tipo?.toLowerCase().trim()) {
    case 'mensal':
      return { accentColor: Colors.purpleMedium, iconBg: '#F3E8FF' };

    case 'semanal':
      return { accentColor: Colors.blueMedium, iconBg: '#E0F2FE' };

    case 'quinzenal':
      return { accentColor: '#0891B2', iconBg: '#CFFAFE' };

    case 'diário':
    case 'diario':
      return { accentColor: '#16A34A', iconBg: '#DCFCE7' };

    case 'único':
    case 'unico':
    case 'sem recorrência':
    case 'sem recorrencia':
      return { accentColor: '#D97706', iconBg: '#FEF3C7' };

    default:
      return { accentColor: Colors.textMuted, iconBg: '#F3F4F6' };
  }
};