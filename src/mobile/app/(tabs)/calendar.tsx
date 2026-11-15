import React, { useState, useCallback, useContext } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Chip } from 'react-native-paper';
import { Calendar } from '@/lib/lucide';
import { useFocusEffect } from 'expo-router';
import CalendarioCard from '@/components/CalendarioCard';
import BotaoNovoEvento from '@/components/BotaoNovoEvento';
import { HomeHeader } from "@/components/home-header";
import { Colors, Spacing, FontFamily } from "@/constants/theme";
import { UserContext } from '@/contexts/userContext';
import { useRouter } from 'expo-router';
import {
  buscarEventosDoUsuario,
  buscarNomesDosPets,
  formatarData,
  formatarHora,
  lerDataHora,
  obterIdUsuario,
  tituloDoEvento,
  type EventoRotina,
} from '@/lib/agendaApi';

const CalendarioScreen = () => {

  const router = useRouter();
  const [eventos, setEventos] = useState<EventoRotina[]>([]);
  const [nomesPets, setNomesPets] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useContext(UserContext);

  const buscarEventos = async () => {
    try {
      setLoading(true);
      setError(null);

      const userId = await obterIdUsuario(user?.id);
      if (!userId) {
        setError('Faça login para ver sua agenda.');
        return;
      }

      const [lista, pets] = await Promise.all([
        buscarEventosDoUsuario(userId),
        buscarNomesDosPets().catch(() => ({} as Record<string, string>)),
      ]);

      // Próximos primeiro (ordem de data)
      lista.sort(
        (a, b) => lerDataHora(a.dataHora).getTime() - lerDataHora(b.dataHora).getTime(),
      );
      setEventos(lista);
      setNomesPets(pets);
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

  const formatarTipo = (evento: EventoRotina) => {
    if (!evento.recorrente) return 'único';
    if (evento.intervaloDias === 1) return 'diário';
    if (evento.intervaloDias === 7) return 'semanal';
    if (evento.intervaloDias === 15) return 'quinzenal';
    if (evento.intervaloDias === 30) return 'mensal';
    return 'sem recorrência';
  };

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

          {!loading && !error && eventos.length === 0 && (
            <Text style={styles.emptyText}>Nenhum evento cadastrado ainda.</Text>
          )}

          {!loading && eventos.map((evento) => {
            const quando = lerDataHora(evento.dataHora);
            return (
              <CalendarioCard
                key={evento.id}
                eventoId={evento.id}
                titulo={tituloDoEvento(evento)}
                pet={evento.petId ? nomesPets[evento.petId] ?? '' : ''}
                data={formatarData(quando)}
                hora={formatarHora(quando)}
                tipo={formatarTipo(evento)}
                onDelete={buscarEventos}
              />
            );
          })}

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