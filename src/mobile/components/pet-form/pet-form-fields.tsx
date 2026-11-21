import { isWebPlatform } from "@/lib/isWebPlatform";
import { formatIsoDateToBr } from "@/lib/tutorCompleteProfileApi";
import {
  ageLabelFromBirth,
  isoDateToLocalDate,
  localDateToIso,
} from "@/lib/petFormParse";
import DateTimePicker, {
  type DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export type PetFormFieldsValues = Readonly<{
  nome: string;
  especie: string;
  raca: string;
  dataNascimento: string;
  peso: string;
  microchip: string;
}>;

type PetFormFieldsProps = Readonly<{
  values: PetFormFieldsValues;
  onChange: (field: keyof PetFormFieldsValues, value: string) => void;
}>;

export function PetFormFields({ values, onChange }: PetFormFieldsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const birthDate = isoDateToLocalDate(values.dataNascimento) ?? new Date();
  const birthLabel = values.dataNascimento
    ? formatIsoDateToBr(values.dataNascimento)
    : "";
  const ageHint = ageLabelFromBirth(values.dataNascimento);

  const applyDate = (_event: DateTimePickerChangeEvent, date: Date) => {
    onChange("dataNascimento", localDateToIso(date));
  };

  const closePicker = () => setShowPicker(false);

  return (
    <>
      <Text style={styles.fieldLabel}>Nome do Pet</Text>
      <TextInput
        style={styles.inputFull}
        placeholder="Ex: Luna"
        placeholderTextColor="#9ca3af"
        value={values.nome}
        onChangeText={(v) => onChange("nome", v)}
        accessibilityLabel="Nome do Pet"
      />

      <View style={styles.row}>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Espécie</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: Cão"
            placeholderTextColor="#9ca3af"
            value={values.especie}
            onChangeText={(v) => onChange("especie", v)}
            accessibilityLabel="Espécie"
          />
        </View>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Raça</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: Golden"
            placeholderTextColor="#9ca3af"
            value={values.raca}
            onChangeText={(v) => onChange("raca", v)}
            accessibilityLabel="Raça"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Data de nascimento</Text>
          {isWebPlatform() ? (
            <TextInput
              style={styles.inputHalf}
              placeholder="yyyy-mm-dd"
              placeholderTextColor="#9ca3af"
              value={values.dataNascimento}
              onChangeText={(v) => onChange("dataNascimento", v)}
              accessibilityLabel="Data de nascimento"
            />
          ) : (
            <Pressable
              style={styles.inputHalf}
              onPress={() => setShowPicker(true)}
              accessibilityRole="button"
              accessibilityLabel="Data de nascimento"
            >
              <Text
                style={birthLabel ? styles.dateValue : styles.datePlaceholder}
              >
                {birthLabel || "dd/mm/aaaa"}
              </Text>
            </Pressable>
          )}
          {ageHint ? <Text style={styles.ageHint}>{ageHint}</Text> : null}
        </View>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Peso</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: 28kg"
            placeholderTextColor="#9ca3af"
            value={values.peso}
            onChangeText={(v) => onChange("peso", v)}
            accessibilityLabel="Peso"
          />
        </View>
      </View>

      {showPicker && Platform.OS === "android" ? (
        <DateTimePicker
          value={birthDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onValueChange={(event, date) => {
            applyDate(event, date);
            closePicker();
          }}
          onDismiss={closePicker}
        />
      ) : null}

      <Modal
        visible={showPicker && Platform.OS === "ios"}
        transparent
        animationType="slide"
        onRequestClose={closePicker}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={closePicker}
            accessibilityRole="button"
            accessibilityLabel="Fechar calendário"
          />
          <View style={styles.modalSheet}>
            <DateTimePicker
              value={birthDate}
              mode="date"
              display="inline"
              locale="pt-BR"
              themeVariant="light"
              maximumDate={new Date()}
              onValueChange={applyDate}
            />
            <Pressable
              style={styles.pickerDone}
              onPress={closePicker}
              accessibilityRole="button"
              accessibilityLabel="Confirmar data"
            >
              <Text style={styles.pickerDoneText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Text style={styles.fieldLabel}>Número do Microchip (opcional)</Text>
      <TextInput
        style={styles.inputFull}
        placeholder="Ex: 982000123456789"
        placeholderTextColor="#9ca3af"
        value={values.microchip}
        onChangeText={(v) => onChange("microchip", v)}
        keyboardType="numeric"
        accessibilityLabel="Número do Microchip (opcional)"
      />
    </>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  inputFull: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 4,
  },
  halfCol: {
    flex: 1,
  },
  inputHalf: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111",
    marginBottom: 16,
    justifyContent: "center",
  },
  dateValue: {
    fontSize: 15,
    color: "#111",
  },
  datePlaceholder: {
    fontSize: 15,
    color: "#9ca3af",
  },
  ageHint: {
    marginTop: -12,
    marginBottom: 12,
    fontSize: 12,
    color: "#6b7280",
  },
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 12,
    paddingBottom: 24,
    alignItems: "center",
  },
  pickerDone: {
    alignSelf: "stretch",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 12,
    backgroundColor: "#e5e7eb",
    borderRadius: 12,
  },
  pickerDoneText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
});
