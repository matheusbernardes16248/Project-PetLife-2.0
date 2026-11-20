import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from 'expo-router';
import CalendarioCard from '@/components/CalendarioCard';
import BotaoNovoEvento from '@/components/BotaoNovoEvento';
import AgendaTopo from '@/components/AgendaTopo';
import { HomeHeader } from "@/components/home-header";
import { Colors, FontFamily, Spacing, Typography } from "@/constants/theme";
import { useUsuarioLogado } from '@/hooks/useUsuarioLogado';
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  obterIdUsuario,
} from '@/lib/agendaApi';
import { buscarItensDaAgenda, type ItemAgenda } from '@/lib/agendaSaudeApi';

const CalendarioScreen = () => {

  // Rotina, consultas e vacinas dos pets (as mesmas da web e do prontuário).
  const [itens, setItens] = useState<ItemAgenda[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Usuário do login novo (useAuth), com o UserContext antigo como reserva.
  const { id: idDoUsuario } = useUsuarioLogado();

  // Busca rotina + consultas + vacinas. Lista no useCallback tudo o que usa
  // (exigência do React Compiler, que roda no lint).
  const buscarEventos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const id = await obterIdUsuario(idDoUsuario);
      setUserId(id);
      if (!id) {
        setError('Faça login para ver sua agenda.');
        return;
      }

      const pets = await buscarPetsDoTutor().catch(() => []);
      setItens(await buscarItensDaAgenda(id, buscarEventosDoUsuario, pets));
    } catch {
      setError('Não foi possível carregar os eventos.');
    } finally {
      setLoading(false);
    }
  }, [idDoUsuario, setLoading, setError, setUserId, setItens]);

  // Recarrega sempre que a tela abre (ex.: depois de o vet confirmar pela web).
  useFocusEffect(
    useCallback(() => {
      buscarEventos();
    }, [buscarEventos])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <HomeHeader />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>

          {/* Topo igual ao da web: título, troca Lista/Mês e legenda de cores. */}
          <AgendaTopo visao="lista" />

          <View style={styles.actionRow}>
            <BotaoNovoEvento />
          </View>

          <Text style={styles.sectionTitle}>Próximos agendamentos</Text>

          {loading && (
            <ActivityIndicator size="large" color={Colors.purpleMedium} style={styles.carregando} />
          )}

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {!loading && !error && itens.length === 0 && (
            <Text style={styles.emptyText}>Nenhum agendamento ainda.</Text>
          )}

          {!loading && itens.map((item) => (
            <CalendarioCard
              key={item.chave}
              item={item}
              userId={userId}
              onDelete={buscarEventos}
            />
          ))}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  container: {
    backgroundColor: Colors.light.background,
  },
  actionRow: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
    marginBottom: Spacing.md,
  },
  carregando: {
    marginTop: Spacing.xxxl,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.danger,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
});

export default CalendarioScreen;