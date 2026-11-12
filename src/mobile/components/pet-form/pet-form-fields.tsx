import { StyleSheet, Text, TextInput, View } from 'react-native';

export type PetFormFieldsValues = Readonly<{
  nome: string;
  especie: string;
  raca: string;
  idade: string;
  peso: string;
  microchip: string;
}>;

type PetFormFieldsProps = Readonly<{
  values: PetFormFieldsValues;
  onChange: (field: keyof PetFormFieldsValues, value: string) => void;
}>;

export function PetFormFields({ values, onChange }: PetFormFieldsProps) {
  return (
    <>
      <Text style={styles.fieldLabel}>Nome do Pet</Text>
      <TextInput
        style={styles.inputFull}
        placeholder="Ex: Luna"
        placeholderTextColor="#9ca3af"
        value={values.nome}
        onChangeText={(v) => onChange('nome', v)}
      />

      <View style={styles.row}>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Espécie</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: Cão"
            placeholderTextColor="#9ca3af"
            value={values.especie}
            onChangeText={(v) => onChange('especie', v)}
          />
        </View>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Raça</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: Golden"
            placeholderTextColor="#9ca3af"
            value={values.raca}
            onChangeText={(v) => onChange('raca', v)}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Idade</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: 3 anos"
            placeholderTextColor="#9ca3af"
            value={values.idade}
            onChangeText={(v) => onChange('idade', v)}
          />
        </View>
        <View style={styles.halfCol}>
          <Text style={styles.fieldLabel}>Peso</Text>
          <TextInput
            style={styles.inputHalf}
            placeholder="Ex: 28kg"
            placeholderTextColor="#9ca3af"
            value={values.peso}
            onChangeText={(v) => onChange('peso', v)}
          />
        </View>
      </View>

      <Text style={styles.fieldLabel}>Número do Microchip (opcional)</Text>
      <TextInput
        style={styles.inputFull}
        placeholder="Ex: 982000123456789"
        placeholderTextColor="#9ca3af"
        value={values.microchip}
        onChangeText={(v) => onChange('microchip', v)}
        keyboardType="numeric"
      />
    </>
  );
}

const styles = StyleSheet.create({
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputFull: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  halfCol: {
    flex: 1,
  },
  inputHalf: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111',
    marginBottom: 16,
  },
});
