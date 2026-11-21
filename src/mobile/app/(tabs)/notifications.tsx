import React, { useCallback, useContext, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { HomeHeader } from "@/components/home-header";
import { ArrowLeftButton } from "@/components/icons";
import { ErrorRetry } from "@/components/state/error-retry";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import NotificationItem from "@/components/notification-item";
import PreferenciasNotificacao from "@/components/PreferenciasNotificacao";
import { useAuth } from "@/contexts/authContext";
import { homePathForRole, isVeterinario } from "@/lib/userRole";
import { coresDoPerfil } from "@/constants/coresDoPerfil";
import { useAbrirNotificacao } from "@/hooks/useAbrirNotificacao";
import { NotificationsContext } from "@/contexts/notificationsContext";
import { Check } from "@/lib/lucide";
import {
  apagarNotificacao,
  buscarNotificacoes,
  contarNaoLidas,
  destinoDaNotificacao,
  marcarComoLida,
  marcarTodasComoLidas,
  type Notificacao,
} from "@/lib/notificacoesApi";

const PAGINATION_LIMIT = 6;

type Filtro = "todas" | "naoLidas";

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "naoLidas", rotulo: "Não lidas" },
];

const NotificacoesScreen = () => {
  const router = useRouter();
  const { user } = useAuth();
  // Tutor em laranja, veterinário em azul (igual à web).
  const ehVeterinario = isVeterinario(user?.role);
  const cores = coresDoPerfil(ehVeterinario);
  const abrirNotificacao = useAbrirNotificacao();

  const handleBack = () => {
    router.replace(homePathForRole(user?.role));
  };

  const { setNotifications, refreshNotifications } = useContext(NotificationsContext);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [error, setError] = useState(false);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [marcandoTodas, setMarcandoTodas] = useState(false);
  const [preferenciasAbertas, setPreferenciasAbertas] = useState(false);

  // Busca a lista na API. O sininho é atualizado pelo refreshNotifications,
  // que também faz o celular vibrar se chegou notificação nova.
  const carregar = useCallback(async () => {
    try {
      const lista = await buscarNotificacoes();
      setNotificacoes(lista);
      setError(false);
      refreshNotifications();
    } catch {
      setError(true);
    }
  }, [refreshNotifications]);

  // Recarrega sempre que a tela abre.
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      carregar().finally(() => setLoading(false));
    }, [carregar]),
  );

  // Puxar a lista para baixo para atualizar.
  const aoPuxar = async () => {
    setAtualizando(true);
    await carregar();
    setAtualizando(false);
  };

  const tentarDeNovo = () => {
    setLoading(true);
    carregar().finally(() => setLoading(false));
  };

  // Muda a lista na tela e o número do sininho juntos.
  const trocarLista = (nova: Notificacao[]) => {
    setNotificacoes(nova);
    setNotifications(contarNaoLidas(nova));
  };

  const comLida = (lista: Notificacao[], ids: string[], lida: boolean) =>
    lista.map((n) => (ids.includes(n.id) ? { ...n, lida } : n));

  // Tocar numa notificação marca como lida (se ainda não estava)
  // e abre a tela responsável por ela (consulta, vacina, paciente...).
  const aoTocar = async (id: string) => {
    const notificacao = notificacoes.find((n) => n.id === id);
    if (!notificacao) return;
    setErroAcao(null);

    const destino = destinoDaNotificacao(notificacao, ehVeterinario);
    if (destino) abrirNotificacao(destino);

    if (notificacao.lida) return;
    trocarLista(comLida(notificacoes, [id], true));
    try {
      await marcarComoLida(id);
    } catch {
      trocarLista(comLida(notificacoes, [id], false));
      setErroAcao("Não foi possível marcar a notificação como lida.");
    }
  };

  const aoApagar = async (id: string) => {
    setErroAcao(null);
    try {
      await apagarNotificacao(id);
      trocarLista(notificacoes.filter((n) => n.id !== id));
    } catch {
      setErroAcao("Não foi possível apagar a notificação.");
    }
  };

  const idsNaoLidas = notificacoes.filter((n) => !n.lida).map((n) => n.id);
  const semNaoLidas = idsNaoLidas.length === 0;

  const aoMarcarTodas = async () => {
    if (semNaoLidas) return;
    setErroAcao(null);
    setMarcandoTodas(true);
    const marcadas = await marcarTodasComoLidas(idsNaoLidas);
    trocarLista(comLida(notificacoes, marcadas, true));
    if (marcadas.length < idsNaoLidas.length) {
      setErroAcao("Algumas notificações não puderam ser marcadas como lidas.");
    }
    setMarcandoTodas(false);
  };

  const visiveis = filtro === "naoLidas" ? notificacoes.filter((n) => !n.lida) : notificacoes;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ paddingHorizontal: Spacing.xl, paddingTop: Spacing.xs }}>
        <HomeHeader />
      </View>

      <View style={styles.scrollContent}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.headerRow}>
            <ArrowLeftButton
              onPress={handleBack}
              color={Colors.black}
            />
            <Text style={styles.title}>Notificações</Text>
            <Pressable
              style={styles.botaoPreferencias}
              onPress={() => setPreferenciasAbertas(true)}
              accessibilityRole="button"
            >
              <Text style={styles.botaoPreferenciasTexto}>Preferências</Text>
            </Pressable>
          </View>

          {/* Filtro Todas / Não lidas e "marcar todas" (igual à web) */}
          <View style={styles.acoesRow}>
            <View style={styles.filtros}>
              {FILTROS.map(({ valor, rotulo }) => (
                <Pressable
                  key={valor}
                  onPress={() => setFiltro(valor)}
                  style={[styles.chip, filtro === valor && { backgroundColor: cores.destaque }]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: filtro === valor }}
                >
                  <Text style={[styles.chipTexto, filtro === valor && styles.chipTextoAtivo]}>
                    {valor === "naoLidas" ? `${rotulo} (${idsNaoLidas.length})` : rotulo}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={aoMarcarTodas}
              disabled={loading || marcandoTodas || semNaoLidas}
              style={[
                styles.marcarTodas,
                (loading || marcandoTodas || semNaoLidas) && styles.desabilitado,
              ]}
              accessibilityRole="button"
            >
              <Check size={16} color={cores.destaque} />
              <Text style={[styles.marcarTodasTexto, { color: cores.destaque }]}>Marcar todas como lidas</Text>
            </Pressable>
          </View>

          {erroAcao && <Text style={styles.erroAcao}>{erroAcao}</Text>}

          {loading && (
            <ActivityIndicator
              size="large"
              color={cores.destaque}
              style={{ marginTop: 40 }}
            />
          )}
          {!loading && error && (
            <ErrorRetry
              message="Não foi possível carregar as notificações."
              onRetry={tentarDeNovo}
            />
          )}
          {!loading && !error && (
            <FlatList
              initialNumToRender={PAGINATION_LIMIT}
              showsVerticalScrollIndicator={false}
              data={visiveis}
              keyExtractor={(item) => item.id}
              refreshControl={
                <RefreshControl
                  refreshing={atualizando}
                  onRefresh={aoPuxar}
                  colors={[cores.destaque]}
                  tintColor={cores.destaque}
                />
              }
              ListHeaderComponent={
                visiveis.length > 0 ? (
                  <Text style={styles.dica}>
                    Toque para abrir. Segure para apagar.
                  </Text>
                ) : null
              }
              ListEmptyComponent={
                <Text style={styles.empty}>
                  {filtro === "naoLidas"
                    ? "Nenhuma notificação não lida."
                    : "Nenhuma notificação."}
                </Text>
              }
              renderItem={({ item }) => (
                <NotificationItem
                  id={item.id}
                  lida={item.lida}
                  titulo={item.titulo}
                  mensagem={item.mensagem}
                  dataHora={item.dataHora}
                  tipo={item.tipo}
                  aoTocar={aoTocar}
                  aoApagar={aoApagar}
                  corDestaque={cores.destaque}
                  fundoNaoLida={cores.fundoSuave}
                />
              )}
            />
          )}
        </View>
      </View>

      <PreferenciasNotificacao
        visivel={preferenciasAbertas}
        aoFechar={() => setPreferenciasAbertas(false)}
        corDestaque={cores.destaque}
      />
    </SafeAreaView>
  );
};

export default NotificacoesScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flex: 1, paddingBottom: Spacing.xxxl },
  container: { flex: 1, padding: Spacing.xl },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: Typography.xxl,
    fontFamily: FontFamily.primary,
    fontWeight: "bold",
    color: Colors.black,
    marginLeft: Spacing.sm,
  },
  botaoPreferencias: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  botaoPreferenciasTexto: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.secondary,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  acoesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filtros: { flexDirection: "row", gap: Spacing.sm },
  chip: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: "#F3F4F6",
  },
  chipTexto: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.secondary,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  chipTextoAtivo: { color: Colors.white },
  marcarTodas: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  marcarTodasTexto: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.secondary,
    fontWeight: "600",
  },
  desabilitado: { opacity: 0.4 },
  dica: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.textLight,
    marginBottom: Spacing.sm,
  },
  erroAcao: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.danger,
    marginBottom: Spacing.sm,
  },
  empty: {
    color: Colors.textLight,
    textAlign: "center",
    marginTop: 40,
    fontFamily: FontFamily.body,
  },
});
