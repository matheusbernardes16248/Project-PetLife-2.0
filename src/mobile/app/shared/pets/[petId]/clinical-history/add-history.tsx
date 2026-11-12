import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ArrowLeft, FileText, Upload, Calendar } from "@/lib/lucide";
import { Clock } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { HomeHeader } from "@/components/home-header";
import { Button } from "@/components/ui/button";
import { Colors, Spacing, Typography, Radius } from "@/constants/theme";
import { Card, CardContent } from "@/components/ui/card";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontFamily } from "@/constants/theme";
import { UserContext } from "@/contexts/userContext";
import {
  createClinicalDocument,
  createClinicalHistory,
  getClinicalHistoryById,
  getDocumentsByEvent,
  getPetById,
  updateClinicalHistory,
  deleteClinicalDocument,
} from "@/lib/clinicalHistoryApi";

const EVENT_TYPES = [
  "Consulta",
  "Exame",
  "Retorno",
  "Internação",
  "Cirurgia",
] as const;

const EXAM_TYPES = [
  "Hemograma Completo",
  "Exame de Urina",
  "Exame de Fezes",
  "Ultrassonografia",
  "Raio-X",
  "Ecocardiograma",
  "Eletrocardiograma",
  "Bioquímica Sanguínea",
  "Teste de Alergia",
  "Outros",
];

const SURGERY_TYPES = [
  "Castração",
  "Esterilização",
  "Remoção de Tumor",
  "Cirurgia Ortopédica",
  "Cirurgia Dentária",
  "Cesariana",
  "Cirurgia de Hérnia",
  "Remoção de Corpo Estranho",
  "Outros",
];

type EventType = (typeof EVENT_TYPES)[number];

type PickedDocument = {
  name: string;
  uri: string;
  mimeType?: string;
};

