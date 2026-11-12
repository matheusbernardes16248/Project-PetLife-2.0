import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/constants/theme';

type FormInputProps = TextInputProps & { //FormInputProps herda TextInputProps, isso melhora pois o componente passa a aceitar outros props
  label?: string; 
  error?: string;
  required?: boolean;
};

export function FormInput({
  label, //label ficou opcional, torna o componente mais reutilizável (agora dá para usar para várias coisas: email, senha, nome do pet etc)
  error, //agora o componente tem estado visual de erro (ex: senha incorreta)
  required = false, //agora é possível controlar o campo que é de preenchimento obrigatório
  style, //antes o estilo estava fixo (#fff) agora ele puxa o tema (Colors.white)
  ...props
}: FormInputProps) {
  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View style={[styles.container, error && styles.containerError]}>
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={Colors.textLight}
          {...props}
        />
      </View>
       
      {error ? <Text style={styles.error}>{error}</Text> : null} 
    </View> 
  );
}

const styles = StyleSheet.create({
  wrapper: {  //Estilo do container externo (label, input, error), ele controla o espaçamento vertical geral do componente
    gap: Spacing.xs, 
  },
  label: { //estilo do texto que nomeia o campo (nome do pet, email, senha etc)
    fontSize: Typography.sm,
    fontWeight: '600',
    color: Colors.black,
    fontFamily: FontFamily.secondary,
  },
  required: { //estilo aplicado apenas ao * que aparece quando o campo é obrigatório
    color: Colors.danger,
  },
 container: { //é a aparência da caixa visual do input 
  minHeight: 48,
  borderRadius: Radius.md,
  borderWidth: 1,
  borderColor: Colors.borderStrong,
  backgroundColor: Colors.border,
  justifyContent: 'center',
  paddingHorizontal: Spacing.lg,
},
  containerError: { //é um estilo complementar para quando o campo está com erro, trocando a cor da borda
    borderColor: Colors.danger,
  },
  input: { //é o estilo do texto digitado (textInput)
    fontSize: Typography.md,
    color: Colors.black,
    paddingVertical: 14,
    fontFamily: FontFamily.body,
  },
  error: { //é o estilo da mensagem de erro (e-mail inválido, campo obrigatório etc.)
    fontSize: Typography.xs,
    color: Colors.danger,
    fontFamily: FontFamily.body,
  },
});