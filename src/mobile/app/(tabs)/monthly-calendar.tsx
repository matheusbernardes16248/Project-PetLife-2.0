import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';

import { ArrowLeft, ChevronLeft, ChevronRight } from '@/lib/lucide';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useNavegacaoAgenda } from '@/hooks/useNavegacaoAgenda';
import { LinearGradient } from 'expo-linear-gradient';
import { HomeHeader } from "@/components/home-header";
import { useUsuarioLogado } from '@/hooks/useUsuarioLogado';
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  formatarHora,
  obterIdUsuario,
} from '@/lib/agendaApi';
import { buscarItensDaAgenda, corDoTipo, type ItemAgenda } from '@/lib/agendaSaudeApi';

import {
  Colors,
  Spacing,
  Typography,
  Radius,
  FontFamily,
  Shadows,
  IconSize,
} from '@/constants/theme';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getDiasDoMes(ano: number, mes: number) {
  const primeiro = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  return { primeiro, total };
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}

export default function MonthlyCalendarScreen() {
  const navegar = useNavegacaoAgenda();
  // Usuário do login novo (useAuth), com o UserContext antigo como reserva.
  const { id: idDoUsuario } = useUsuarioLogado();

  const hoje = new Date();

  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [diaSelecionado, setDiaSelecionado] = useState<Date>(hoje);
  // Rotina, consultas e vacinas (as mesmas da web e do prontuário).
  const [eventos, setEventos] = useState<ItemAgenda[]>([]);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      const agora = new Date();
      setAno(agora.getFullYear());
      setMes(agora.getMonth());
      setDiaSelecionado(agora);

      (async () => {
        const userId = await obterIdUsuario(idDoUsuario);
        if (!userId) return;

        const pets = await buscarPetsDoTutor().catch(() => []);
        const lista = await buscarItensDaAgenda(userId, buscarEventosDoUsuario, pets).catch(
          () => [] as ItemAgenda[],
        );
        if (!ativo) return;
        setEventos(lista);
      })();

      return () => {
        ativo = false;
      };
      // Lista tudo o que o callback usa (exigência do React Compiler, que roda no lint).
    }, [idDoUsuario, setAno, setMes, setDiaSelecionado, setEventos]),
  );

  const mesAnterior = () => {
    if (mes === 0) { setMes(11); setAno((a) => a - 1); }
    else { setMes((m) => m - 1); }
  };

  const proximoMes = () => {
    if (mes === 11) { setMes(0); setAno((a) => a + 1); }
    else { setMes((m) => m + 1); }
  };

  const voltarParaHoje = () => {
    const agora = new Date();
    setAno(agora.getFullYear());
    setMes(agora.getMonth());
    setDiaSelecionado(agora);
  };

  const diasComEvento = new Set(
    eventos.map((e) => {
      const local = e.quando;
      return `${local.getFullYear()}-${local.getMonth()}-${local.getDate()}`;
    }),
  );

  const temEvento = (dia: number) =>
    diasComEvento.has(`${ano}-${mes}-${dia}`);

  const eventosDoDia = eventos.filter((e) =>
    isSameDay(e.quando, diaSelecionado),
  );

  const { primeiro, total } = getDiasDoMes(ano, mes);

  const celulas: (number | null)[] = [
    ...Array(primeiro).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  const selecionarDia = (dia: number) => {
    setDiaSelecionado(new Date(ano, mes, dia));
  };

  const isDiaSelecionado = (dia: number) =>
    diaSelecionado.getDate() === dia &&
    diaSelecionado.getMonth() === mes &&
    diaSelecionado.getFullYear() === ano;

  const isHoje = (dia: number) =>
    hoje.getDate() === dia &&
    hoje.getMonth() === mes &&
    hoje.getFullYear() === ano;

  const isMesAtual = ano === hoje.getFullYear() && mes === hoje.getMonth();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <HomeHeader />
      </View>

      <LinearGradient
        colors={[Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => navegar.abrirRotina()}
        >
          <ArrowLeft size={20} color={Colors.white} />
        </Pressable>

        <View style={styles.headerTextContent}>
          <Text style={styles.headerTitle}>Calendário</Text>
          <Text style={styles.headerSubtitle}>Visualize sua rotina mensal</Text>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.navRow}>
            <Pressable onPress={mesAnterior} style={styles.navBtn}>
              <ChevronLeft size={IconSize.md} color={Colors.blueMedium} />
            </Pressable>

            <View style={styles.mesAnoWrapper}>
              <Text style={styles.mesAno}>{MESES[mes]} {ano}</Text>
              {/* MELHORIA-01: botão voltar para hoje */}
              {!isMesAtual && (
                <Pressable onPress={voltarParaHoje} style={styles.hojeBtn}>
                  <Text style={styles.hojeBtnText}>Hoje</Text>
                </Pressable>
              )}
            </View>

            <Pressable onPress={proximoMes} style={styles.navBtn}>
              <ChevronRight size={IconSize.md} color={Colors.blueMedium} />
            </Pressable>
          </View>

          <View style={styles.semanRow}>
            {DIAS_SEMANA.map((d) => (
              <Text key={d} style={styles.semanLabel}>{d}</Text>
            ))}
          </View>

          <View style={styles.grade}>
            {celulas.map((dia, i) => {
              if (!dia) {
                return <View key={`v-${i}`} style={styles.celulaVazia} />;
              }

              const selecionado = isDiaSelecionado(dia);
              const hoje_ = isHoje(dia);
              const temEv = temEvento(dia);

              return (
                <Pressable
                  key={dia}
                  style={[
                    styles.celula,
                    selecionado && styles.celulaSelecionada,
                  ]}
                  onPress={() => selecionarDia(dia)}
                >
                  <Text
                    style={[
                      styles.celulaText,
                      selecionado && styles.celulaTextSelecionado,
                      !selecionado && hoje_ && styles.celulaTextHoje,
                    ]}
                  >
                    {dia}
                  </Text>

                  {temEv && (
                    <View style={[styles.dot, selecionado && styles.dotBranco]} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.eventosSection}>
          <Text style={styles.eventosTitulo}>
            {diaSelecionado.getDate() === hoje.getDate() &&
            diaSelecionado.getMonth() === hoje.getMonth()
              ? 'Hoje'
              : `${diaSelecionado.getDate()} de ${MESES[diaSelecionado.getMonth()]}`}
          </Text>

          {eventosDoDia.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>Nenhum evento neste dia</Text>
            </View>
          ) : (
            eventosDoDia.map((ev) => {
              const hora = ev.temHora ? formatarHora(ev.quando) : '--:--';
              const { cor } = corDoTipo(ev.tipo);

              return (
                <Pressable
                  key={ev.chave}
                  style={[styles.eventoCard, ev.cancelado && { opacity: 0.55 }]}
                  onPress={() => navegar.abrirFormulario(ev.parametros)}
                >
                  <View style={styles.eventoHoraCol}>
                    <Text style={styles.eventoHora}>{hora}</Text>
                  </View>

                  {/* Cor por tipo, igual à legenda da Agenda da web */}
                  <View style={[styles.eventoBarra, { backgroundColor: cor }]} />

                  <View style={styles.eventoInfo}>
                    <Text
                      style={[styles.eventoNome, ev.cancelado && { textDecorationLine: 'line-through' }]}
                    >
                      {ev.titulo}
                    </Text>
                    <Text style={styles.eventoPet}>
                      {ev.petNome ? `🐾 ${ev.petNome} • ` : ''}{ev.selo}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  headerTextContent: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
    color: Colors.white,
  },
  headerSubtitle: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.white,
    opacity: 0.9,
    marginTop: Spacing.xs,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xxl,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mesAnoWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  mesAno: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
  },
  hojeBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.blueMedium,
  },
  hojeBtnText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.white,
  },
  semanRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  semanLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  celulaVazia: {
    width: `${100 / 7}%`,
    aspectRatio: 1.15,
  },
  celula: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
  },
  celulaSelecionada: {
    backgroundColor: Colors.blueMedium,
  },
  celulaText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  celulaTextSelecionado: {
    color: Colors.white,
    fontFamily: FontFamily.primary,
  },
  celulaTextHoje: {
    color: Colors.blueMedium,
    fontFamily: FontFamily.primary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.orangeMedium,
    marginTop: 2,
  },
  dotBranco: {
    backgroundColor: Colors.white,
  },
  eventosSection: {
    gap: Spacing.sm,
  },
  eventosTitulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xxxl,
    alignItems: 'center',
    ...Shadows.sm,
  },
  emptyText: {
    fontFamily: FontFamily.secondary,
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },
  eventoCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.sm,
  },
  eventoHoraCol: {
    width: 44,
    alignItems: 'center',
  },
  eventoHora: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.blueMedium,
  },
  eventoBarra: {
    width: 4,
    height: 42,
    borderRadius: Radius.sm,
    backgroundColor: Colors.blueMedium,
  },
  eventoInfo: {
    flex: 1,
  },
  eventoNome: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    color: Colors.light.text,
  },
  eventoPet: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});
