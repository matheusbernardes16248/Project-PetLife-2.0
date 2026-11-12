//estilos de botões de ações específicas (excluir, adicionar, compartilhar etc) contendo tamanho, variantes e textos.

import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/constants/theme';

type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'info' | 'successOutline' | 'whiteOutline' ;
type ButtonSize = 'sm' | 'default' | 'lg';

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode; //ícone á esquerda do texto
  rightIcon?: React.ReactNode; //ícone á direita do texto
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  title,
  onPress,
  variant = 'default',
  size = 'default',
  leftIcon,
  rightIcon,
  disabled = false,
  fullWidth = true,
  style,
  textStyle,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        sizeStyles[size],
        variantStyles[variant],
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.content}>
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <Text style={[styles.text, textStyles[variant], textStyle]}>{title}</Text>
        {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
      </View>
    </Pressable>
  );
}
 
const styles = StyleSheet.create({ //Estilos do botão
  base: {
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { //fullWidth = Faz o botão ocupar toda a largura disponível do container pai
    width: '100%',
  },
  content: { //content = Estilo do container interno do botão
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { //text = Estilo base do texto do botão
    fontSize: Typography.sm,
    fontWeight: '600',
    fontFamily: FontFamily.secondary,
  },
  leftIcon: { //leftIcon = É aplicado quando existe um ícone à esquerda do texto do botão
    marginRight: Spacing.sm,
  },
  rightIcon: { //rightIcon = É aplicado quando existe um ícone à direita do texto do botão
    marginLeft: Spacing.sm,
  },
  pressed: { //pressed = Estilo para quando o botão está sendo pressionado
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  }, 
  disabled: { //disable = Estilo para quando o botão está desabilitado
    opacity: 0.5,
  },
});

const sizeStyles = StyleSheet.create({ //Tamanhos dos botões
  sm: { //sm = versão pequena do botão
    minHeight: 36,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  default: { //default = tamanho padrão do botão
    minHeight: 44,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  lg: { //lg = versão maior do botão
    minHeight: 52,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
});

const variantStyles = StyleSheet.create({ //Variações no visual do botão dependendo da variante
  default: { //default = variante padrão do botão
    backgroundColor: Colors.orangeMedium,
  },
  secondary: { //secondary = variante secundária
    backgroundColor: Colors.pinkMedium,
  },
  outline: { //outline = botão com fundo branco e borda
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ghost: { //ghost = botão transparente (ação leve, link com aparência de botão)
    backgroundColor: 'transparent',
  },
  destructive: { //destructive = botão de ação destrutiva (excluir, remover, cancelar etc.)
    backgroundColor: Colors.danger,
  },
  info: {
    backgroundColor: Colors.blueDark,
  },
  successOutline: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  whiteOutline: {
  backgroundColor: Colors.white,
  },

});

const textStyles = StyleSheet.create({ // Estilos de texto dos botões
  default: {  //default = texto branco no botão principal
    color: Colors.white,
  },
  secondary: { //secondary = texto branco do botão secundário
    color: Colors.white,
  },
  outline: { //outline = texto do botão outline
    color: Colors.black,
  },
  ghost: { //ghost = texto do botão ghost
    color: Colors.orangeMedium,
  },
  destructive: { // destructive = texto branco no botão vermelho 
    color: Colors.white,
  },
    info: {
    color: Colors.white,
  },
  successOutline: {
    color: Colors.success,
  },
  whiteOutline: {
  color: Colors.orangeMedium,
  },
});