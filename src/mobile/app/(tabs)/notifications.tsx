import React, { useContext } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { HomeHeader } from "@/components/home-header";
import { ArrowLeftButton } from "@/components/icons";
import { Colors, FontFamily, Spacing, Typography } from "@/constants/theme";
import useApi from "@/hooks/useApi";
import NotificationItem from "@/components/notification-item";
import { UserContext } from "@/contexts/userContext";

const PAGINATION_LIMIT = 6;

type Notificacoes = {
  data: {
    id: string;
    titulo: string;
    descricao: string;
    timestamp: number;
    tipo: "pet" | "config" | "veterinario";
    lida: boolean;
    usuario_id: string;
  }[];
};

const NotificacoesScreen = () => {
  const router = useRouter();
  const { user } = useContext(UserContext);

  const handleBack = () => {
    router.replace(user?.perfil === "veterinario" ? "/vet" : "/tutor");
  };

  const mergePaginationData = (
    prevData: Notificacoes | null,
    newData: Notificacoes,
  ) => {
    if (Array.isArray(prevData?.data)) {
      return {
        ...prevData,
        data: [...prevData.data, ...newData.data],
      };
    }
    return null;
  };

  const { data, loading, error, fetchMore } = useApi<Notificacoes>(
    "notificacoes",
    PAGINATION_LIMIT,
    "&_sort=-timestamp",
    mergePaginationData,
  );

  const notificacoes = data?.data;
  const shouldRenderList =
    Array.isArray(notificacoes) && notificacoes.length >= 1;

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
          {notificacoes?.length === 0 && (
            <Text style={styles.empty}>Nenhuma notificação.</Text>
          )}
          {shouldRenderList && (
            <FlatList
              onEndReached={fetchMore}
              onEndReachedThreshold={0.1}
              initialNumToRender={PAGINATION_LIMIT}
              showsVerticalScrollIndicator={false}
              data={notificacoes}
              renderItem={({ item }) => (
                <NotificationItem
                  id={item.id}
                  lida={item.lida}
                  titulo={item.titulo}
                  descricao={item.descricao}
                  timestamp={item.timestamp}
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
