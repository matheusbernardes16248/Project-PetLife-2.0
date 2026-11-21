import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator, RefreshControl } from 'react-native';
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
  // "Puxar para atualizar" (a lista continua na tela enquanto recarrega).
  const [atualizando, setAtualizando] = useState(false);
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
      setAtualizando(false);
    }
  }, [idDoUsuario, setLoading, setError, setUserId, setItens, setAtualizando]);

  // Recarrega sempre que a tela abre (ex.: depois de o vet confirmar pela web).
  useFocusEffect(
    useCallback(() => {
      buscarEventos();
    }, [buscarEventos])
  );

  // Só de hoje em diante. Rotina que se repete aparece uma vez (a próxima).
  const agora = new Date();
  const inicioDeHoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
  const seriesMostradas = new Set<string>();
  const proximos = itens.filter((item) => {
    if (item.quando.getTime() < inicioDeHoje) return false;
    if (!item.serie) return true;
    if (seriesMostradas.has(item.serie)) return false;
    seriesMostradas.add(item.serie);
    return true;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <HomeHeader />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              buscarEventos();
            }}
          />
        }
      >
        <View style={styles.container}>

          {/* Topo igual ao da web: título, troca Lista/Mês e legenda de cores. */}
          <AgendaTopo visao="lista" />

          <View style={styles.actionRow}>
            <BotaoNovoEvento />
          </View>

          <Text style={styles.sectionTitle}>Próximos agendamentos</Text>

          {loading && !atualizando && itens.length === 0 && (
            <ActivityIndicator size="large" color={Colors.purpleMedium} style={styles.carregando} />
          )}

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {!loading && !error && proximos.length === 0 && (
            <Text style={styles.emptyText}>Nenhum agendamento de hoje em diante.</Text>
          )}

          {proximos.map((item) => (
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