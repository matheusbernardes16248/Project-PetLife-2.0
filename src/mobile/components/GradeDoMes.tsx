// Grade do mês da Agenda (arquivo da Lara): setas, "Hoje", dias da semana e os
// dias com pontinhos coloridos. É o mesmo visual da tela "Mês" do tutor
// (monthly-calendar.tsx); aqui fica separado para a Agenda do vet usar.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft, ChevronRight } from '@/lib/lucide';
import {
  Colors,
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { PERFIL_TUTOR, type CoresDoPerfil } from '@/constants/coresDoPerfil';

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type Props = {
  ano: number;
  mes: number; // 0 = janeiro
  diaSelecionado: Date;
  /** Cores dos pontinhos de cada dia (até 3). */
  coresDoDia: (dia: number) => string[];
  aoEscolherDia: (dia: number) => void;
  aoMesAnterior: () => void;
  aoProximoMes: () => void;
  aoHoje: () => void;
  /** Cores do perfil: laranja do tutor (padrão) ou azul do vet. */
  cores?: CoresDoPerfil;
};

export default function GradeDoMes({
  ano,
  mes,
  diaSelecionado,
  coresDoDia,
  aoEscolherDia,
  aoMesAnterior,
  aoProximoMes,
  aoHoje,
  cores = PERFIL_TUTOR,
}: Props) {
  const hoje = new Date();
  const primeiro = new Date(ano, mes, 1).getDay();
  const total = new Date(ano, mes + 1, 0).getDate();
  const celulas: (number | null)[] = [
    ...Array(primeiro).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  const isDiaSelecionado = (dia: number) =>
    diaSelecionado.getDate() === dia &&
    diaSelecionado.getMonth() === mes &&
    diaSelecionado.getFullYear() === ano;

  const isHoje = (dia: number) =>
    hoje.getDate() === dia && hoje.getMonth() === mes && hoje.getFullYear() === ano;

  return (
    <View style={styles.card}>
      {/* Barra do mês: setas, nome do mês e "Hoje" (como na web). */}
      <View style={styles.navRow}>
        <Pressable onPress={aoMesAnterior} style={styles.navBtn} accessibilityLabel="Mês anterior">
          <ChevronLeft size={IconSize.md} color={Colors.light.text} />
        </Pressable>

        <Text style={styles.mesAno}>{MESES[mes]} {ano}</Text>

        <Pressable onPress={aoProximoMes} style={styles.navBtn} accessibilityLabel="Próximo mês">
          <ChevronRight size={IconSize.md} color={Colors.light.text} />
        </Pressable>

        <Pressable onPress={aoHoje} style={styles.hojeBtn}>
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
          const pontos = coresDoDia(dia);

          return (
            <View key={dia} style={styles.celulaEspaco}>
              <Pressable
                style={styles.celula}
                onPress={() => aoEscolherDia(dia)}
                accessibilityLabel={`Ver o dia ${dia} de ${MESES[mes].toLowerCase()}`}
              >
                {/* Número num círculo: hoje com contorno na cor do perfil; dia escolhido
                    com o degradê do perfil. */}
                {selecionado ? (
                  <LinearGradient
                    colors={cores.degrade}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.numeroCirculo}
                  >
                    <Text style={[styles.celulaText, styles.celulaTextSelecionado]}>{dia}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.numeroCirculo, ehHoje && styles.numeroHoje, ehHoje && { borderColor: cores.destaque }]}>
                    <Text style={[styles.celulaText, ehHoje && styles.celulaTextHoje, ehHoje && { color: cores.destaque }]}>{dia}</Text>
                  </View>
                )}

                <View style={styles.pontos}>
                  {pontos.map((cor) => (
                    <View key={cor} style={[styles.ponto, { backgroundColor: cor }]} />
                  ))}
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
});
