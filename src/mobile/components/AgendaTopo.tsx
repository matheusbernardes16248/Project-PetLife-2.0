// Topo da Agenda do app (arquivo da Lara), no mesmo formato da Agenda da web:
// ícone + título "Agenda" + subtítulo, a troca de visão (Lista / Mês, como o
// Mês/Semana/Dia da web) e a legenda de cores por tipo.
// Usa só as cores, fontes e tamanhos de constants/theme.

import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Calendar } from "@/lib/lucide";
import {
  Colors,
  FontFamily,
  IconSize,
  Radius,
  Spacing,
  Typography,
} from "@/constants/theme";
import { useNavegacaoAgenda } from "@/hooks/useNavegacaoAgenda";
import { PERFIL_TUTOR, type CoresDoPerfil } from "@/constants/coresDoPerfil";
import { corDoTipo, LEGENDA_AGENDA } from "@/lib/agendaSaudeApi";

export type Visao = "lista" | "mes";

type ItemLegenda = { nome: string; cor: string; apagado?: boolean };

type Props = {
  /** Visão que está aberta: a lista (Rotina) ou o calendário do mês. */
  visao: Visao;
  /** Texto embaixo do título (o padrão é o do tutor). */
  subtitulo?: string;
  /** Legenda de cores (o padrão é a do tutor: tipos + Cancelado). */
  legenda?: ItemLegenda[];
  /** Troca a visão na mesma tela (agenda do vet). Sem isso, abre a outra tela (tutor). */
  aoTrocarVisao?: (visao: Visao) => void;
  /** Cores do perfil: laranja do tutor (padrão) ou azul do vet. */
  cores?: CoresDoPerfil;
};

// Legenda padrão (tutor): os 5 tipos da web. O cancelado não precisa de legenda:
// o card já aparece apagado, riscado e com o selo "Cancelada".
const LEGENDA_TUTOR: ItemLegenda[] = LEGENDA_AGENDA.map((l) => ({
  nome: l.nome,
  cor: corDoTipo(l.tipo).cor,
}));

const VISOES: { valor: Visao; rotulo: string }[] = [
  { valor: "lista", rotulo: "Lista" },
  { valor: "mes", rotulo: "Mês" },
];

export default function AgendaTopo({
  visao,
  subtitulo = "Acompanhe os agendamentos, as consultas e as vacinas dos seus pets.",
  legenda = LEGENDA_TUTOR,
  aoTrocarVisao,
  cores = PERFIL_TUTOR,
}: Props) {
  const navegar = useNavegacaoAgenda();

  const trocarVisao = (nova: Visao) => {
    if (nova === visao) return;
    if (aoTrocarVisao) aoTrocarVisao(nova);
    else if (nova === "mes") navegar.abrirCalendarioMensal();
    else navegar.abrirRotina();
  };

  return (
    <View style={styles.container}>
      <View style={styles.tituloLinha}>
        <View style={styles.iconeCirculo}>
          <Calendar size={IconSize.lg} color={Colors.light.text} />
        </View>
        <View style={styles.tituloTextos}>
          <Text style={styles.titulo}>Agenda</Text>
          <Text style={styles.subtitulo}>{subtitulo}</Text>
        </View>
      </View>

      <View style={styles.troca} accessibilityRole="tablist">
        {VISOES.map(({ valor, rotulo }) => {
          const ativa = valor === visao;
          return (
            <Pressable
              key={valor}
              style={styles.trocaBotao}
              onPress={() => trocarVisao(valor)}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
            >
              {ativa ? (
                <LinearGradient
                  // Degradê do perfil (oficial no tutor, azul no vet).
                  colors={cores.degrade}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.trocaAtiva}
                >
                  <Text style={[styles.trocaTexto, styles.trocaTextoAtivo]}>{rotulo}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.trocaInativa}>
                  <Text style={styles.trocaTexto}>{rotulo}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Legenda numa linha só (arrasta para o lado se não couber). */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.legenda}
        accessibilityLabel="Legenda"
      >
        {legenda.map((l) => (
          <View key={l.nome} style={styles.legendaItem}>
            <View
              style={[styles.legendaCor, l.apagado && styles.legendaCancelado, { backgroundColor: l.cor }]}
            />
            <Text style={styles.legendaTexto}>{l.nome}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  tituloLinha: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  // Ícone do calendário ao lado do título, sem fundo.
  iconeCirculo: {
    alignItems: "center",
    justifyContent: "center",
  },
  tituloTextos: {
    flex: 1,
  },
  titulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
    color: Colors.light.text,
  },
  subtitulo: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: Spacing.xxs,
  },
  troca: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: "#f1f4fa",
    borderRadius: Radius.pill,
    padding: Spacing.xs,
  },
  trocaBotao: {
    borderRadius: Radius.pill,
  },
  trocaAtiva: {
    borderRadius: Radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 18,
  },
  trocaInativa: {
    paddingVertical: 7,
    paddingHorizontal: 18,
  },
  trocaTexto: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  trocaTextoAtivo: {
    color: Colors.white,
  },
  legenda: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  legendaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  legendaCor: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendaCancelado: {
    opacity: 0.55,
  },
  legendaTexto: {
    fontFamily: FontFamily.body,
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
});
