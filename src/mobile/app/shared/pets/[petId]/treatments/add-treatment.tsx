import React, { useState, useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Pressable,
  Alert,
  TextInput,
  Platform,
  Modal,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors, Spacing, Radius, Typography, Shadows, IconSize } from '@/constants/theme';
import { FormInput } from '@/components/form-input';
import { Button } from '@/components/ui/button';
import { useAuth } from "@/contexts/authContext";
import {
  createTreatment,
  getTreatmentApiErrorMessage,
  updateTreatment,
} from '@/lib/treatmentsApi';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HomeHeader } from '@/components/home-header';

const DOSAGE_UNITS = ['mg', 'g', 'ml', 'l', 'cp', 'gotas', 'amp', 'seringa', 'caneta'];
const DURATION_UNITS = ['dias', 'semanas', 'meses'];
const CYCLE_UNITS = ['semanas', 'meses', 'anos'];

function splitValueAndUnit(str: string, defaultUnit: string) {
  if (!str) return { amount: '', unit: defaultUnit };
  const match = str.match(/^([\d.,]+)\s*(.*)$/);
  return match
    ? { amount: match[1], unit: match[2] || defaultUnit }
    : { amount: str, unit: defaultUnit };
}

function formatToBR(dateStr?: string | null) {
  if (!dateStr) return '';
  const justDate = String(dateStr).split('T')[0];
  const parts = justDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return '';
}

function parseInitialForm(isEditing: boolean, initialData?: string) {
  const defaults = {
    name: '',
    dosageAmount: '',
    dosageUnit: 'mg',
    frequencyAmount: '',
    durationAmount: '',
    durationUnit: 'dias',
    startDate: '',
    endDate: null as string | null,
    observacoes: '',
    isRecurrent: false,
    isContinuous: true,
    cycleAmount: '',
    cycleUnit: 'meses',
    cycles: '',
  };

  if (!isEditing || !initialData) return defaults;

  try {
    const parsedData = JSON.parse(initialData);
    const data = parsedData.rawTreatment || parsedData;

    const doseParts =
      data.dose || data.dosage
        ? splitValueAndUnit(data.dose || data.dosage, 'mg')
        : { amount: '', unit: 'mg' };

    const freq = data.frequencia_horas || data.frequency;
    const frequencyAmount = freq ? String(Number(freq)) : '';

    const durParts = data.duracao_uso
      ? splitValueAndUnit(data.duracao_uso, 'dias')
      : { amount: '', unit: 'dias' };

    let isRecurrent = false;
    let isContinuous = true;
    let cycleAmount = '';
    let cycleUnit = 'meses';
    let cycles = '';

    if (data.recorrencia) {
      isRecurrent = true;
      const recParts = splitValueAndUnit(data.recorrencia, 'meses');
      cycleAmount = recParts.amount;
      cycleUnit = recParts.unit;

      if (data.ciclos && Number(data.ciclos) > 0) {
        isContinuous = false;
        cycles = String(data.ciclos);
      }
    } else if (data.duracao_uso || data.data_fim) {
      isContinuous = false;
    }

    const formattedEnd = formatToBR(data.data_fim);

    return {
      name: data.medicamento || data.name || '',
      dosageAmount: doseParts.amount,
      dosageUnit: doseParts.unit,
      frequencyAmount,
      durationAmount: durParts.amount,
      durationUnit: durParts.unit,
      startDate: formatToBR(data.data_inicio),
      endDate: formattedEnd || null,
      observacoes: data.observacoes || '',
      isRecurrent,
      isContinuous,
      cycleAmount,
      cycleUnit,
      cycles,
    };
  } catch (error) {
    console.log('Erro ao carregar dados iniciais:', error);
    return defaults;
  }
}

interface SelectFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  onPress: () => void;
}

