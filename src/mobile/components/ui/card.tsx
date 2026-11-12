import React from 'react';
import { StyleSheet, Text, TextProps, View, ViewProps } from 'react-native';
import { Colors, FontFamily, Radius, Shadows, Spacing, Typography } from '@/constants/theme';

export function Card({ style, ...props }: ViewProps) { //Card = componente principal do card / style...props = pega a prop style que vier de fora
  return <View style={[styles.card, style]} {...props} />; // styles.card, style = o estilo padrão do card + o estilo extra passado pelo uso
}

export function CardHeader({ style, ...props }: ViewProps) { //CardHeader = é a área superior do card (aqui deve conter título, descrição, ação do topo)
  return <View style={[styles.header, style]} {...props} />;
}

export function CardTitle({ style, ...props }: TextProps) { //CardTitle = é o título principal do card (usa aqui separado para padronizar tamanho, peso, cor)
  return <Text style={[styles.title, style]} {...props} />;
}

export function CardDescription({ style, ...props }: TextProps) { //CardDescrition = é o texto complementar do card
  return <Text style={[styles.description, style]} {...props} />;
}

export function CardAction({ style, ...props }: ViewProps) { //cardAction = é uma área reservada para uma ação dentro do card, normalmente no topo (ícone de editar, compartilhar, excluir)
  return <View style={[styles.action, style]} {...props} />;
}

export function CardContent({ style, ...props }: ViewProps) { //cardContent = é a área principal de conteúdo do card (dentro podem ficar campos, textos, badges etc.) usado para padronizar padding interno e gap entre os elementos dentro do card
  return <View style={[styles.content, style]} {...props} />;
}

export function CardFooter({ style, ...props }: ViewProps) { //cardFooter = parte inferior do card (aqui entram botões de ação, resumo final, legendas etc) usado para padronizar o layout do rodapé do card
  return <View style={[styles.footer, style]} {...props} />;
}

const styles = StyleSheet.create({ //conjunto de estilos dos cards
  card: { //aqui é definida a base padrão do container do card
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    ...Shadows.md,
  },

  header: { //define espaçamento interno do cabeçalho
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.xs,
  },

  title: { //define o visual do título do card
    fontSize: Typography.md,
    fontWeight: '700',
    color: Colors.light.text,
    fontFamily: FontFamily.primary,
  },

  description: { //define o visual do texto secundário
    fontSize: Typography.sm,
    color: Colors.textMuted,
    lineHeight: 20,
    fontFamily: FontFamily.body,
  },

  action: { //posiciona a ação mais para o final do container pai Card
    alignSelf: 'flex-end',
  },

  content: { //aqui é definido o corpo do card
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },

  footer: { //define o layout do rodapé
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});