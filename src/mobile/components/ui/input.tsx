import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Pressable,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/constants/theme';

type FormInputProps = TextInputProps & { //FormInputProps herda TextInputProps, isso melhora pois o componente passa a aceitar outros props
  label?: string; 
  error?: string;
  required?: boolean;
  showPasswordToggle?: boolean;
};

export function FormInput({
  label, //label ficou opcional, torna o componente mais reutilizável (agora dá para usar para várias coisas: email, senha, nome do pet etc)
  error, //agora o componente tem estado visual de erro (ex: senha incorreta)
  required = false, //agora é possível controlar o campo que é de preenchimento obrigatório
  style, //antes o estilo estava fixo (#fff) agora ele puxa o tema (Colors.white)
  secureTextEntry,
  showPasswordToggle = false,
  ...props
}: FormInputProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isSecure = showPasswordToggle ? !passwordVisible : Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View
        style={[
          styles.container,
          showPasswordToggle && styles.containerWithToggle,
          error && styles.containerError,
        ]}
      >
        <TextInput
          style={[styles.input, showPasswordToggle && styles.inputWithToggle, style]}
          placeholderTextColor={Colors.textLight}
          secureTextEntry={isSecure}
          {...props}
        />
        {showPasswordToggle ? (
          <Pressable
            onPress={() => setPasswordVisible((visible) => !visible)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
            style={styles.toggleButton}
          >
            {passwordVisible ? (
              <EyeOff size={20} color={Colors.textMuted} />
            ) : (
              <Eye size={20} color={Colors.textMuted} />
            )}
          </Pressable>
        ) : null}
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
  containerWithToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.sm,
  },
  inputWithToggle: {
    flex: 1,
    paddingRight: Spacing.xs,
  },
  toggleButton: {
    padding: Spacing.xs,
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