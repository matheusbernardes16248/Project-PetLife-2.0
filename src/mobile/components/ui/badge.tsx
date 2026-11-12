//Badge é um componente pequeno com destaque visual (para mostrar status, categoria, etiqueta pequena, info rápida)

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/constants/theme';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'blue' ;

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
};

export function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <View style={[styles.base, badgeStyles[variant]]}>
      <Text style={[styles.text, textStyles[variant]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
  },
  text: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.primary,
  },
});

const badgeStyles = StyleSheet.create({ //estilos da caixa do badge em si
  default: {
    backgroundColor: Colors.defaultSoft,
  },
  success: {
    backgroundColor: Colors.successSoft,
  },
  warning: {
    backgroundColor: Colors.warningSoft,
  },
  danger: {
    backgroundColor: Colors.dangerSoft,
  },
  info: {
    backgroundColor: Colors.infoSoft,
  },
  neutral: {
    backgroundColor: Colors.textLight,
  },
  blue: {
    backgroundColor: Colors.infoSoft,
  }

});

const textStyles = StyleSheet.create({ //estilos do texto do badge
  default: {
    color: Colors.default,
  },
  success: {
    color: Colors.success,
  },
  warning: {
    color: Colors.warning,
  },
  danger: {
    color: Colors.danger,
  },
  info: {
    color: Colors.info,
  },
  neutral: {
    color: Colors.white,
  },
  blue: {
    color: Colors.white,
  }
});