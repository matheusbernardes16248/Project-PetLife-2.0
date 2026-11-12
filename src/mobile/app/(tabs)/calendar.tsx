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
import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';

const BASE_URL = getJsonServerBaseUrl();

type Evento = {
  id: string;
  servico: string;
  data_hora: string;
  recorrente: boolean;
  intervalo_dias: number | null;
  pet_id: string | null;
};

const CalendarioScreen = () => {

  const router = useRouter();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useContext(UserContext);

  const buscarEventos = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);
console.log('ID do usuário:', user?.id); // ← adiciona essa linha
    console.log('URL chamada:', `${BASE_URL}/eventos_rotina?tutor_id=${user.id}`);
      const res = await fetch(`${BASE_URL}/eventos_rotina?tutor_id=${user.id}`);
      if (!res.ok) throw new Error();
      const dados = await res.json();
      setEventos(dados);
    } catch {
      setError('Não foi possível carregar os eventos.');
    } finally {
      setLoading(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      buscarEventos();
    }, [user?.id])
  );

  const formatarTipo = (evento: Evento) => {
    if (!evento.recorrente) return 'único';
    if (evento.intervalo_dias === 1) return 'diário';
    if (evento.intervalo_dias === 7) return 'semanal';
    if (evento.intervalo_dias === 15) return 'quinzenal';
    if (evento.intervalo_dias === 30) return 'mensal';
    return 'sem recorrência';
  };

const formatarData = (dataHora: string) => {
  const parts = dataHora?.split('T')[0]?.split('-');
  if (!parts || parts.length !== 3) return '';
  const [ano, mes, dia] = parts;
  return `${dia}/${mes}/${ano}`;
};
  const formatarHora = (dataHora: string) => {
    return dataHora?.split('T')[1]?.slice(0, 5) ?? '';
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

          {!loading && eventos.map((evento) => (
            <CalendarioCard
              key={evento.id}
              eventoId={evento.id}
              titulo={evento.servico}
              pet={evento.pet_id ?? ''}
              data={formatarData(evento.data_hora)}
              hora={formatarHora(evento.data_hora)}
              tipo={formatarTipo(evento)}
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