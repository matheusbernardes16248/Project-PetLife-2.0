import React from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { QrCodeIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { FontFamily } from '@/constants/theme';
import { api } from '@/lib/api';

type AddPatientCardProps = {
  code: string;
  loading?: boolean;
  onChangeCode: (value: string) => void;
  onValidateCode: () => void;
  onOpenScanner: () => void;
};

export function AddPatientCard({
  code,
  loading = false,
  onChangeCode,
  onValidateCode,
  onOpenScanner,
}: AddPatientCardProps) {
  const [validating, setValidating] = React.useState(false);
  const isLoading = loading || validating;

  async function handleValidateCode() {
    const normalizedCode = code.trim();
    if (!normalizedCode) {
      Alert.alert('Código obrigatório', 'Digite o código gerado pelo tutor.');
      return;
    }
    if (isLoading) return;

    try {
      setValidating(true);
      await api.post('/api/shares/redeemsharecode', normalizedCode);
      onValidateCode();
    } catch (error) {
      const status = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { status?: number } }).response?.status
        : undefined;

      Alert.alert(
        'Erro',
        status === 404
          ? 'Código inválido ou expirado.'
          : 'Não foi possível validar o código.',
      );
    } finally {
      setValidating(false);
    }
  }

  return (
    <Card style={styles.card}>
      <View style={styles.content}>

          {/* <QrCodeIcon /> */}


        <Text style={styles.cardTitle}>Adicionar paciente</Text>

        <Text style={styles.cardDescription}>
          {/* Digite ou leia o código QR gerado pelo tutor para vincular o pet à sua
          lista de pacientes */}
          Digite o código gerado pelo tutor para vincular o pet à sua lista de pacientes
        </Text>

        <TextInput
          value={code}
          onChangeText={(value) => onChangeCode(value)}
          placeholder="Digite o código do tutor"
          placeholderTextColor={Colors.textMuted}
          autoCorrect={false}
          editable={!isLoading}
          style={styles.input}
        />

        <Button
          title={isLoading ? 'Validando...' : 'Validar código'}
          onPress={handleValidateCode}
          disabled={isLoading}
          variant="info"
          size="default"
        />

        {isLoading ? (
          <ActivityIndicator color={Colors.info} style={styles.loading} />
        ) : null}

       {/* <View style={styles.secondaryButtonSpacing}>
          <Button
            title="Ler QR Code"
            onPress={onOpenScanner}
            variant="outline"
            size="default"
          />
        </View> */}

      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: Radius.xl,
    ...Shadows.md,
  },
  content: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: FontFamily.primary,
    marginTop: Spacing.md - 2,
    fontSize: Typography.lg,
    color: Colors.light.text,
    textAlign: 'center',
  },
  cardDescription: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.lg - 2,
    fontSize: Typography.sm + 1,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.sm - 2,
    marginBottom: Spacing.lg,
  },
  input: {
    width: '100%',
    height: 54,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
    letterSpacing: 1.5,
    textAlign: 'center',
    backgroundColor: Colors.white,
  },
  loading: {
    marginTop: Spacing.md,
  },
  outlineButton: {
    width: '100%',
    height: 48,
    marginTop: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.info,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  outlineButtonText: {
    fontFamily: FontFamily.primary,
    color: Colors.info,
    fontSize: Typography.md,
  },
  disabledButton: {
    opacity: 0.65,
  },
   secondaryButtonSpacing: {
    width: '100%',
    marginTop: Spacing.md,
  },
});