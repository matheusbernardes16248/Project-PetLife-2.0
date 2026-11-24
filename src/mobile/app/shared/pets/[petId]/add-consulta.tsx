import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  atualizarConsultaClinica,
  buscarConsultaClinica,
  criarConsultaClinica,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const TYPES = ["Rotina", "Retorno", "Emergência", "Acompanhamento"];

function Field({
  label,
  ...props
}: ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        style={[styles.input, props.multiline && styles.multiline]}
        placeholderTextColor="#9CA3AF"
      />
    </View>
  );
}

function numericValue(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default function AddConsultaScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { petId, petName: nameParam, consultaId } = useLocalSearchParams<{
    petId: string;
    petName?: string;
    consultaId?: string;
  }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const resolvedConsultaId = Array.isArray(consultaId) ? consultaId[0] : consultaId;
  const resolvedPetName = Array.isArray(nameParam) ? nameParam[0] : nameParam;
  const isVet = user?.role?.toLowerCase().includes("veterin") ?? false;
  const [petName, setPetName] = useState(resolvedPetName ?? "");
  const [tipo, setTipo] = useState("Rotina");
  const [clinica, setClinica] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [hora, setHora] = useState("");
  const [motivo, setMotivo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [conduta, setConduta] = useState("");
  const [peso, setPeso] = useState("");
  const [temperatura, setTemperatura] = useState("");
  const [retorno, setRetorno] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [valor, setValor] = useState("");
  const [loading, setLoading] = useState(Boolean(resolvedConsultaId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!resolvedPetId) return;
      try {
        const pet = await getPet(resolvedPetId);
        if (active) setPetName(pet?.nome ?? resolvedPetName ?? "Pet");
      } catch {
        if (active) setPetName(resolvedPetName ?? "Pet");
      }
      if (!resolvedConsultaId) return;
      setLoading(true);
      try {
        const consulta = await buscarConsultaClinica(resolvedConsultaId);
        if (!active) return;
        setTipo(consulta.tipo_atendimento ?? "Rotina");
        setClinica(consulta.clinica ?? "");
        setData((consulta.data ?? "").split("T")[0]);
        setHora(consulta.hora ?? "");
        setMotivo(consulta.motivo ?? "");
        setDescricao(consulta.descricao_clinica ?? "");
        setDiagnostico(consulta.diagnostico ?? "");
        setConduta(consulta.conduta ?? "");
        setPeso(consulta.peso_kg == null ? "" : String(consulta.peso_kg));
        setTemperatura(
          consulta.temperatura_c == null ? "" : String(consulta.temperatura_c),
        );
        setRetorno((consulta.retorno_previsto ?? "").split("T")[0]);
        setObservacoes(consulta.observacoes ?? "");
        setValor(consulta.valor == null ? "" : String(consulta.valor));
      } catch {
        if (active) setError("Não foi possível carregar a consulta.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [resolvedConsultaId, resolvedPetId, resolvedPetName]);

  const handleSave = async () => {
    if (!isVet || !user?.id) {
      setError("Somente o veterinário pode registrar o atendimento.");
      return;
    }
    if (!resolvedPetId || !tipo.trim() || !data.trim() || !motivo.trim()) {
      setError("Preencha o tipo, a data e o motivo da consulta.");
      return;
    }
    if (!isValidDate(data) || (retorno.trim() && !isValidDate(retorno))) {
      setError("Informe as datas validas no formato AAAA-MM-DD.");
      return;
    }
    if (hora.trim() && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
      setError("Informe o horário no formato HH:MM.");
      return;
    }
    if (
      [peso, temperatura, valor].some(
        (value) => value.trim() !== "" && numericValue(value) === null,
      )
    ) {
      setError("Confira os valores de peso, temperatura e valor da consulta.");
      return;
    }

    setSaving(true);
    setError(null);
    const fields = {
      clinica: clinica.trim() || null,
      data,
      hora: hora.trim() || null,
      tipo_atendimento: tipo.trim(),
      motivo: motivo.trim(),
      descricao_clinica: descricao.trim() || null,
      diagnostico: diagnostico.trim() || null,
      conduta: conduta.trim() || null,
      peso_kg: numericValue(peso),
      temperatura_c: numericValue(temperatura),
      retorno_previsto: retorno.trim() || null,
      observacoes: observacoes.trim() || null,
      valor: numericValue(valor),
    };

    try {
      if (resolvedConsultaId) {
        await atualizarConsultaClinica(resolvedConsultaId, {
          ...fields,
          solicitante_id: user.id,
          status: "REALIZADA",
        });
      } else {
        await criarConsultaClinica({
          pet_id: resolvedPetId,
          tutor_id: null,
          veterinario_id: user.id,
          autor_id: user.id,
          origem_registro: "VETERINARIO",
          status: "REALIZADA",
          ...fields,
        });
      }
      router.back();
    } catch (requestError) {
      console.error("Erro ao salvar consulta clínica:", requestError);
      setError("Não foi possível salvar a consulta. Verifique a conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeader}>
          <HomeHeader />
        </View>
        <PetHealthScreenHeader
          title={resolvedConsultaId ? "Iniciar atendimento" : "Nova consulta"}
          petName={petName}
          icon="🩺"
          onBack={() => router.back()}
        />
        {loading ? (
          <ActivityIndicator style={styles.loader} color={Colors.orangeMedium} />
        ) : !isVet ? (
          <Text style={styles.error}>Esta ação está disponível apenas para veterinários.</Text>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Dados da consulta</Text>
              <Text style={styles.label}>Tipo de atendimento</Text>
              <View style={styles.chips}>
                {TYPES.map((option) => (
                  <Button
                    key={option}
                    title={option}
                    size="sm"
                    variant={tipo === option ? "default" : "outline"}
                    fullWidth={false}
                    onPress={() => setTipo(option)}
                  />
                ))}
              </View>
              <Field label="Clínica" value={clinica} onChangeText={setClinica} placeholder="Nome da clínica" />
              <View style={styles.row}>
                <Field
                  label="Data (AAAA-MM-DD)"
                  value={data}
                  onChangeText={setData}
                  placeholder="2026-11-24"
                  autoCapitalize="none"
                />
                <Field
                  label="Horário"
                  value={hora}
                  onChangeText={setHora}
                  placeholder="14:30"
                />
              </View>
              <Field
                label="Motivo / queixa principal"
                value={motivo}
                onChangeText={setMotivo}
                placeholder="Descreva a queixa"
                multiline
              />
              <Field
                label="Descrição clínica"
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Observações do atendimento"
                multiline
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Avaliação e conduta</Text>
              <Field label="Diagnóstico" value={diagnostico} onChangeText={setDiagnostico} placeholder="Diagnóstico" multiline />
              <Field label="Conduta" value={conduta} onChangeText={setConduta} placeholder="Tratamento ou orientações" multiline />
              <View style={styles.row}>
                <Field
                  label="Peso (kg)"
                  value={peso}
                  onChangeText={setPeso}
                  placeholder="0,0"
                  keyboardType="decimal-pad"
                />
                <Field
                  label="Temperatura (°C)"
                  value={temperatura}
                  onChangeText={setTemperatura}
                  placeholder="38,5"
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.row}>
                <Field
                  label="Retorno (AAAA-MM-DD)"
                  value={retorno}
                  onChangeText={setRetorno}
                  placeholder="Opcional"
                />
                <Field
                  label="Valor (R$)"
                  value={valor}
                  onChangeText={setValor}
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                />
              </View>
              <Field
                label="Observações"
                value={observacoes}
                onChangeText={setObservacoes}
                placeholder="Informações adicionais"
                multiline
              />
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => router.back()}
                style={styles.actionButton}
              />
              <Button
                title={saving ? "Salvando..." : "Salvar consulta"}
                onPress={() => void handleSave()}
                disabled={saving}
                style={styles.actionButton}
              />
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFC" },
  homeHeader: { marginHorizontal: Spacing.lg },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: "#fff",
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    color: "#111827",
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    marginBottom: Spacing.md,
  },
  field: { flex: 1, marginBottom: Spacing.md },
  label: {
    color: "#374151",
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    marginBottom: Spacing.xs,
  },
  input: {
    minHeight: 46,
    color: "#111827",
    backgroundColor: "#F8FAFC",
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
  },
  multiline: { minHeight: 88, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.md },
  row: { flexDirection: "row", gap: Spacing.md },
  actions: { flexDirection: "row", gap: Spacing.md },
  actionButton: { flex: 1 },
  loader: { marginTop: Spacing.xxxl },
  error: {
    color: Colors.danger,
    textAlign: "center",
    padding: Spacing.lg,
    fontFamily: FontFamily.secondary,
  },
});
