import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';

import { Calendar, ChevronLeft, ChevronRight, Stethoscope, Syringe } from '@/lib/lucide';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useNavegacaoAgenda } from '@/hooks/useNavegacaoAgenda';
import AgendaTopo from '@/components/AgendaTopo';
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
const DIAS_SEMANA_LONGOS = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado',
];

// Ícone por origem, como nos chips da Agenda da web.
const ICONES = {
  consulta: Stethoscope,
  vacina: Syringe,
  rotina: Calendar,
} as const;

/** "Sexta-feira, 20 de novembro de 2026" (igual ao título da visão Dia da web). */
function tituloDoDia(dia: Date) {
  return `${DIAS_SEMANA_LONGOS[dia.getDay()]}, ${dia.getDate()} de ${MESES[dia.getMonth()].toLowerCase()} de ${dia.getFullYear()}`;
}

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

  // Ao trocar de mês, a lista de baixo mostra um dia desse mês
  // (hoje, se for o mês atual; senão, o dia 1).
  const irParaMes = (novoAno: number, novoMes: number) => {
    const agora = new Date();
    const ehMesAtual = novoAno === agora.getFullYear() && novoMes === agora.getMonth();
    setAno(novoAno);
    setMes(novoMes);
    setDiaSelecionado(ehMesAtual ? agora : new Date(novoAno, novoMes, 1));
  };

  const mesAnterior = () => {
    if (mes === 0) irParaMes(ano - 1, 11);
    else irParaMes(ano, mes - 1);
  };

  const proximoMes = () => {
    if (mes === 11) irParaMes(ano + 1, 0);
    else irParaMes(ano, mes + 1);
  };

  const voltarParaHoje = () => {
    const agora = new Date();
    setAno(agora.getFullYear());
    setMes(agora.getMonth());
    setDiaSelecionado(agora);
  };

  // Cores dos tipos que têm evento em cada dia (até 3 pontinhos por dia).
  const coresPorDia = new Map<string, string[]>();
  eventos.forEach((e) => {
    const chave = `${e.quando.getFullYear()}-${e.quando.getMonth()}-${e.quando.getDate()}`;
    const cores = coresPorDia.get(chave) ?? [];
    const cor = corDoTipo(e.tipo).cor;
    if (!cores.includes(cor) && cores.length < 3) cores.push(cor);
    coresPorDia.set(chave, cores);
  });

  const coresDoDia = (dia: number) => coresPorDia.get(`${ano}-${mes}-${dia}`) ?? [];

  const eventosDoDia = eventos
    .filter((e) => isSameDay(e.quando, diaSelecionado))
    .sort((a, b) => a.quando.getTime() - b.quando.getTime());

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


  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerApp}>
        <HomeHeader />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Topo igual ao da web, com a visão "Mês" marcada. */}
        <AgendaTopo visao="mes" />

        <View style={styles.card}>
          {/* Barra do mês: setas, nome do mês e "Hoje" (como na web). */}
          <View style={styles.navRow}>
            <Pressable onPress={mesAnterior} style={styles.navBtn} accessibilityLabel="Mês anterior">
              <ChevronLeft size={IconSize.md} color={Colors.light.text} />
            </Pressable>

            <Text style={styles.mesAno}>{MESES[mes]} {ano}</Text>

            <Pressable onPress={proximoMes} style={styles.navBtn} accessibilityLabel="Próximo mês">
              <ChevronRight size={IconSize.md} color={Colors.light.text} />
            </Pressable>

            <Pressable onPress={voltarParaHoje} style={styles.hojeBtn}>
              <Text style={styles.hojeBtnText}>Hoje</Text>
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
                return <View key={`v-${i}`} style={styles.celulaEspaco} />;
              }

              const selecionado = isDiaSelecionado(dia);
              const ehHoje = isHoje(dia);
              const cores = coresDoDia(dia);

              return (
                <View key={dia} style={styles.celulaEspaco}>
                  <Pressable
                    style={styles.celula}
                    onPress={() => selecionarDia(dia)}
                    accessibilityLabel={`Ver o dia ${dia} de ${MESES[mes].toLowerCase()}`}
                  >
                    {/* Número num círculo: hoje com contorno laranja; dia escolhido
                        com o degradê oficial do PetLife. */}
                    {selecionado ? (
                      <LinearGradient
                        colors={[Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.numeroCirculo}
                      >
                        <Text style={[styles.celulaText, styles.celulaTextSelecionado]}>{dia}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={[styles.numeroCirculo, ehHoje && styles.numeroHoje]}>
                        <Text style={[styles.celulaText, ehHoje && styles.celulaTextHoje]}>{dia}</Text>
                      </View>
                    )}

                    <View style={styles.pontos}>
                      {cores.map((cor) => (
                        <View key={cor} style={[styles.ponto, { backgroundColor: cor }]} />
                      ))}
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>

        {/* Lista do dia escolhido (como a visão "Dia" da web). */}
        <View style={styles.card}>
          <Text style={styles.eventosTitulo}>{tituloDoDia(diaSelecionado)}</Text>

          {eventosDoDia.length === 0 ? (
            <Text style={styles.emptyText}>Nenhum agendamento neste dia.</Text>
          ) : (
            eventosDoDia.map((ev, indice) => {
              const hora = ev.temHora ? formatarHora(ev.quando) : '—';
              const { cor, fundo } = corDoTipo(ev.tipo);
              const Icone = ICONES[ev.origem];
              const ultimo = indice === eventosDoDia.length - 1;

              return (
                <View key={ev.chave} style={[styles.linhaDoDia, ultimo && styles.linhaSemBorda]}>
                  <Text style={styles.eventoHora}>{hora}</Text>

                  <Pressable
                    style={[
                      styles.chip,
                      { backgroundColor: fundo, borderLeftColor: cor },
                      ev.cancelado && styles.chipCancelado,
                    ]}
                    onPress={() => navegar.abrirFormulario(ev.parametros)}
                  >
                    <View style={[styles.chipIcone, { backgroundColor: Colors.white }]}>
                      <Icone size={IconSize.sm} color={cor} />
                    </View>
                    <View style={styles.chipTextos}>
                      <Text
                        style={[styles.chipTitulo, ev.cancelado && styles.textoRiscado]}
                        numberOfLines={1}
                      >
                        {ev.titulo}
                      </Text>
                      <Text style={styles.chipDetalhe} numberOfLines={1}>
                        {ev.petNome ? `${ev.petNome} • ` : ''}{ev.selo}
                      </Text>
                    </View>
                  </Pressable>
                </View>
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
  headerApp: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xs,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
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
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  // Botões redondos do mês, iguais aos da web.
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: '#f6f8fc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mesAno: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
  },
  hojeBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    borderRadius: Radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  hojeBtnText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  // Faixa cinza-azulada com os dias da semana (como na web).
  semanRow: {
    flexDirection: 'row',
    backgroundColor: '#f1f4fa',
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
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
  celulaEspaco: {
    width: `${100 / 7}%`,
    padding: 2,
  },
  celula: {
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    gap: 3,
  },
  // Hoje: borda roxa e fundo lilás bem claro (igual à web).
  numeroCirculo: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Hoje: contorno laranja (a cor da aba ativa).
  numeroHoje: {
    borderWidth: 2,
    borderColor: Colors.orangeMedium,
  },
  celulaTextHoje: {
    fontFamily: FontFamily.primary,
    color: Colors.orangeMedium,
  },
  celulaText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  celulaTextSelecionado: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
  },
  pontos: {
    flexDirection: 'row',
    gap: 2,
    height: 5,
  },
  ponto: {
    width: 5,
    height: 5,
    borderRadius: Radius.pill,
  },
  eventosTitulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: Spacing.xxl,
  },
  // Linha do dia: hora à esquerda e o chip colorido do tipo (como na web).
  linhaDoDia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  linhaSemBorda: {
    borderBottomWidth: 0,
  },
  eventoHora: {
    width: 48,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    borderLeftWidth: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  chipCancelado: {
    opacity: 0.55,
  },
  chipIcone: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipTextos: {
    flex: 1,
  },
  chipTitulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  chipDetalhe: {
    fontFamily: FontFamily.body,
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: Spacing.xxs,
  },
  textoRiscado: {
    textDecorationLine: 'line-through',
  },
});