export default function AddHistoryScreen() {
  const { petId, eventId, mode } = useLocalSearchParams<{
    petId: string;
    eventId?: string;
    mode?: "create" | "edit";
  }>();

  const router = useRouter();
  const { user } = useContext(UserContext);

  const isEditMode = mode === "edit" && !!eventId;

  const initialDate = formatDateBrInput(new Date());
  const initialTime = formatTimeInput(new Date());

  const [eventType, setEventType] = useState<EventType | "">("");
  const [isEventTypeOpen, setIsEventTypeOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState("");
  const [selectedSurgery, setSelectedSurgery] = useState("");
  const [reason, setReason] = useState("");
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [dateTouched, setDateTouched] = useState(false);
  const [timeTouched, setTimeTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [existingDocuments, setExistingDocuments] = useState<any[]>([]);
  const [newDocuments, setNewDocuments] = useState<PickedDocument[]>([]);
  const [removedDocumentIds, setRemovedDocumentIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [petName, setPetName] = useState("Pet");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    async function loadPet() {
      if (!petId) return;

      try {
        const petData = await getPetById(String(petId));
        setPetName(petData?.nome ?? "Pet");
      } catch (error) {
        console.error("Erro ao carregar pet:", error);
        setPetName("Pet");
      }
    }

    loadPet();
  }, [petId]);

  useEffect(() => {
    async function loadEventForEdit() {
      if (!isEditMode || !eventId) return;

      try {
        const eventData = await getClinicalHistoryById(String(eventId));
        const eventDocs = await getDocumentsByEvent(String(eventId));

        setExistingDocuments(Array.isArray(eventDocs) ? eventDocs : []);

        const tipoFormatado = formatType(eventData.tipo);
        const motivo = extractField(eventData.descricao, "Motivo") || "";
        const detalhe = extractField(eventData.descricao, "Detalhe") || "";
        const descricaoSemCabecalho = removeStructuredFields(
          eventData.descricao,
        );

        setEventType(
          tipoFormatado === "Consulta" ||
            tipoFormatado === "Exame" ||
            tipoFormatado === "Retorno" ||
            tipoFormatado === "Internação" ||
            tipoFormatado === "Cirurgia"
            ? tipoFormatado
            : "Consulta",
        );

        if (tipoFormatado === "Exame") {
          setSelectedExam(detalhe);
        }

        if (tipoFormatado === "Cirurgia") {
          setSelectedSurgery(detalhe);
        }

        setReason(motivo);
        setDescription(descricaoSemCabecalho);

        const parsedDate = new Date(eventData.data_evento);
        setDate(formatDateBrInput(parsedDate));
        setTime(formatTimeInput(parsedDate));
        setDateTouched(true);
        setTimeTouched(true);
      } catch (error) {
        console.error("Erro ao carregar evento para edição:", error);
        Alert.alert(
          "Erro",
          "Não foi possível carregar o histórico para edição.",
        );
      }
    }

    loadEventForEdit();
  }, [isEditMode, eventId]);

  const handlePickDocuments = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const newDocs: PickedDocument[] = result.assets.map((asset) => ({
      name: asset.name,
      uri: asset.uri,
      mimeType: asset.mimeType,
    }));

    setNewDocuments((prev) => [...prev, ...newDocs]);
  };

  const removeNewDocument = (index: number) => {
    setNewDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingDocument = (documentId: string) => {
    setExistingDocuments((prev) =>
      prev.filter((doc) => String(doc.id) !== String(documentId)),
    );

    setRemovedDocumentIds((prev) => [...prev, String(documentId)]);
  };

  const normalizeEventTypeMap: Record<
    EventType,
    "consulta" | "exame" | "retorno" | "internacao" | "cirurgia"
  > = {
    Consulta: "consulta",
    Exame: "exame",
    Retorno: "retorno",
    Internação: "internacao",
    Cirurgia: "cirurgia",
  };

  const normalizeEventType = (value: EventType) => {
    return normalizeEventTypeMap[value];
  };

  const buildDescricao = () => {
    const lines = [
      `Motivo: ${reason.trim()}`,
      eventType === "Exame" && selectedExam
        ? `Detalhe: ${selectedExam.trim()}`
        : null,
      eventType === "Cirurgia" && selectedSurgery
        ? `Detalhe: ${selectedSurgery.trim()}`
        : null,
      "",
      description.trim(),
    ];

    return lines.filter(Boolean).join("\n");
  };

  const buildDateTimeIso = () => {
    return parseBrDateTimeToIso(date, time);
  };

  const resolveDocumentType = (mimeType?: string, fileName?: string) => {
    const mime = String(mimeType || "").toLowerCase();
    const name = String(fileName || "").toLowerCase();

    if (mime.includes("pdf") || name.endsWith(".pdf")) return "pdf";
    if (mime.startsWith("image/") || /\.(png|jpg|jpeg|webp)$/i.test(name))
      return "imagem";
    return "anexo";
  };

  const handleSubmit = async () => {
    if (!user?.id) {
      Alert.alert("Erro", "Usuário não autenticado.");
      return;
    }

    if (!petId) {
      Alert.alert("Erro", "Pet não identificado.");
      return;
    }

    if (!eventType || !reason || !date || !time || !description) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha todos os campos obrigatórios.",
      );
      return;
    }

    if (eventType === "Exame" && !selectedExam) {
      Alert.alert("Campo obrigatório", "Selecione o tipo de exame.");
      return;
    }

    if (eventType === "Cirurgia" && !selectedSurgery) {
      Alert.alert("Campo obrigatório", "Selecione o tipo de cirurgia.");
      return;
    }

    const dataEvento = buildDateTimeIso();

    if (!dataEvento) {
      Alert.alert(
        "Data inválida",
        "Preencha a data e hora no formato correto.",
      );
      return;
    }

    try {
      setSaving(true);

      if (isEditMode && eventId) {
        await updateClinicalHistory(String(eventId), {
          pet_id: String(petId),
          usuario_id: user.id,
          perfil_autor: user.perfil,
          veterinario_id:
            user.perfil === "veterinario" && user.id ? user.id : null,
          tipo: normalizeEventType(eventType),
          descricao: buildDescricao(),
          data_evento: dataEvento,
        });

        if (removedDocumentIds.length > 0) {
          await Promise.all(
            removedDocumentIds.map((documentId) =>
              deleteClinicalDocument(documentId),
            ),
          );
        }

        if (newDocuments.length > 0) {
          await Promise.all(
            newDocuments.map((doc) =>
              createClinicalDocument({
                pet_id: String(petId),
                evento_medico_id: String(eventId),
                usuario_id: user.id,
                titulo: doc.name,
                tipo_doc: resolveDocumentType(doc.mimeType, doc.name),
                arquivo_url: doc.uri,
                data_upload: new Date().toISOString(),
              }),
            ),
          );
        }

        Alert.alert("Sucesso", "Evento clínico atualizado com sucesso!", [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]);

        return;
      }

      const createdEvent = await createClinicalHistory({
        pet_id: String(petId),
        usuario_id: user.id,
        perfil_autor: user.perfil,
        veterinario_id:
          user.perfil === "veterinario" && user.id ? user.id : null,
        tipo: normalizeEventType(eventType),
        descricao: buildDescricao(),
        data_evento: dataEvento,
      });

      if (newDocuments.length > 0) {
        await Promise.all(
          newDocuments.map((doc) =>
            createClinicalDocument({
              pet_id: String(petId),
              evento_medico_id: createdEvent.id,
              usuario_id: user.id,
              titulo: doc.name,
              tipo_doc: resolveDocumentType(doc.mimeType, doc.name),
              arquivo_url: doc.uri,
              data_upload: new Date().toISOString(),
            }),
          ),
        );
      }

      Alert.alert("Sucesso", `${eventType} adicionado com sucesso!`, [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar o evento clínico.");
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
              <ArrowLeft size={20} color="black" />
            </Pressable>

            <View style={styles.headerTextContent}>
              <Text style={styles.headerTitle} numberOfLines={2}>
                {isEditMode ? "Editar Evento Clínico" : "Novo Evento Clínico"}
              </Text>

              <Text style={styles.headerSubtitle}>{petName}</Text>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Tipo de Evento</Text>
                <View style={styles.selectWrapper}>
                  <Pressable
                    style={styles.selectField}
                    onPress={() => setIsEventTypeOpen((prev) => !prev)}
                  >
                    <Text
                      style={[
                        styles.selectFieldText,
                        !eventType && styles.selectPlaceholderText,
                      ]}
                    >
                      {eventType || "Selecione o tipo de evento"}
                    </Text>
                    <Text style={styles.selectArrow}>
                      {isEventTypeOpen ? "▲" : "▼"}
                    </Text>
                  </Pressable>

                  {isEventTypeOpen && (
                    <View style={styles.dropdown}>
                      {EVENT_TYPES.map((item) => {
                        const selected = eventType === item;

                        return (
                          <Pressable
                            key={item}
                            onPress={() => {
                              setEventType(item);
                              setSelectedExam("");
                              setSelectedSurgery("");
                              setIsEventTypeOpen(false);
                            }}
                            style={[
                              styles.dropdownItem,
                              selected && styles.dropdownItemSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dropdownItemText,
                                selected && styles.dropdownItemTextSelected,
                              ]}
                            >
                              {item}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>
              </CardContent>
            </Card>

            {eventType === "Exame" && (
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Tipo de Exame</Text>

                  <View style={styles.optionList}>
                    {EXAM_TYPES.map((exam) => {
                      const selected = selectedExam === exam;

                      return (
                        <Pressable
                          key={exam}
                          onPress={() => setSelectedExam(exam)}
                          style={[
                            styles.optionButton,
                            selected && styles.optionButtonSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionButtonText,
                              selected && styles.optionButtonTextSelected,
                            ]}
                          >
                            {exam}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </CardContent>
              </Card>
            )}

            {eventType === "Cirurgia" && (
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Tipo de Cirurgia</Text>

                  <View style={styles.optionList}>
                    {SURGERY_TYPES.map((surgery) => {
                      const selected = selectedSurgery === surgery;

                      return (
                        <Pressable
                          key={surgery}
                          onPress={() => setSelectedSurgery(surgery)}
                          style={[
                            styles.optionButton,
                            selected && styles.optionButtonSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionButtonText,
                              selected && styles.optionButtonTextSelected,
                            ]}
                          >
                            {surgery}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Motivo</Text>
                <TextInput
                  value={reason}
                  onChangeText={setReason}
                  placeholder="Ex: Check-up anual, suspeita de alergia..."
                  placeholderTextColor={Colors.textLight}
                  style={styles.input}
                  autoCapitalize="sentences"
                  autoCorrect={true}
                  spellCheck={true}
                  keyboardType="default"
                />
              </CardContent>
            </Card>

            <View style={styles.row}>
              <Card style={styles.halfCard}>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Data</Text>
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
                      onPress={() => setShowDatePicker(true)}
                      style={styles.inputIconButton}
                    >
                      <Calendar size={18} color={Colors.textMuted} />
                    </Pressable>
                  </View>
                </CardContent>
              </Card>

              <Card style={styles.halfCard}>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Hora</Text>

                  <View style={styles.inputWithIcon}>
                    <TextInput
                      value={time}
                      onChangeText={(value) => {
                        setTimeTouched(true);
                        setTime(formatTimeMask(value));
                      }}
                      onFocus={() => setTimeTouched(true)}
                      placeholder="HH:mm"
                      placeholderTextColor={Colors.textLight}
                      style={[
                        styles.inputWithIconField,
                        !timeTouched &&
                          time === initialTime &&
                          styles.prefilledPlaceholderText,
                      ]}
                      keyboardType="numeric"
                      maxLength={5}
                    />
                    <Pressable
                      onPress={() => setShowTimePicker(true)}
                      style={styles.inputIconButton}
                    >
                      <Clock size={18} color={Colors.textMuted} />
                    </Pressable>
                  </View>
                </CardContent>
              </Card>
            </View>

            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Descrição Detalhada</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Descreva os detalhes do procedimento, diagnóstico, orientações recebidas..."
                  placeholderTextColor={Colors.textLight}
                  style={[styles.input, styles.textarea]}
                  multiline
                  textAlignVertical="top"
                  autoCorrect={true}
                  spellCheck={true}
                  keyboardType="default"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent style={styles.sectionContent}>
                <Text style={styles.label}>Documentos</Text>

                <Pressable
                  style={styles.uploadBox}
                  onPress={handlePickDocuments}
                >
                  <Upload size={36} color={Colors.textLight} />
                  <Text style={styles.uploadTitle}>
                    Clique para anexar documentos
                  </Text>
                  <Text style={styles.uploadSubtitle}>PDF, JPG ou PNG</Text>
                </Pressable>

                {existingDocuments.length > 0 && (
                  <View style={styles.documentsList}>
                    {existingDocuments.map((doc) => (
                      <View key={String(doc.id)} style={styles.documentItem}>
                        <View style={styles.documentInfo}>
                          <FileText size={16} color={Colors.black} />
                          <Text style={styles.documentName}>{doc.titulo}</Text>
                        </View>

                        <Pressable
                          onPress={() => removeExistingDocument(String(doc.id))}
                        >
                          <Text style={styles.removeText}>Remover</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}

                {newDocuments.length > 0 && (
                  <View style={styles.documentsList}>
                    {newDocuments.map((doc, index) => (
                      <View
                        key={`${doc.uri}-${index}`}
                        style={styles.documentItem}
                      >
                        <View style={styles.documentInfo}>
                          <FileText size={16} color={Colors.black} />
                          <Text style={styles.documentName}>{doc.name}</Text>
                        </View>

                        <Pressable onPress={() => removeNewDocument(index)}>
                          <Text style={styles.removeText}>Remover</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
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
          {showDatePicker && Platform.OS !== "web" && (
            <DateTimePicker
              value={getDatePickerValue(date)}
              mode="date"
              display="calendar"
              design="material"
              onChange={(event, selectedDate) =>
                handleDatePickerChange(
                  event,
                  selectedDate,
                  setDate,
                  setShowDatePicker,
                )
              }
            />
          )}

          {showTimePicker && Platform.OS !== "web" && (
            <DateTimePicker
              value={getTimePickerValue(time)}
              mode="time"
              display="spinner"
              is24Hour={true}
              onChange={(event, selectedTime) =>
                handleTimePickerChange(
                  event,
                  selectedTime,
                  setTime,
                  setShowTimePicker,
                  setTimeTouched,
                )
              }
            />
          )}
        </View>
      </SafeAreaView>
    </>
  );
}

function extractField(text: string, label: string) {
  if (!text) return null;

  const regex = new RegExp(`^${label}:\\s*(.+)$`, "mi");
  const match = text.match(regex);

  return match?.[1]?.trim() || null;
}

function removeStructuredFields(text: string) {
  return String(text || "")
    .replace(/^Motivo:\s*.*$/gim, "")
    .replace(/^Detalhe:\s*.*$/gim, "")
    .trim();
}

function formatType(tipo: string) {
  const value = String(tipo || "")
    .trim()
    .toLowerCase();

  if (value === "consulta") return "Consulta";
  if (value === "exame") return "Exame";
  if (value === "retorno") return "Retorno";
  if (value === "internacao" || value === "internação") return "Internação";
  if (value === "cirurgia") return "Cirurgia";

  return "Consulta";
}

function formatTimeInput(date: Date) {
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${hour}:${minute}`;
}

function formatDateBrInput(date: Date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function parseBrDateTimeToIso(dateBr: string, timeValue: string) {
  const dateParts = String(dateBr).split("/");
  const timeParts = String(timeValue).split(":");

  if (dateParts.length !== 3 || timeParts.length !== 2) {
    return null;
  }

  const [day, month, year] = dateParts;
  const [hour, minute] = timeParts;

  if (
    day.length !== 2 ||
    month.length !== 2 ||
    year.length !== 4 ||
    hour.length !== 2 ||
    minute.length !== 2
  ) {
    return null;
  }

  const parsed = new Date(`${year}-${month}-${day}T${hour}:${minute}:00`);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

function formatDateMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

function formatTimeMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) return digits;

  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
}

function handleDatePickerChange(
  event: any,
  selectedDate: Date | undefined,
  setDate: (value: string) => void,
  setShowDatePicker: (value: boolean) => void,
) {
  if (Platform.OS === "android") {
    setShowDatePicker(false);
  }

  if (!selectedDate) {
    return;
  }

  setDate(formatDateBrInput(selectedDate));
}

function getDatePickerValue(dateValue: string) {
  const parts = String(dateValue).split("/");

  if (parts.length === 3) {
    const [day, month, year] = parts;
    const parsed = new Date(`${year}-${month}-${day}T00:00:00`);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return new Date();
}

function handleTimePickerChange(
  event: any,
  selectedTime: Date | undefined,
  setTime: (value: string) => void,
  setShowTimePicker: (value: boolean) => void,
  setTimeTouched: (value: boolean) => void,
) {
  if (Platform.OS === "android") {
    setShowTimePicker(false);
  }

  if (!selectedTime) {
    return;
  }

  setTimeTouched(true);
  setTime(formatTimeInput(selectedTime));
}

function getTimePickerValue(timeValue: string) {
  const parts = String(timeValue).split(":");

  if (parts.length === 2) {
    const [hour, minute] = parts;

    const parsed = new Date();
    parsed.setHours(Number(hour));
    parsed.setMinutes(Number(minute));
    parsed.setSeconds(0);
    parsed.setMilliseconds(0);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return new Date();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },

  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },

  actionItem: {
    flex: 1,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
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

  selectWrapper: {
    position: "relative",
  },

  selectField: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  selectFieldText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },

  selectPlaceholderText: {
    fontFamily: FontFamily.secondary,
    color: Colors.textLight,
  },

  prefilledPlaceholderText: {
    color: Colors.textLight,
  },

  selectArrow: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },

  dropdown: {
    marginTop: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    overflow: "hidden",
  },

  dropdownItem: {
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  dropdownItemSelected: {
    backgroundColor: Colors.blueMedium,
  },

  dropdownItemText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },

  dropdownItemTextSelected: {
    fontFamily: FontFamily.secondary,
    color: Colors.white,
  },

  optionList: {
    gap: Spacing.sm,
  },

  optionButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
  },

  optionButtonSelected: {
    backgroundColor: Colors.blueMedium,
    borderColor: Colors.blueMedium,
  },

  optionButtonText: {
    fontFamily: FontFamily.secondary,
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },

  optionButtonTextSelected: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
  },

  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },

  halfCard: {
    flex: 1,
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

  textarea: {
    fontFamily: FontFamily.secondary,
    minHeight: 120,
  },

  uploadBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    backgroundColor: Colors.white,
  },

  uploadTitle: {
    fontFamily: FontFamily.primary,
    marginTop: Spacing.md - 2,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },

  uploadSubtitle: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.xs,
    fontSize: Typography.xs,
    color: Colors.textLight,
  },

  documentsList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },

  documentItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.light.background,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  documentInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
    marginRight: Spacing.md,
  },

  documentName: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    flexShrink: 1,
  },

  removeText: {
    fontFamily: FontFamily.primary,
    color: Colors.danger,
    fontSize: Typography.xs + 1,
  },

  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
});
