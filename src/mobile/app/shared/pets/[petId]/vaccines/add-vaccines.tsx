import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  aplicarVacinaClinica,
  atualizarVacinaClinica,
  buscarVacinaClinica,
  criarVacinaClinica,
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

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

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

export default function AddVaccinesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { petId, vaccineId, petName: nameParam, mode } = useLocalSearchParams<{
    petId: string;
    vaccineId?: string;
    petName?: string;
    mode?: string;
  }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const resolvedVaccineId = Array.isArray(vaccineId) ? vaccineId[0] : vaccineId;
  const resolvedPetName = Array.isArray(nameParam) ? nameParam[0] : nameParam;
  const isVet = user?.role?.toLowerCase().includes("veterin") ?? false;
  const isApplying = mode === "apply";
  const isEditing = Boolean(resolvedVaccineId) && !isApplying;
  const [petName, setPetName] = useState(resolvedPetName ?? "");
  const [tipo, setTipo] = useState("");
  const [dataAplicacao, setDataAplicacao] = useState(new Date().toISOString().slice(0, 10));
  const [dataProximaDose, setDataProximaDose] = useState("");
  const [fabricante, setFabricante] = useState("");
  const [laboratorio, setLaboratorio] = useState("");
  const [lote, setLote] = useState("");
  const [dose, setDose] = useState("");
  const [via, setVia] = useState("");
  const [local, setLocal] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [loading, setLoading] = useState(Boolean(resolvedVaccineId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (resolvedPetId) {
        try {
          const pet = await getPet(resolvedPetId);
          if (active) setPetName(pet?.nome ?? resolvedPetName ?? "Pet");
        } catch {
          if (active) setPetName(resolvedPetName ?? "Pet");
        }
      }
      if (!resolvedVaccineId) return;
      setLoading(true);
      try {
        const vaccine = await buscarVacinaClinica(resolvedVaccineId);
        if (!active) return;
        setTipo(vaccine.tipo ?? "");
        setDataAplicacao(
          (isApplying ? vaccine.data_agendada : vaccine.data_aplicacao)?.split("T")[0] ??
            new Date().toISOString().slice(0, 10),
        );
        setDataProximaDose(vaccine.data_proxima_dose?.split("T")[0] ?? "");
        setFabricante(vaccine.fabricante ?? "");
        setLaboratorio(vaccine.laboratorio ?? "");
        setLote(vaccine.lote ?? "");
        setDose(vaccine.dose ?? "");
        setVia(vaccine.via_administracao ?? "");
        setLocal(vaccine.local_aplicacao ?? "");
        setObservacoes(vaccine.observacoes ?? "");
      } catch {
        if (active) setError("Não foi possível carregar os dados da vacina.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [isApplying, resolvedPetId, resolvedPetName, resolvedVaccineId]);

  const save = async () => {
    if (!user?.id || !resolvedPetId || !tipo.trim() || !dataAplicacao.trim()) {
      setError("Preencha o nome da vacina e a data.");
      return;
    }
    if (
      !isValidDate(dataAplicacao) ||
      (dataProximaDose.trim() && !isValidDate(dataProximaDose))
    ) {
      setError("Informe as datas validas no formato AAAA-MM-DD.");
      return;
    }
    if (!isVet && !isEditing && dataAplicacao >= new Date().toISOString().slice(0, 10)) {
      setError("O tutor só pode registrar vacinas já aplicadas, com data anterior a hoje.");
      return;
    }

    setSaving(true);
    setError(null);
    const clinicalFields = {
      tipo: tipo.trim(),
      data_aplicacao: dataAplicacao,
      data_proxima_dose: dataProximaDose.trim() || null,
      fabricante: fabricante.trim() || null,
      lote: lote.trim() || null,
      observacoes: observacoes.trim() || null,
    };

    try {
      if (isApplying && resolvedVaccineId) {
        if (!isVet) {
          setError("Somente o veterinário pode registrar a aplicação.");
          return;
        }
        await aplicarVacinaClinica(resolvedVaccineId, {
          veterinario_id: user.id,
          data_aplicacao: dataAplicacao,
          lote: lote.trim() || null,
          fabricante: fabricante.trim() || null,
          laboratorio: laboratorio.trim() || null,
          dose: dose.trim() || null,
          via_administracao: via.trim() || null,
          local_aplicacao: local.trim() || null,
          data_proxima_dose: dataProximaDose.trim() || null,
          observacoes: observacoes.trim() || null,
        });
      } else if (isEditing && resolvedVaccineId) {
        await atualizarVacinaClinica(resolvedVaccineId, {
          ...clinicalFields,
          laboratorio: isVet ? laboratorio.trim() || null : undefined,
          dose: isVet ? dose.trim() || null : undefined,
          via_administracao: isVet ? via.trim() || null : undefined,
          local_aplicacao: isVet ? local.trim() || null : undefined,
        });
      } else {
        await criarVacinaClinica({
          pet_id: resolvedPetId,
          veterinario_id: isVet ? user.id : null,
          origem_registro: isVet ? "VETERINARIO" : "TUTOR",
          status: "APLICADA",
          alerta_reforco: Boolean(dataProximaDose),
          ...clinicalFields,
          laboratorio: isVet ? laboratorio.trim() || null : null,
          dose: isVet ? dose.trim() || null : null,
          via_administracao: isVet ? via.trim() || null : null,
          local_aplicacao: isVet ? local.trim() || null : null,
        });
      }
      router.back();
    } catch (requestError) {
      console.error("Erro ao salvar vacina:", requestError);
      setError("Não foi possível salvar a vacina. Verifique a conexão e tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const title = isApplying
    ? "Registrar aplicação"
    : isEditing
      ? "Editar vacina"
      : "Nova vacina";

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeader}>
          <HomeHeader />
        </View>
        <PetHealthScreenHeader
          title={title}
          petName={petName}
          icon="💉"
          onBack={() => router.back()}
        />
        {loading ? (
          <ActivityIndicator style={styles.loader} color={Colors.orangeMedium} />
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Dados da vacina</Text>
              <Field
                label="Nome da vacina"
                value={tipo}
                onChangeText={setTipo}
                placeholder="Ex.: V10 ou Antirrábica"
              />
              <View style={styles.row}>
                <Field
                  label="Data de aplicação (AAAA-MM-DD)"
                  value={dataAplicacao}
                  onChangeText={setDataAplicacao}
                  placeholder="2026-11-24"
                />
                <Field
                  label="Próxima dose (opcional)"
                  value={dataProximaDose}
                  onChangeText={setDataProximaDose}
                  placeholder="AAAA-MM-DD"
                />
              </View>
              <View style={styles.row}>
                <Field
                  label="Fabricante"
                  value={fabricante}
                  onChangeText={setFabricante}
                  placeholder="Fabricante"
                />
                <Field
                  label="Lote"
                  value={lote}
                  onChangeText={setLote}
                  placeholder="Número do lote"
                />
              </View>
              {isVet ? (
                <>
                  <View style={styles.row}>
                    <Field label="Laboratório" value={laboratorio} onChangeText={setLaboratorio} placeholder="Laboratório" />
                    <Field label="Dose" value={dose} onChangeText={setDose} placeholder="Ex.: 1 ml" />
                  </View>
                  <View style={styles.row}>
                    <Field label="Via de administração" value={via} onChangeText={setVia} placeholder="Ex.: subcutânea" />
                    <Field label="Local de aplicação" value={local} onChangeText={setLocal} placeholder="Ex.: membro posterior" />
                  </View>
                </>
              ) : null}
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
                title={saving ? "Salvando..." : "Salvar vacina"}
                onPress={() => void save()}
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
