import React, { useState, useCallback, useContext } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Chip } from 'react-native-paper';
import { Calendar } from '@/lib/lucide';
import { useFocusEffect, useRouter } from 'expo-router';
import CalendarioCard from '@/components/CalendarioCard';
import BotaoNovoEvento from '@/components/BotaoNovoEvento';
import { HomeHeader } from "@/components/home-header";
import { Colors, FontFamily } from "@/constants/theme";
import { UserContext } from '@/contexts/userContext';
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  obterIdUsuario,
} from '@/lib/agendaApi';
import { buscarItensDaAgenda, type ItemAgenda } from '@/lib/agendaSaudeApi';

const CalendarioScreen = () => {

  const router = useRouter();
  // Rotina, consultas e vacinas dos pets (as mesmas da web e do prontuário).
  const [itens, setItens] = useState<ItemAgenda[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useContext(UserContext);

  const buscarEventos = async () => {
    try {
      setLoading(true);
      setError(null);

      const id = await obterIdUsuario(user?.id);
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
  };

  useFocusEffect(
    useCallback(() => {
      buscarEventos();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id])
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <HomeHeader />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>

          <View style={styles.headerRow}>
            <Text style={styles.title}>Rotina</Text>
            <Chip
              icon={({ size, color }) => <Calendar size={size} color={color} />}
              mode="outlined"
              style={styles.calendarChip}
              textStyle={styles.calendarText}
              onPress={() => router.push('/(tabs)/monthly-calendar')}
            >
              Calendário
            </Chip>
          </View>

          <View style={styles.actionRow}>
            <BotaoNovoEvento />
          </View>

          <Text style={styles.sectionTitle}>Próximos Eventos</Text>

          {loading && (
            <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 32 }} />
          )}

          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {!loading && !error && itens.length === 0 && (
            <Text style={styles.emptyText}>Nenhum evento cadastrado ainda.</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  container: {
    backgroundColor: Colors.light.background,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  actionRow: {
    marginBottom: 20,
  },
  title: {
    fontFamily: FontFamily.primary,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: FontFamily.primary,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  calendarChip: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderColor: '#E0E0E0',
  },
  calendarText: {
    color: '#333',
    fontFamily: FontFamily.primary,
    fontWeight: '500',
  },
  errorText: {
    fontFamily: FontFamily.body,
    color: '#b91c1c',
    textAlign: 'center',
    marginTop: 24,
  },
  emptyText: {
    color: '#9CA3AF',
    fontFamily: FontFamily.body,
    textAlign: 'center',
    marginTop: 24,
    fontSize: 15,
  },

});

export default CalendarioScreen;