function SelectField({ label, value, placeholder = 'Selecione', onPress }: SelectFieldProps) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.selectButton}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || placeholder}`}
        onPress={onPress}
      >
        <Text
          style={[styles.selectButtonText, !value && styles.selectPlaceholderText]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        <Feather name="chevron-down" size={18} color={Colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

export default function AddTreatmentScreen() {
  const router = useRouter();
  const { petId, treatmentId, initialData, petName } = useLocalSearchParams<{
    petId: string;
    treatmentId: string;
    initialData: string;
    petName: string;
  }>();
  const isEditing = !!treatmentId;
  const { user } = useAuth();

  const initialForm = useMemo(
    () => parseInitialForm(isEditing, initialData),
    [isEditing, initialData]
  );

  const [name, setName] = useState(initialForm.name);
  const [dosageAmount, setDosageAmount] = useState(initialForm.dosageAmount);
  const [dosageUnit, setDosageUnit] = useState(initialForm.dosageUnit);
  const [frequencyAmount, setFrequencyAmount] = useState(initialForm.frequencyAmount);
  const [durationAmount, setDurationAmount] = useState(initialForm.durationAmount);
  const [durationUnit, setDurationUnit] = useState(initialForm.durationUnit);
  const [startDate, setStartDate] = useState(initialForm.startDate);
  const [manualEndDate, setManualEndDate] = useState<string | null>(initialForm.endDate);
  const [observacoes, setObservacoes] = useState(initialForm.observacoes);
  const [isRecurrent, setIsRecurrent] = useState(initialForm.isRecurrent);
  const [isContinuous, setIsContinuous] = useState(initialForm.isContinuous);

  const [cycleAmount, setCycleAmount] = useState(initialForm.cycleAmount);
  const [cycleUnit, setCycleUnit] = useState(initialForm.cycleUnit);
  const [cycles, setCycles] = useState(initialForm.cycles);

  const [showPicker, setShowPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'start' | 'end'>('start');

  const [tempDate, setTempDate] = useState<Date>(new Date());

  const [modalConfig, setModalConfig] = useState({
    visible: false,
    title: '',
    items: [] as string[],
    selectedValue: '',
    onSelect: (val: string) => {},
  });

  const calculatedEndDate = useMemo(() => {
    if (isContinuous) return '';
    if (!startDate || startDate.length !== 10 || !durationAmount || !durationUnit) return '';

    const parts = startDate.split('/');
    if (parts.length !== 3) return '';

    const dia = Number(parts[0] || 0);
    const mes = Number(parts[1] || 0) - 1;
    const ano = Number(parts[2] || 0);

    const dateObj = new Date(ano, mes, dia, 12, 0, 0);
    if (isNaN(dateObj.getTime())) return '';

    const durAmt = Number(durationAmount || 0);
    if (durAmt <= 0) return '';

    if (isRecurrent && cycleAmount && cycleUnit && cycles) {
      const numCiclos = Number(cycles);
      const amtCiclo = Number(cycleAmount);

      if (numCiclos > 1 && amtCiclo > 0) {
        const saltos = numCiclos - 1;
        const cUnit = String(cycleUnit).toLowerCase();

        if (cUnit.startsWith('semana')) {
          dateObj.setDate(dateObj.getDate() + saltos * amtCiclo * 7);
        } else if (cUnit.startsWith('mes')) {
          dateObj.setMonth(dateObj.getMonth() + saltos * amtCiclo);
        } else if (cUnit.startsWith('ano')) {
          dateObj.setFullYear(dateObj.getFullYear() + saltos * amtCiclo);
        }
      }
    }

    const dUnit = String(durationUnit).toLowerCase();
    if (dUnit.startsWith('dia')) {
      dateObj.setDate(dateObj.getDate() + (durAmt - 1));
    } else if (dUnit.startsWith('semana')) {
      dateObj.setDate(dateObj.getDate() + durAmt * 7 - 1);
    } else if (dUnit.startsWith('mes')) {
      dateObj.setMonth(dateObj.getMonth() + durAmt);
      dateObj.setDate(dateObj.getDate() - 1);
    }

    const d = String(dateObj.getDate()).padStart(2, '0');
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const y = dateObj.getFullYear();

    return `${d}/${m}/${y}`;
  }, [
    startDate,
    durationAmount,
    durationUnit,
    isRecurrent,
    isContinuous,
    cycleAmount,
    cycleUnit,
    cycles,
  ]);

  const endDate = isContinuous ? '' : (manualEndDate ?? calculatedEndDate);

  const openModal = (
    title: string,
    items: string[],
    selectedValue: string,
    setFunction: (val: string) => void
  ) => {
    setModalConfig({
      visible: true,
      title,
      items,
      selectedValue,
      onSelect: (val) => {
        setFunction(val);
        setModalConfig((prev) => ({ ...prev, visible: false }));
      },
    });
  };

 

  const formatToIso = (dateBr: string): string => {
    const parts = dateBr.split('/');
    if (parts.length === 3) {
      const [dia, mes, ano] = parts;
      return `${ano}-${mes}-${dia}`;
    }
    throw new Error('Invalid date format');
  };

  const formatDateObjToBr = (date: Date) => {
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();
  return `${dia}/${mes}/${ano}`;
};

const applySelectedDate = (date: Date) => {
  const formatted = formatDateObjToBr(date);
  if (pickerTarget === 'start') {
    setStartDate(formatted);
    setManualEndDate(null);
  } else {
    setManualEndDate(formatted);
  }
};

const openPicker = (target: 'start' | 'end') => {
  if (target === 'end' && isRecurrent) return;
  Keyboard.dismiss();
  setPickerTarget(target);

  const targetDate = target === 'start' ? startDate : endDate;
  if (targetDate && targetDate.length === 10) {
    const [d, m, y] = targetDate.split('/');
    setTempDate(new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0));
  } else {
    setTempDate(new Date());
  }
  setShowPicker(true);
};

const handleDateChange = (event: any, selectedDate?: Date) => {
  if (Platform.OS === 'android') {
    setShowPicker(false);
    if (selectedDate && event.type !== 'dismissed') {
      applySelectedDate(selectedDate);
    }
    return;
  }

  if (selectedDate) {
    setTempDate(selectedDate);
  }
};

const confirmIosDate = () => {
  applySelectedDate(tempDate);
  setShowPicker(false);
};

  const handleDateInput = (text: string, setDateFunction: (val: string) => void) => {
    const cleaned = text.replace(/\D/g, '');
    let formatted = cleaned;

    if (cleaned.length > 2) formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    if (cleaned.length > 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    }

    setDateFunction(formatted);
  };

  const handleSave = async () => {
    if (!name || !dosageAmount || !frequencyAmount || !startDate) {
      Alert.alert(
        'Atenção',
        'Por favor, preencha todos os campos principais (Nome, Dosagem, Frequência e Data de Início).'
      );
      return;
    }

    if (!isContinuous && !endDate && (!durationAmount || !durationUnit)) {
      Alert.alert(
        'Erro',
        'Por favor, informe a duração ou a data de término, ou marque como uso contínuo.'
      );
      return;
    }

    if (isRecurrent && (!cycleAmount || !cycleUnit || !cycles)) {
      Alert.alert('Erro', 'Por favor, preencha todos os dados da repetição (intervalo e ciclos).');
      return;
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const [diaStr, mesStr, anoStr] = startDate.split('/');
    const dataInicioSelecionada = new Date(Number(anoStr), Number(mesStr) - 1, Number(diaStr));
    dataInicioSelecionada.setHours(0, 0, 0, 0);

    if (!isEditing && dataInicioSelecionada < hoje) {
      Alert.alert(
        'Data Inválida',
        'Não é possível cadastrar um tratamento com data de início anterior a hoje.'
      );
      return;
    }

    try {
      const dataInicioFinal = formatToIso(startDate);
      const dataFimFinal =
        !isContinuous && endDate.length === 10 ? formatToIso(endDate) : null;

      const frequenciaFinal = frequencyAmount ? Number(frequencyAmount) : null;
      const doseFinal = `${dosageAmount} ${dosageUnit}`.trim();
      const recorrenciaCiclo = isRecurrent ? `${cycleAmount} ${cycleUnit}`.trim() : null;
      const rawRole = (user as any)?.perfil ?? (user as any)?.role ?? (user as any)?.tipo ?? "";
const perfilNormalizado = String(rawRole)
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
const isVet = perfilNormalizado.includes("vet");
      const duracaoUsoDb =
        isContinuous || !durationAmount ? null : `${durationAmount} ${durationUnit}`.trim();

      let payload: any = {
        pet_id: String(petId),
        veterinario_id: isVet ? (user?.id ? String(user.id) : null) : null,
        medicamento: name.trim(),
        dose: doseFinal,
        frequencia_horas: frequenciaFinal,
        duracao_uso: duracaoUsoDb,
        recorrencia: recorrenciaCiclo,
        ciclos: isRecurrent ? Number(cycles) : 1,
        data_inicio: dataInicioFinal,
        data_fim: dataFimFinal,
        ativo: true,
        observacoes: observacoes.trim() || null,
        historico_doses: undefined,
        prescrito_por: isVet ? "Veterinário" : "Tutor",
      };

      if (isEditing && initialData) {
        try {
          const parsed = JSON.parse(initialData);
          const original = parsed.rawTreatment || parsed;
          const prescritorOriginal = original.prescrito_por;
          payload = {
            ...original,
            ...payload,
           prescrito_por:
  prescritorOriginal || (isVet ? 'Veterinário' : 'Tutor'),
          };
        } catch (e) {
          console.log('Erro ao mesclar histórico:', e);
        }
      }

      if (isEditing) {
        await updateTreatment(treatmentId, payload);
        Alert.alert('Sucesso', 'Medicamento atualizado com sucesso!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        await createTreatment(payload);
        Alert.alert('Sucesso', 'Medicamento adicionado com sucesso!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (error) {
      console.log('ERRO AO SALVAR:', error);
      Alert.alert(
        'Erro',
        getTreatmentApiErrorMessage(error, 'Não foi possível salvar o medicamento.')
      );
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView style={[styles.safeArea, { backgroundColor: Colors.white }]} edges={['top']}>
        <StatusBar style="dark" />

        <View style={[styles.homeHeaderWrapper, { paddingHorizontal: Spacing.lg }]}>
          <HomeHeader />
        </View>

        <View style={[styles.container, { paddingHorizontal: 0, flex: 1 }]}>
          <View
            style={[
              styles.header,
              {
                paddingHorizontal: Spacing.lg,
                paddingBottom: 20,
                borderBottomWidth: 1,
                borderBottomColor: '#F0F0F0',
              },
            ]}
          >
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <Feather name="arrow-left" size={24} color={Colors.black} />
            </Pressable>

            <View style={styles.headerTextContent}>
              <Text style={styles.headerTitle} numberOfLines={2}>
                {isEditing ? 'Editar Medicamento' : 'Novo Medicamento'}
              </Text>
              <Text style={styles.headerSubtitle}>{petName}</Text>
            </View>
          </View>

          <ScrollView
            style={styles.formContainer}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingHorizontal: Spacing.lg, paddingTop: 20 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.cardBox}>
              <FormInput
                label="Nome do Medicamento"
                placeholder="Ex: Antibiótico"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Dosagem + Seletor de Unidade */}
            <View style={styles.row}>
              <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
                <FormInput
                  label="Dosagem"
                  placeholder="Ex: 500"
                  value={dosageAmount}
                  onChangeText={setDosageAmount}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                <SelectField
                  label="Unidade"
                  value={dosageUnit}
                  onPress={() =>
                    openModal('Selecione a unidade', DOSAGE_UNITS, dosageUnit, setDosageUnit)
                  }
                />
              </View>
            </View>

            {/* Frequência + Tempo fixo em horas */}
            <View style={styles.row}>
              <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
                <FormInput
                  label="Frequência"
                  placeholder="Ex: 12"
                  value={frequencyAmount}
                  onChangeText={setFrequencyAmount}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                <Text style={styles.label}>Tempo</Text>
                <View style={styles.fixedUnitBox}>
                  <Text style={styles.fixedUnitText}>horas</Text>
                  <Feather name="clock" size={16} color={Colors.textMuted} />
                </View>
              </View>
            </View>

            <View style={{ marginBottom: Spacing.xl }}>
              <Text style={styles.labelToggle}>É de uso contínuo?</Text>
              <Text style={styles.toggleSubtitle}>Tratamento sem data para acabar</Text>

              <View style={{ flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md }}>
                <TouchableOpacity
                  style={[styles.selectionButton, isContinuous && styles.selectionButtonActive]}
                  activeOpacity={0.8}
                  onPress={() => {
                    setIsContinuous(true);
                    setDurationAmount('');
                    setManualEndDate(null);
                    setIsRecurrent(false);
                  }}
                >
                  <Text
                    style={[
                      styles.selectionButtonText,
                      isContinuous && styles.selectionButtonTextActive,
                    ]}
                  >
                    Sim
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectionButton, !isContinuous && styles.selectionButtonActive]}
                  activeOpacity={0.8}
                  onPress={() => setIsContinuous(false)}
                >
                  <Text
                    style={[
                      styles.selectionButtonText,
                      !isContinuous && styles.selectionButtonTextActive,
                    ]}
                  >
                    Não
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Duração + Seletor de Período */}
            {!isContinuous && (
              <View style={styles.row}>
                <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
                  <FormInput
                    label="Duração"
                    placeholder="Quantidade"
                    value={durationAmount}
                    onChangeText={(val) => {
                      setDurationAmount(val);
                      setManualEndDate(null);
                    }}
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                  <SelectField
                    label="Período"
                    value={durationUnit}
                    onPress={() =>
                      openModal('Selecione o período', DURATION_UNITS, durationUnit, (val) => {
                        setDurationUnit(val);
                        setManualEndDate(null);
                      })
                    }
                  />
                </View>
              </View>
            )}

            {!isContinuous && (
              <View style={styles.toggleGroup}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.labelToggle}>Repetir este tratamento?</Text>
                  <Text style={styles.toggleSubtitle}>Ex: Repetir os 5 dias a cada 2 meses</Text>
                </View>
                <Switch
                  trackColor={{ false: Colors.borderStrong, true: Colors.pinkMedium }}
                  thumbColor={Colors.white}
                  onValueChange={(val) => {
                    setIsRecurrent(val);
                    setManualEndDate(null);
                  }}
                  value={isRecurrent}
                />
              </View>
            )}

            {/* Repetir a cada + Seletor de Período de Recorrência */}
            {isRecurrent && !isContinuous && (
              <>
                <View style={styles.row}>
                  <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
                    <FormInput
                      label="Repetir a cada"
                      placeholder="Ex: 2"
                      value={cycleAmount}
                      onChangeText={(val) => {
                        setCycleAmount(val);
                        setManualEndDate(null);
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                    <SelectField
                      label="Período"
                      value={cycleUnit}
                      onPress={() =>
                        openModal('Repetir a cada', CYCLE_UNITS, cycleUnit, (val) => {
                          setCycleUnit(val);
                          setManualEndDate(null);
                        })
                      }
                    />
                  </View>
                </View>
                <View style={[styles.cardBox, { marginTop: Spacing.md }]}>
                  <FormInput
                    label="Número total de ciclos"
                    placeholder="Ex: 3"
                    value={cycles}
                    onChangeText={(val) => {
                      setCycles(val);
                      setManualEndDate(null);
                    }}
                    keyboardType="numeric"
                  />
                </View>
              </>
            )}

            <View style={styles.row}>
              <View
                style={[
                  styles.cardBox,
                  styles.flex1,
                  { marginBottom: 0 },
                  !isContinuous && { marginRight: Spacing.md },
                ]}
              >
                <Text style={styles.label}>Data de Início</Text>
                <View
                  style={[
                    styles.dateInput,
                    { borderWidth: 0, paddingHorizontal: 0, backgroundColor: 'transparent' },
                  ]}
                >
                  <TextInput
                    style={styles.dateTextInput}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={Colors.textMuted}
                    value={startDate}
                    onChangeText={(t) =>
                      handleDateInput(t, (formatted) => {
                        setStartDate(formatted);
                        setManualEndDate(null);
                      })
                    }
                    keyboardType="numeric"
                    maxLength={10}
                    selectTextOnFocus={true}
                  />
                  <TouchableOpacity
                    onPress={() => openPicker('start')}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather name="calendar" size={IconSize.md} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>

              {!isContinuous && (
                <View
                  style={[
                    styles.cardBox,
                    styles.flex1,
                    { marginBottom: 0 },
                    isRecurrent && { opacity: 0.5 },
                  ]}
                >
                  <Text style={styles.label}>Data de Término</Text>
                  <View
                    style={[
                      styles.dateInput,
                      { borderWidth: 0, paddingHorizontal: 0, backgroundColor: 'transparent' },
                    ]}
                  >
                    <TextInput
                      style={styles.dateTextInput}
                      placeholder="DD/MM/AAAA"
                      placeholderTextColor={Colors.textMuted}
                      value={endDate}
                      onChangeText={(t) => handleDateInput(t, setManualEndDate)}
                      keyboardType="numeric"
                      maxLength={10}
                      editable={!isRecurrent}
                      selectTextOnFocus={true}
                    />
                    <TouchableOpacity
                      onPress={() => openPicker('end')}
                      disabled={isRecurrent}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Feather name="calendar" size={IconSize.md} color={Colors.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {showPicker && Platform.OS === 'android' && (
  <DateTimePicker
    value={tempDate}
    mode="date"
    display="default"
    onChange={handleDateChange}
    minimumDate={new Date()}
  />
)}

{Platform.OS === 'ios' && (
  <Modal
    visible={showPicker}
    transparent
    animationType="fade"
    onRequestClose={() => setShowPicker(false)}
  >
    <Pressable style={styles.modalOverlay} onPress={() => setShowPicker(false)}>
      <Pressable style={styles.modalContent} onPress={() => {}}>
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="inline"
          locale="pt-BR"
          onChange={handleDateChange}
          themeVariant="light"
          textColor="#000000"
          minimumDate={new Date()}
        />
        <TouchableOpacity
          onPress={confirmIosDate}
          style={{
            marginTop: 10,
            alignItems: 'center',
            paddingVertical: 12,
            backgroundColor: Colors.blueMedium,
            borderRadius: Radius.md,
          }}
        >
          <Text style={{ color: Colors.white, fontWeight: 'bold', fontSize: Typography.md }}>
            Confirmar Data
          </Text>
        </TouchableOpacity>
      </Pressable>
    </Pressable>
  </Modal>
)}

            <View style={styles.cardBox}>
              <FormInput
                label="Observações"
                placeholder="Observações sobre o tratamento..."
                value={observacoes}
                onChangeText={setObservacoes}
              />
            </View>

            <View style={styles.buttonGroup}>
              <View style={styles.flex1}>
                <Button title="Cancelar" variant="outline" onPress={() => router.back()} />
              </View>
              <View style={{ width: Spacing.md }} />
              <View style={styles.flex1}>
                <Button
                  title="Salvar"
                  onPress={handleSave}
                  style={{ backgroundColor: Colors.blueMedium, borderColor: Colors.blueMedium }}
                  textStyle={{ color: Colors.white }}
                />
              </View>
            </View>

            {/* Modal dos Seletores */}
            <Modal
              visible={modalConfig.visible}
              transparent
              animationType="fade"
              onRequestClose={() => setModalConfig((prev) => ({ ...prev, visible: false }))}
            >
              <Pressable
                style={styles.modalOverlay}
                onPress={() => setModalConfig((prev) => ({ ...prev, visible: false }))}
              >
                <Pressable style={styles.modalContent} onPress={() => {}}>
                  <Text style={styles.modalTitle}>{modalConfig.title}</Text>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    {modalConfig.items.map((item) => {
                      const isSelected = item === modalConfig.selectedValue;
                      return (
                        <TouchableOpacity
                          key={item}
                          style={[
                            styles.modalOption,
                            isSelected && styles.modalOptionSelected,
                          ]}
                          onPress={() => modalConfig.onSelect(item)}
                        >
                          <Text
                            style={[
                              styles.modalOptionText,
                              isSelected && styles.modalOptionTextSelected,
                            ]}
                          >
                            {item}
                          </Text>
                          {isSelected && (
                            <Feather name="check" size={18} color={Colors.blueMedium} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => setModalConfig((prev) => ({ ...prev, visible: false }))}
                  >
                    <Text style={styles.modalCancelText}>Cancelar</Text>
                  </TouchableOpacity>
                </Pressable>
              </Pressable>
            </Modal>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  backButton: { padding: Spacing.xs },
  headerTitle: { fontSize: Typography.xl, fontWeight: 'bold', color: Colors.black },
  formContainer: { flex: 1, backgroundColor: '#F7FAFC' },
  scrollContent: { padding: Spacing.xl, paddingBottom: 60 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xl },
  flex1: { flex: 1 },
  label: { fontSize: Typography.sm, fontWeight: '600', color: Colors.black, marginBottom: Spacing.xs },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: Spacing.md,
  },
  selectButtonText: {
    fontSize: Typography.md,
    color: Colors.black,
    fontFamily: 'Nunito_600SemiBold',
  },
  selectPlaceholderText: {
    color: Colors.textMuted,
  },
  fixedUnitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: Spacing.md,
  },
  fixedUnitText: {
    fontSize: Typography.md,
    color: Colors.textMuted,
    fontFamily: 'Nunito_600SemiBold',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.border,
    paddingHorizontal: Spacing.lg,
  },
  dateTextInput: {
    flex: 1,
    fontSize: Typography.md,
    color: Colors.black,
    paddingVertical: 12,
    backgroundColor: 'transparent',
  },
  toggleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.xxxl,
    ...Shadows.sm,
  },
  toggleTextCol: { flex: 1, marginRight: Spacing.lg },
  labelToggle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.black },
  toggleSubtitle: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: Spacing.xs },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: Spacing.xl,
  },
  cardBox: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  selectionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  selectionButtonActive: {
    backgroundColor: Colors.blueMedium,
    borderColor: Colors.blueMedium,
  },
  selectionButtonText: {
    fontFamily: 'Nunito_600SemiBold',
    color: Colors.textMuted,
    fontSize: Typography.md,
  },
  selectionButtonTextActive: {
    color: Colors.white,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  homeHeaderWrapper: {
    backgroundColor: Colors.white,
    paddingBottom: Spacing.sm,
  },
  headerTextContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  headerSubtitle: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 20,
    maxHeight: '75%',
  },
  modalTitle: {
    fontSize: Typography.lg,
    fontFamily: 'Nunito_800ExtraBold',
    marginBottom: Spacing.md,
    color: Colors.black,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    borderRadius: Radius.md,
  },
  modalOptionSelected: {
    backgroundColor: '#EFF6FF',
  },
  modalOptionText: {
    fontSize: Typography.md,
    color: Colors.black,
    fontFamily: 'Nunito_600SemiBold',
  },
  modalOptionTextSelected: {
    color: Colors.blueMedium,
    fontFamily: 'Nunito_800ExtraBold',
  },
  modalCancelBtn: {
    marginTop: Spacing.lg,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  modalCancelText: {
    color: Colors.danger,
    fontSize: Typography.md,
    fontWeight: 'bold',
  },
});