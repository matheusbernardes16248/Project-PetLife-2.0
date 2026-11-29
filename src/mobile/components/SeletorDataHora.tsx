// Seletor de data e hora da agenda (arquivo da Lara), usado na agenda do tutor e na do veterinário.
// Por que existe: o calendário do celular funciona diferente no Android e no iPhone.
// - Android: abre a janelinha do sistema, que fecha sozinha ao escolher ou cancelar.
// - iPhone: o estilo "calendar" não existe (dava erro) e o seletor não fecha sozinho.
//   Por isso, no iPhone ele abre numa janela por baixo, com os botões "Cancelar" e "Pronto".
// - Web: não mostra nada (a data é digitada no campo).

import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '@/constants/theme';

type Props = {
  visivel: boolean;
  modo: 'date' | 'time';
  valor: Date;
  aoEscolher: (escolhida: Date) => void;
  aoFechar: () => void;
};

export default function SeletorDataHora({ visivel, modo, valor, aoEscolher, aoFechar }: Props) {
  // No iPhone, guarda o que a pessoa está girando até ela tocar em "Pronto".
  const [rascunho, setRascunho] = useState(valor);

  useEffect(() => {
    if (visivel) setRascunho(valor);
    // Só reinicia quando a janela abre, para não perder o que a pessoa está escolhendo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visivel]);

  if (!visivel || Platform.OS === 'web') return null;

  if (Platform.OS === 'android') {
    return (
      <DateTimePicker
        value={valor}
        mode={modo}
        display={modo === 'date' ? 'calendar' : 'default'}
        is24Hour
        onValueChange={(_evento, escolhida) => {
          aoFechar();
          aoEscolher(escolhida);
        }}
        onDismiss={aoFechar}
      />
    );
  }

  // iPhone
  return (
    <Modal visible transparent animationType="slide" onRequestClose={aoFechar}>
      <Pressable style={styles.fundo} onPress={aoFechar} accessibilityLabel="Fechar seletor" />
      <View style={styles.janela}>
        <View style={styles.barra}>
          <Pressable onPress={aoFechar} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.cancelar}>Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              aoFechar();
              aoEscolher(rascunho);
            }}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={styles.pronto}>Pronto</Text>
          </Pressable>
        </View>
        <DateTimePicker
          value={rascunho}
          mode={modo}
          display={modo === 'date' ? 'inline' : 'spinner'}
          locale="pt-BR"
          themeVariant="light"
          accentColor={Colors.blueMedium}
          onValueChange={(_evento, escolhida) => setRascunho(escolhida)}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  janela: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelar: { fontSize: 16, color: Colors.textMuted },
  pronto: { fontSize: 16, fontWeight: '700', color: Colors.blueMedium },
});
