import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  ScrollView,
  Platform,
  Modal,
  Keyboard,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ArrowLeft, Calendar, X } from "@/lib/lucide";
import DateTimePicker from "@react-native-community/datetimepicker";
import { HomeHeader } from "@/components/home-header";
import { Button } from "@/components/ui/button";
import {
  Colors,
  Spacing,
  Typography,
  Radius,
  FontFamily,
} from "@/constants/theme";
import { Card, CardContent } from "@/components/ui/card";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  createDiaryEntry,
  getDiaryEntryById,
  getDiaryApiErrorMessage,
  updateDiaryEntry,
} from "@/lib/petDiaryApi";
import { getPetById } from "@/lib/clinicalHistoryApi";

export default function AddDiaryScreen() {
  const { petId, entryId, mode } = useLocalSearchParams<{
    petId: string;
    entryId?: string;
    mode?: "create" | "edit";
  }>();
  const router = useRouter();

  const isEditMode = mode === "edit" && !!entryId;

  const initialDate = formatDateBrInput(new Date());

  const [date, setDate] = useState(initialDate);
  const [dateTouched, setDateTouched] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(new Date());
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [suspicion, setSuspicion] = useState("");
  const [saving, setSaving] = useState(false);
  const [petName, setPetName] = useState("Pet");

  useEffect(() => {
    async function loadPet() {
      if (!petId) return;
      try {
        const petData = await getPetById(String(petId));
        setPetName(petData?.nome ?? "Pet");
      } catch {
        setPetName("Pet");
      }
    }
    loadPet();
  }, [petId]);

  useEffect(() => {
    async function loadEntryForEdit() {
      if (!isEditMode || !entryId) return;
      try {
        const entry = await getDiaryEntryById(String(entryId));
        const parsedDate = new Date(entry.data_registro);
        setDate(formatDateBrInput(parsedDate));
        setDateTouched(true);
        setTags(Array.isArray(entry.tags) ? entry.tags : []);
        setDescription(entry.Registro ?? "");
        setSuspicion(entry.suspeita ?? "");
      } catch (error) {
        Alert.alert(
          "Erro",
          getDiaryApiErrorMessage(
            error,
            "Não foi possível carregar o registro para edição.",
          ),
        );
      }
    }
    loadEntryForEdit();
  }, [isEditMode, entryId]);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (tags.includes(trimmed)) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, trimmed]);
    setTagInput("");
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const openDatePicker = () => {
    Keyboard.dismiss();
    setTempDate(getDatePickerValue(date));
    setDateTouched(true);
    setShowDatePicker(true);
  };

  const handleDateChange = (
    event: { type: string },
    selectedDate?: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
      if (selectedDate && event.type !== "dismissed") {
        setDate(formatDateBrInput(selectedDate));
      }
      return;
    }

    if (selectedDate) {
      setTempDate(selectedDate);
    }
  };

  const confirmIosDate = () => {
    setDate(formatDateBrInput(tempDate));
    setShowDatePicker(false);
  };

  const handleSubmit = async () => {
    if (!petId) {
      Alert.alert("Erro", "Pet não identificado.");
      return;
    }

    if (!date || !description) {
      Alert.alert("Campos obrigatórios", "Preencha a data e a descrição.");
      return;
    }

    if (tags.length === 0) {
      Alert.alert("Campo obrigatório", "Adicione ao menos uma Tag.");
      return;
    }

    const dataRegistro = parseBrDateToIso(date);

    if (!dataRegistro) {
      Alert.alert("Data inválida", "Preencha a data no formato DD/MM/AAAA.");
      return;
    }

    const payload = {
      pet_id: String(petId),
      data_registro: dataRegistro,
      tags,
      Registro: description.trim(),
      suspeita: suspicion.trim() || undefined,
    };

    try {
      setSaving(true);

      if (isEditMode && entryId) {
        await updateDiaryEntry(String(entryId), payload);
        Alert.alert("Sucesso", "Registro atualizado com sucesso!", [
          { text: "OK", onPress: () => router.back() },
        ]);
        return;
      }

      await createDiaryEntry(payload);
      Alert.alert("Sucesso", "Registro salvo com sucesso!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert(
        "Erro",
        getDiaryApiErrorMessage(error, "Não foi possível salvar o registro."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={20} color={Colors.black} />
            </Pressable>

            <View style={styles.headerTextContent}>
              <Text style={styles.headerTitle} numberOfLines={2}>
                {isEditMode ? "Editar Registro" : "Novo Registro"}
              </Text>
              <Text style={styles.headerSubtitle}>{petName}</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Data */}
            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Data *</Text>
                <View style={styles.inputWithIcon}>
                  <TextInput
                    value={date}
                    onChangeText={(value) => {
                      setDateTouched(true);
                      setDate(formatDateMask(value));
                    }}
                    onFocus={() => setDateTouched(true)}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={Colors.textLight}
                    style={[
                      styles.inputWithIconField,
                      !dateTouched &&
                        date === initialDate &&
                        styles.prefilledPlaceholderText,
                    ]}
                    keyboardType="numeric"
                    maxLength={10}
                  />
                  <Pressable
                    onPress={openDatePicker}
                    style={styles.inputIconButton}
                  >
                    <Calendar size={18} color={Colors.textMuted} />
                  </Pressable>
                </View>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Tags *</Text>
                <View style={styles.tagInputRow}>
                  <TextInput
                    value={tagInput}
                    onChangeText={setTagInput}
                    onSubmitEditing={handleAddTag}
                    placeholder="Ex: vacina, consulta..."
                    placeholderTextColor={Colors.textLight}
                    style={styles.tagInput}
                    returnKeyType="done"
                    autoCapitalize="none"
                  />
                  <Pressable style={styles.addTagButton} onPress={handleAddTag}>
                    <Text style={styles.addTagButtonText}>Adicionar</Text>
                  </Pressable>
                </View>

                {tags.length > 0 && (
                  <View style={styles.tagsList}>
                    {tags.map((tag) => (
                      <View key={tag} style={styles.tagPill}>
                        <Text style={styles.tagPillText}>{tag}</Text>
                        <Pressable
                          onPress={() => handleRemoveTag(tag)}
                          style={styles.tagRemoveBtn}
                        >
                          <X size={12} color={Colors.blueMedium} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </CardContent>
            </Card>

            {/* Descrição */}
            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Descrição *</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Descreva o que aconteceu com o pet..."
                  placeholderTextColor={Colors.textLight}
                  style={[styles.input, styles.textarea]}
                  multiline
                  textAlignVertical="top"
                  autoCorrect
                  spellCheck
                />
              </CardContent>
            </Card>

            {/* Suspeita/Observação */}
            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>
                  Suspeita/Observação{" "}
                  <Text style={styles.optionalLabel}>(opcional)</Text>
                </Text>
                <TextInput
                  value={suspicion}
                  onChangeText={setSuspicion}
                  placeholder="Alguma suspeita ou observação relevante..."
                  placeholderTextColor={Colors.textLight}
                  style={[styles.input, styles.textarea]}
                  multiline
                  textAlignVertical="top"
                  autoCorrect
                  spellCheck
                />
              </CardContent>
            </Card>

            <View style={styles.actions}>
              <View style={styles.actionItem}>
                <Button
                  title="Cancelar"
                  onPress={() => router.back()}
                  variant="outline"
                  size="sm"
                />
              </View>

              <View style={styles.actionItem}>
                <Button
                  title={saving ? "Salvando..." : "Salvar"}
                  onPress={handleSubmit}
                  variant="default"
                  size="sm"
                  fullWidth={false}
                  style={{ backgroundColor: Colors.blueMedium }}
                  textStyle={{ color: Colors.white }}
                />
              </View>
            </View>
          </ScrollView>

          {showDatePicker && Platform.OS === "android" && (
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}

          {Platform.OS === "ios" && (
            <Modal
              visible={showDatePicker}
              transparent
              animationType="fade"
              onRequestClose={() => setShowDatePicker(false)}
            >
              <Pressable
                style={styles.modalOverlay}
                onPress={() => setShowDatePicker(false)}
              >
                <Pressable style={styles.modalContent} onPress={() => {}}>
                  <DateTimePicker
                    value={tempDate}
                    mode="date"
                    display="inline"
                    locale="pt-BR"
                    onChange={handleDateChange}
                    themeVariant="light"
                    textColor="#000000"
                  />
                  <Pressable
                    onPress={confirmIosDate}
                    style={styles.confirmDateButton}
                  >
                    <Text style={styles.confirmDateButtonText}>
                      Confirmar Data
                    </Text>
                  </Pressable>
                </Pressable>
              </Pressable>
            </Modal>
          )}
        </View>
      </SafeAreaView>
    </>
  );
}

function formatDateBrInput(date: Date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatDateMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

function parseBrDateToIso(dateBr: string) {
  const parts = String(dateBr).split("/");
  if (parts.length !== 3) return null;
  const [day, month, year] = parts;
  if (day.length !== 2 || month.length !== 2 || year.length !== 4) return null;
  const parsed = new Date(`${year}-${month}-${day}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function getDatePickerValue(dateValue: string) {
  const parts = String(dateValue).split("/");
  if (parts.length === 3) {
    const [day, month, year] = parts;
    const parsed = new Date(`${year}-${month}-${day}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    backgroundColor: Colors.white,
  },

  headerTextContent: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },

  headerTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xl + 2,
    lineHeight: Typography.xl + 10,
    color: Colors.black,
    flexShrink: 1,
  },

  headerSubtitle: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    lineHeight: Typography.sm + 6,
    color: Colors.textMuted,
    opacity: 0.88,
  },

  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },

  sectionContent: {
    paddingTop: Spacing.lg,
  },

  label: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.light.text,
    marginBottom: Spacing.md - 2,
  },

  optionalLabel: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },

  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    minHeight: 48,
  },

  inputWithIconField: {
    flex: 1,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
  },

  inputIconButton: {
    paddingHorizontal: Spacing.md,
    justifyContent: "center",
    alignItems: "center",
  },

  prefilledPlaceholderText: {
    color: Colors.textLight,
  },

  tagInputRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "center",
  },

  tagInput: {
    flex: 1,
    fontFamily: FontFamily.secondary,
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },

  addTagButton: {
    height: 48,
    paddingHorizontal: Spacing.md + 2,
    borderRadius: Radius.md,
    backgroundColor: Colors.blueMedium,
    justifyContent: "center",
    alignItems: "center",
  },

  addTagButtonText: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.white,
  },

  tagsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },

  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    gap: Spacing.xs,
  },

  tagPillText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.blueMedium,
  },

  tagRemoveBtn: {
    marginLeft: 2,
  },

  input: {
    fontFamily: FontFamily.secondary,
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },

  textarea: {
    minHeight: 120,
  },

  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },

  actionItem: {
    flex: 1,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 20,
    maxHeight: "75%",
  },

  confirmDateButton: {
    marginTop: 10,
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: Colors.blueMedium,
    borderRadius: Radius.md,
  },

  confirmDateButtonText: {
    color: Colors.white,
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
  },
});
