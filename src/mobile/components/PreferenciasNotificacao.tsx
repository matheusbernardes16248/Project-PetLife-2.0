// Janela "Preferências" da tela de Notificações (igual à da web):
// liga/desliga os avisos no app e a cópia por e-mail.

import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import {
  buscarPreferencias,
  salvarPreferencias,
  type PreferenciasNotificacao,
} from "@/lib/notificacoesApi";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

type Campo = "pushAtivo" | "emailAtivo";

const OPCOES: { campo: Campo; titulo: string; descricao: string }[] = [
  {
    campo: "pushAtivo",
    titulo: "Avisos no app",
    descricao: "Mostra os novos avisos na tela de Notificações e faz o celular vibrar.",
  },
  {
    campo: "emailAtivo",
    titulo: "E-mail",
    descricao: "Envia uma cópia de cada aviso para o seu e-mail.",
  },
];

type Props = {
  visivel: boolean;
  aoFechar: () => void;
  /** Laranja no tutor, azul no vet. */
  corDestaque?: string;
};

export default function PreferenciasNotificacao({
  visivel,
  aoFechar,
  corDestaque = Colors.orangeMedium,
}: Props) {
  const [preferencias, setPreferencias] = useState<PreferenciasNotificacao | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);

  // Busca as preferências sempre que a janela abre.
  useEffect(() => {
    if (!visivel) return;
    let ativo = true;
    Promise.resolve()
      .then(() => {
        setCarregando(true);
        setErro(null);
        setSalvo(false);
        return buscarPreferencias();
      })
      .then((dados) => {
        if (ativo) setPreferencias(dados);
      })
      .catch(() => {
        if (ativo) setErro("Não foi possível carregar suas preferências.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [visivel]);

  // Cada chave salva na hora; se o servidor falhar, volta como estava.
  const alternar = async (campo: Campo) => {
    if (!preferencias || salvando) return;
    const anterior = preferencias;
    const nova = { ...preferencias, [campo]: !preferencias[campo] };
    setPreferencias(nova);
    setSalvando(true);
    setErro(null);
    setSalvo(false);
    try {
      const salva = await salvarPreferencias(nova);
      setPreferencias({ ...nova, ...salva });
      setSalvo(true);
    } catch {
      setPreferencias(anterior);
      setErro("Não foi possível salvar. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  };

  const tudoDesligado = preferencias && !preferencias.emailAtivo && !preferencias.pushAtivo;

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoFechar}>
      <Pressable style={styles.fundo} onPress={aoFechar}>
        <Pressable style={styles.caixa} onPress={() => {}}>
          <Text style={styles.titulo}>Preferências</Text>
          <Text style={styles.intro}>Escolha como você quer receber os avisos.</Text>

          {carregando && (
            <ActivityIndicator color={corDestaque} style={{ marginVertical: Spacing.lg }} />
          )}

          {!carregando &&
            preferencias &&
            OPCOES.map(({ campo, titulo, descricao }) => (
              <View key={campo} style={styles.opcao}>
                <View style={styles.opcaoTexto}>
                  <Text style={styles.opcaoTitulo}>{titulo}</Text>
                  <Text style={styles.opcaoDescricao}>{descricao}</Text>
                </View>
                <Switch
                  value={preferencias[campo]}
                  onValueChange={() => alternar(campo)}
                  disabled={salvando}
                  trackColor={{ false: Colors.borderStrong, true: corDestaque }}
                  thumbColor={Colors.white}
                  accessibilityLabel={titulo}
                />
              </View>
            ))}

          {tudoDesligado && (
            <Text style={styles.aviso}>
              Com as duas opções desligadas, você não recebe nenhum aviso.
            </Text>
          )}
          {erro && <Text style={styles.erro}>{erro}</Text>}
          {salvo && !erro && <Text style={styles.salvo}>Preferências salvas.</Text>}

          <Pressable style={[styles.botaoFechar, { backgroundColor: corDestaque }]} onPress={aoFechar}>
            <Text style={styles.botaoFecharTexto}>Fechar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  caixa: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  titulo: {
    fontSize: Typography.lg,
    fontFamily: FontFamily.primary,
    fontWeight: "bold",
    color: Colors.black,
    marginBottom: Spacing.xs,
  },
  intro: {
    fontSize: Typography.sm,
    fontFamily: FontFamily.body,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },
  opcao: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  opcaoTexto: { flex: 1, marginRight: Spacing.md },
  opcaoTitulo: {
    fontSize: Typography.sm,
    fontFamily: FontFamily.primary,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  opcaoDescricao: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.textMuted,
    marginTop: Spacing.xxs,
  },
  aviso: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.warning,
    marginTop: Spacing.sm,
  },
  erro: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.danger,
    marginTop: Spacing.sm,
  },
  salvo: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.success,
    marginTop: Spacing.sm,
  },
  botaoFechar: {
    alignSelf: "flex-end",
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
  },
  botaoFecharTexto: {
    color: Colors.white,
    fontFamily: FontFamily.secondary,
    fontWeight: "600",
  },
});
