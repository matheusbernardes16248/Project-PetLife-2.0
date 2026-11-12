import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import {
  FontFamily,
  Colors,
} from '@/constants/theme';

export default function BotaoNovoEvento() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={[
        Colors.orangeMedium,
        Colors.pinkMedium,
        Colors.blueMedium,
      ]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.gradient}
    >
      <Button
        mode="contained"
        icon="plus"
        buttonColor="transparent"
        contentStyle={styles.buttonContent}
        style={styles.novoEventoBtn}
        labelStyle={styles.novoEventoLabel}
        onPress={() => router.push('/add-evento')}
      >
        Novo Evento
      </Button>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: 12,
    width: '100%',
    marginVertical: 10,
    overflow: 'hidden',
  },

  novoEventoBtn: {
    borderRadius: 12,
    backgroundColor: 'transparent',
  },

  buttonContent: {
    height: 50,
  },

  novoEventoLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textTransform: 'none',
    fontFamily: FontFamily.primary,
  },
});