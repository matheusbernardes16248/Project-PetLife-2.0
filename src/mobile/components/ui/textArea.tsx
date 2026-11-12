// Textarea é um campo de texto grande, para o usuário escrever várias linhas
// Esse componente encapsula um TextInput multilinha com: label opcional em cima, borda e espaçamento padronizados, estado de erro e mensagem de erro embaixo

import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View, Text } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

type TextareaProps = TextInputProps & { //TextArea aceita todas as props normais de TextInput e as adicionais label e error
  label?: string;
  error?: string;
};

export function Textarea({ label, error, style, ...props }: TextareaProps) {
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={[styles.container, error && styles.containerError]}>
        <TextInput
          multiline //permite várias linhas
          textAlignVertical="top" //faz o texto começar no topo
          placeholderTextColor={Colors.textLight} //cor do placeholder
          style={[styles.input, style]} //define altura, fonte, cor etc.
          {...props}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { //estilo do View externo, elemento que envolve label, caixa do campo de texto e mensagem de erro
    gap: Spacing.xs,
  },
  label: { //estilo do texto que aparece em cima do campo (observações, sintomas, descrição etc.)
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.black,
  },
  container: { //é a caixa visual do TextArea, onde vai o texto
    minHeight: 120,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  containerError: { //estilo da caixa que só aparece quando tem erro (borda fica vermelha)
    borderColor: Colors.danger,
  },
  input: { //é o estilo do TextInput (a parte onde o usuário digita)
    fontSize: Typography.sm,
    color: Colors.black,
    minHeight: 96,
  },
  error: { // é o estilo do texto da mensagem de erro
    fontSize: Typography.xs,
    color: Colors.danger,
  },
});