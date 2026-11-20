import React, { useCallback, useContext, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "expo-router";
import { useNavegacaoAgenda } from "@/hooks/useNavegacaoAgenda";
import { HomeHeader } from "@/components/home-header";
import { ArrowLeftButton } from "@/components/icons";
import { Colors, FontFamily, Spacing, Typography } from "@/constants/theme";
import NotificationItem from "@/components/notification-item";
import { useUsuarioLogado } from "@/hooks/useUsuarioLogado";
import { NotificationsContext } from "@/contexts/notificationsContext";
import { buscarNotificacoes, type Notificacao } from "@/lib/notificacoesApi";

const PAGINATION_LIMIT = 6;

const NotificacoesScreen = () => {
  const navegar = useNavegacaoAgenda();
  // Usuário do login novo (useAuth), com o UserContext antigo como reserva.
  const { ehVeterinario } = useUsuarioLogado();

  const handleBack = () => {
    navegar.voltarParaInicio(ehVeterinario);
  };

  const { setNotifications } = useContext(NotificationsContext);
  const [notificacoes, setNotificacoes] = useState<Notificacao[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Recarrega sempre que a tela abre. A API devolve tudo de uma vez (sem paginação).
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      setLoading(true);
      setError(false);

      buscarNotificacoes()
        .then((lista) => {
          if (!ativo) return;
          setNotificacoes(lista);
          // Atualiza o número do sininho com as não lidas.
          setNotifications(lista.filter((n) => !n.lida).length);
        })
        .catch(() => {
          if (ativo) setError(true);
        })
        .finally(() => {
          if (ativo) setLoading(false);
        });

      return () => {
        ativo = false;
      };
    }, [setNotifications]),
  );

  const shouldRenderList =
    !loading && Array.isArray(notificacoes) && notificacoes.length >= 1;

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
          </View>
          {loading && (
            <ActivityIndicator
              size="large"
              color={Colors.orangeMedium}
              style={{ marginTop: 40 }}
            />
          )}
          {error && <Text style={styles.empty}>Oops! Algo deu errado.</Text>}
          {!loading && !error && notificacoes?.length === 0 && (
            <Text style={styles.empty}>Nenhuma notificação.</Text>
          )}
          {shouldRenderList && (
            <FlatList
              initialNumToRender={PAGINATION_LIMIT}
              showsVerticalScrollIndicator={false}
              data={notificacoes}
              renderItem={({ item }) => (
                <NotificationItem
                  id={item.id}
                  lida={item.lida}
                  titulo={item.titulo}
                  mensagem={item.mensagem}
                  dataHora={item.dataHora}
                  tipo={item.tipo}
                />
              )}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default NotificacoesScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.white },
  scrollContent: { flexGrow: 1, paddingBottom: Spacing.xxxl },
  container: { flex: 1, padding: Spacing.xl },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xxl,
    marginTop: Spacing.sm,
  },
  title: {
    fontSize: Typography.xxl,
    fontFamily: FontFamily.primary,
    fontWeight: "bold",
    color: Colors.black,
    marginLeft: Spacing.sm,
  },

  empty: {
    color: Colors.textLight,
    textAlign: "center",
    marginTop: 40,
    fontFamily: FontFamily.body,
  },
});
