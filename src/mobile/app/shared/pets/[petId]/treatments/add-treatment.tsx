import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity,  ScrollView, Switch,Pressable,Alert,TextInput,Platform,Modal, Image} from 'react-native';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context'; 
import { Feather } from '@expo/vector-icons';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Heart, Bell } from '@/lib/lucide';
import { Colors , Spacing, Radius, Typography, Shadows, IconSize} from '@/constants/theme';
import { FormInput } from '@/components/form-input'; 
import { Button } from '@/components/ui/button';
import { UserContext } from '@/contexts/userContext';
import { createTreatment, updateTreatment } from '@/lib/treatmentsApi';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HomeHeader } from '@/components/home-header';

export default function AddTreatmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { petId, treatmentId, initialData, petName } = useLocalSearchParams<{ petId: string; treatmentId: string; initialData: string; petName: string }>();
  const isEditing = !!treatmentId;
  const { user } = useContext(UserContext);
  
  const [name, setName] = useState('');
  const [dosageAmount, setDosageAmount] = useState('');
  const [dosageUnit, setDosageUnit] = useState('mg');
  const [frequencyAmount, setFrequencyAmount] = useState('');
  const [frequencyUnit, setFrequencyUnit] = useState('horas');
  const [durationAmount, setDurationAmount] = useState('');
  const [durationUnit, setDurationUnit] = useState('dias');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isRecurrent, setIsRecurrent] = useState(false);
  const [isContinuous, setIsContinuous] = useState(true); 
  
  const [cycleAmount, setCycleAmount] = useState('');
  const [cycleUnit, setCycleUnit] = useState('meses');
  const [cycles, setCycles] = useState(''); 

  const [showPicker, setShowPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'start' | 'end'>('start');

  const [modalConfig, setModalConfig] = useState({ 
  visible: false, 
  title: '', 
  items: [] as string[], 
  onSelect: (val: string) => {} 
});

const openModal = (title: string, items: string[], setFunction: (val: string) => void) => {
  setModalConfig({
    visible: true,
    title,
    items,
    onSelect: (val) => {
      setFunction(val);
      setModalConfig({ ...modalConfig, visible: false }); 
    }
  });
};

  const splitValueAndUnit = (str: string, defaultUnit: string) => {
  if (!str) return { amount: '', unit: defaultUnit };
  const match = str.match(/^([\d.,]+)\s*(.*)$/);
  return match ? { amount: match[1], unit: match[2] || defaultUnit } : { amount: str, unit: defaultUnit };
};

const getPickerValue = () => {
    const targetDate = pickerTarget === 'start' ? startDate : endDate;
    if (targetDate && targetDate.length === 10) {
      const [d, m, y] = targetDate.split('/');
      return new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0); 
    }
    return new Date();
  };

  
  useEffect(() => {
    if (isEditing && initialData) {
      try{
      const parsedData = JSON.parse(initialData);
      const data = parsedData.rawTreatment || parsedData;
      setName(data.medicamento || data.name || '');
      if (data.dose || data.dosage) {
          const doseParts = splitValueAndUnit(data.dose || data.dosage, 'mg');
          setDosageAmount(doseParts.amount);
          setDosageUnit(doseParts.unit);
        }
      const freq = data.frequencia_horas || data.frequency;
        if (freq) {
          const horas = Number(freq);
          if (horas >= 168 && horas % 168 === 0) {
            setFrequencyAmount(String(horas / 168));
            setFrequencyUnit('semanas');
          } else if (horas >= 24 && horas % 24 === 0) {
            setFrequencyAmount(String(horas / 24));
            setFrequencyUnit('dias');
          } else {
            setFrequencyAmount(String(horas));
            setFrequencyUnit('horas');
          }
        }
      if (data.duracao_uso) {
          const durParts = splitValueAndUnit(data.duracao_uso, 'dias');
          setDurationAmount(durParts.amount);
          setDurationUnit(durParts.unit);
        }
       if (data.recorrencia) {
          setIsRecurrent(true);
          const recParts = splitValueAndUnit(data.recorrencia, 'meses');
          setCycleAmount(recParts.amount);
          setCycleUnit(recParts.unit);

          if (data.ciclos && Number(data.ciclos) > 0) {
            setIsContinuous(false);
            setCycles(String(data.ciclos));
          } else {
            setIsContinuous(true);
            setCycles('');
          }
        } else {
          setIsRecurrent(false);
          setCycles(''); 


          if (data.duracao_uso) {
            setIsContinuous(false);
          } else {
            setIsContinuous(true);
          }
        }
        const formatToBR = (dateStr: string) => {
          if (!dateStr) return '';
          
          const justDate = String(dateStr).split('T')[0];
          const parts = justDate.split('-');
          if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`; 
          }
          return '';
        };

        setStartDate(formatToBR(data.data_inicio));
        setEndDate(formatToBR(data.data_fim));

      } catch (error) {
        console.log("Erro ao carregar dados iniciais:", error);
      }
    }
  }, [isEditing, initialData]);
  
 const formatToIso = (dateBr: string): string => {
  const parts = dateBr.split('/');
  if (parts.length === 3) {
    const [dia, mes, ano] = parts;
    return `${ano}-${mes}-${dia}`; 
  }
  throw new Error('Invalid date format');
};

  
  const openPicker = (target: 'start' | 'end') => {
    if (target === 'end' && isRecurrent) return; 
    setPickerTarget(target);
    setShowPicker(true);
  };

  
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);

    if (selectedDate && event.type !== 'dismissed') {
      const dia = String(selectedDate.getDate()).padStart(2, '0');
      const mes = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const ano = selectedDate.getFullYear();
      const formatted = `${dia}/${mes}/${ano}`;

      if (pickerTarget === 'start') setStartDate(formatted);
      else setEndDate(formatted);
    } else if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowPicker(false);
    }
  };


  useEffect(() => {
   
    if (isContinuous) {
      setEndDate('');
      return;
    }

   
    if (startDate && startDate.length === 10 && durationAmount && durationUnit) {
      const parts = startDate.split('/');

      if (parts.length === 3) {
       
        const dia = Number(parts || 0);      
const mes = Number(parts || 0) - 1;  
const ano = Number(parts || 0);

        let dateObj = new Date(ano, mes, dia, 12, 0, 0);
        
        if (isNaN(dateObj.getTime())) return;

        const durAmt = Number(durationAmount || 0);
        
        if (durAmt > 0) {
          
         
          if (isRecurrent && cycleAmount && cycleUnit && cycles) {
            const numCiclos = Number(cycles);
            const amtCiclo = Number(cycleAmount);
            
            if (numCiclos > 1 && amtCiclo > 0) {
              const saltos = numCiclos - 1; 
              const cUnit = String(cycleUnit).toLowerCase();
              
              if (cUnit.startsWith('semana')) dateObj.setDate(dateObj.getDate() + (saltos * amtCiclo * 7));
              else if (cUnit.startsWith('mes')) dateObj.setMonth(dateObj.getMonth() + (saltos * amtCiclo));
              else if (cUnit.startsWith('ano')) dateObj.setFullYear(dateObj.getFullYear() + (saltos * amtCiclo));
            }
          }

          
          const dUnit = String(durationUnit).toLowerCase();
          
          if (dUnit.startsWith('dia')) {
            dateObj.setDate(dateObj.getDate() + (durAmt - 1));
          } 
          else if (dUnit.startsWith('semana')) {
            dateObj.setDate(dateObj.getDate() + ((durAmt * 7) - 1));
          } 
          else if (dUnit.startsWith('mes')) {
            dateObj.setMonth(dateObj.getMonth() + durAmt);
            dateObj.setDate(dateObj.getDate() - 1); 
          }

          
          const d = String(dateObj.getDate()).padStart(2, '0');
          const m = String(dateObj.getMonth() + 1).padStart(2, '0');
          const y = dateObj.getFullYear();
          
          setEndDate(`${d}/${m}/${y}`);
        }
      }
    }
  }, [startDate, durationAmount, durationUnit, isRecurrent, isContinuous, cycleAmount, cycleUnit, cycles]);

  const handleDateInput = (text: string, setDateFunction: (val: string) => void) => {
    
    const cleaned = text.replace(/\D/g, '');
    let formatted = cleaned;
    
    
    if (cleaned.length > 2) formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    if (cleaned.length > 4) formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    
    
    setDateFunction(formatted);
  };

  const handleSave = async () => {
    if (!name || !dosageAmount || !frequencyAmount  || !startDate) {
      Alert.alert("Atenção", 
        "Por favor, preencha todos os campos principais (Nome, Dosagem, Frequência, Duração e Data de Início).");
      return;
    }

    if (!isContinuous && (!durationAmount || !durationUnit)) {
      Alert.alert("Erro", "Por favor, informe a duração do tratamento ou marque como uso contínuo.");
      return;
    }

    if (isRecurrent && (!cycleAmount || !cycleUnit || !cycles)) {
      Alert.alert("Erro", "Por favor, preencha todos os dados da repetição (intervalo e ciclos).");
      return;
    }
      
     const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const [diaStr, mesStr, anoStr] = startDate.split('/');
    const dataInicioSelecionada = new Date(Number(anoStr), Number(mesStr) - 1, Number(diaStr));
    dataInicioSelecionada.setHours(0, 0, 0, 0);
   
    if (!isEditing && dataInicioSelecionada < hoje) {
      Alert.alert(
        "Data Inválida", 
        "Não é possível cadastrar um tratamento com data de início anterior a hoje."
      );
      return;
    }


    

    try {
      
      const dataInicioFinal = formatToIso(startDate);
    const dataFimFinal = (!isRecurrent && endDate.length === 10) ? formatToIso(endDate) : null;

    let frequenciaFinal = null;
    if (frequencyAmount) {
      const amount = Number(frequencyAmount);
      const unit = frequencyUnit.toLowerCase();
      
      if (unit.startsWith('dia')) frequenciaFinal = amount * 24;
      else if (unit.startsWith('semana')) frequenciaFinal = amount * 24 * 7;
      else if (unit.startsWith('mes')) frequenciaFinal = amount * 24 * 30;
      else if (unit.startsWith('trimestre')) frequenciaFinal = amount * 24 * 90;
      else if (unit.startsWith('semestre')) frequenciaFinal = amount * 24 * 180;
      else frequenciaFinal = amount; 
    }
    const doseFinal = `${dosageAmount} ${dosageUnit}`.trim();
    const duracaoUso = `${durationAmount} ${durationUnit}`.trim(); 
    const recorrenciaCiclo = isRecurrent ? `${cycleAmount} ${cycleUnit}`.trim() : ""; 
    const numeroCiclos = isRecurrent && !isContinuous && cycles ? Number(cycles) : 0; 
    let duracaoEmDiasCalculada = 0;
    if (!isContinuous && durationAmount && durationUnit) {
      const durNum = Number(durationAmount);
      const dUnit = durationUnit.toLowerCase();
      if (dUnit.startsWith('dia')) duracaoEmDiasCalculada = durNum;
      else if (dUnit.startsWith('semana')) duracaoEmDiasCalculada = durNum * 7;
      else if (dUnit.startsWith('mes') || dUnit.startsWith('mês')) duracaoEmDiasCalculada = durNum * 30; 
    }
    const duracaoUsoDb = isContinuous ? null : `${durationAmount} ${durationUnit}`.trim();
    const dataFimDb = isContinuous ? null : dataFimFinal;
    const diasParaGerar = isContinuous ? 7 : duracaoEmDiasCalculada;

    let payload = {
      pet_id: String(petId),
      veterinario_id: user?.id || null,
      medicamento: name,
      dose: doseFinal,
      frequencia_horas: frequenciaFinal,
      duracao_uso: duracaoUsoDb, 
      recorrencia: recorrenciaCiclo,
      ciclos: isRecurrent ? Number(cycles) : 1,
      data_inicio: dataInicioFinal,
      data_fim: dataFimDb,
      ativo: true,
      historico_doses: undefined,
      prescrito_por: user?.perfil === 'veterinario' ? 'Veterinário' : 'Tutor',
    };
    if (isEditing && initialData) {
      try {
        const parsed = JSON.parse(initialData);
        const original = parsed.rawTreatment || parsed;
        const prescritorOriginal = original.prescrito_por;
        payload = { ...original, ...payload, prescrito_por: prescritorOriginal || (user?.perfil === 'veterinario' ? 'Veterinário' : 'Tutor')
        };
      } catch (e) {
        console.log("Erro ao mesclar histórico:", e);
      }
    }

     if (isEditing) {
      await updateTreatment(treatmentId, payload);
      Alert.alert("Sucesso", "Medicamento atualizado com sucesso!",[
      { text: "OK", onPress: () => router.back() } 
      ]);
      } else {     
       await createTreatment(payload);
      Alert.alert("Sucesso", "Medicamento adicionado com sucesso!", [
        { text: "OK", onPress: () => router.back() }  
      ]);
    }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar o medicamento.');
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
          
         
          <View style={[
            styles.header, 
            { 
              paddingHorizontal: Spacing.lg, 
              paddingBottom: 20, 
              borderBottomWidth: 1, 
              borderBottomColor: '#F0F0F0' 
            }
          ]}>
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
           
            contentContainerStyle={[styles.scrollContent, { paddingHorizontal: Spacing.lg, paddingTop: 20 }]}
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

       <View style={styles.row}>
          <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
            <FormInput label="Dosagem" placeholder="Ex: 500" value={dosageAmount} onChangeText={setDosageAmount} keyboardType="numeric" />
          </View>
          <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
            <Pressable onPress={() => openModal('Unidade', ['mg', 'g', 'cp', 'amp', 'seringa', 'ml', 'l', 'caneta'], setDosageUnit)}>
              <View pointerEvents="none">
                <FormInput label="Unidade" value={dosageUnit} editable={false} placeholder="Selecione" />
              </View>
            </Pressable>
          </View>
        </View>
     
        <View style={styles.row}>
          <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
            <FormInput label="Frequência" placeholder="Ex: 12" value={frequencyAmount} onChangeText={setFrequencyAmount} keyboardType="numeric" />
          </View>
          <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
            <Pressable onPress={() => openModal('Tempo', ['horas', 'dias', 'semanas'], setFrequencyUnit)}>
              <View pointerEvents="none">
                <FormInput label="Tempo" value={frequencyUnit} editable={false} placeholder="Selecione" />
              </View>
            </Pressable>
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
                setEndDate(''); 
                setIsRecurrent(false); 
              }}
            >
              <Text style={[styles.selectionButtonText, isContinuous && styles.selectionButtonTextActive]}>
                Sim
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.selectionButton, !isContinuous && styles.selectionButtonActive]}
              activeOpacity={0.8}
              onPress={() => setIsContinuous(false)}
            >
              <Text style={[styles.selectionButtonText, !isContinuous && styles.selectionButtonTextActive]}>
                Não
              </Text>
            </TouchableOpacity>
          </View>
        </View>

       
        {!isContinuous && (
          <View style={styles.row}>
            <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
              <FormInput 
                label="Duração" 
                placeholder="Quantidade" 
                value={durationAmount} 
                onChangeText={setDurationAmount} 
                keyboardType="numeric" 
              />
            </View>
            <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
              <Pressable onPress={() => openModal('Período', ['dias', 'semanas', 'meses'], setDurationUnit)}>
                <View pointerEvents="none">
                  <FormInput label="Período" value={durationUnit} editable={false} placeholder="Selecione" />
                </View>
              </Pressable>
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
              onValueChange={(val) => setIsRecurrent(val)} 
              value={isRecurrent} 
            />
          </View>
        )}

        
        {isRecurrent && !isContinuous && (
          <>
            <View style={styles.row}>
              <View style={[styles.cardBox, styles.flex1, { marginRight: Spacing.md, marginBottom: 0 }]}>
                <FormInput 
                  label="Repetir a cada" placeholder="Ex: 2" value={cycleAmount} 
                  onChangeText={setCycleAmount} keyboardType="numeric" 
                />
              </View>
              <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                <Pressable onPress={() => openModal('Repetição', ['semanas', 'meses', 'anos'], setCycleUnit)}>
                  <View pointerEvents="none">
                    <FormInput label="Período" value={cycleUnit} editable={false} placeholder="Selecione" />
                  </View>
                </Pressable>
              </View>
            </View>
            <View style={[styles.cardBox, { marginTop: Spacing.md }]}>
              <FormInput 
                label="Número total de ciclos" placeholder="Ex: 3" value={cycles} 
                onChangeText={setCycles} keyboardType="numeric" 
              />
            </View>
          </>
        )}

        
        <View style={styles.row}>
          
          <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }, !isContinuous && { marginRight: Spacing.md }]}>
            <Text style={styles.label}>Data de Início</Text>
            <View style={[styles.dateInput, { borderWidth: 0, paddingHorizontal: 0, backgroundColor: 'transparent' }]}>
              <TextInput style={styles.dateTextInput} placeholder="DD/MM/AAAA" placeholderTextColor={Colors.textMuted} value={startDate} onChangeText={(t) => handleDateInput(t, setStartDate)} keyboardType="numeric" maxLength={10} selectTextOnFocus={true} />
              <TouchableOpacity onPress={() => openPicker('start')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Feather name="calendar" size={IconSize.md} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>

          
          {!isContinuous && (
            <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }, isRecurrent && { opacity: 0.5 }]}>
              <Text style={styles.label}>Data de Término</Text>
              <View style={[styles.dateInput, { borderWidth: 0, paddingHorizontal: 0, backgroundColor: 'transparent' }]}>
                <TextInput style={styles.dateTextInput} placeholder="DD/MM/AAAA" placeholderTextColor={Colors.textMuted} value={endDate} onChangeText={(t) => handleDateInput(t, setEndDate)} keyboardType="numeric" maxLength={10} editable={!isRecurrent} selectTextOnFocus={true} />
                <TouchableOpacity onPress={() => openPicker('end')} disabled={isRecurrent} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <Feather name="calendar" size={IconSize.md} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {showPicker && Platform.OS !== 'web' && (
          <View style={{ backgroundColor: 'white', borderRadius: 10, padding: 10, marginBottom: 20 }}>
            <DateTimePicker
              value={getPickerValue()} 
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              onChange={handleDateChange}
              themeVariant="light"
              textColor="#000000"
              minimumDate={new Date()}
            />
            
            
            {Platform.OS === 'ios' && (
              <TouchableOpacity 
                onPress={() => setShowPicker(false)}
                style={{ 
                  marginTop: 10, 
                  alignItems: 'center', 
                  paddingVertical: 12, 
                  backgroundColor: Colors.border, 
                  borderRadius: Radius.md 
                }}
              >
                <Text style={{ color: Colors.black, fontWeight: 'bold', fontSize: Typography.md }}>
                  Confirmar Data
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
       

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
        
      <Modal visible={modalConfig.visible} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: 'white', borderRadius: Radius.lg, padding: 20, maxHeight: '80%' }}>
            
            <Text style={{ fontSize: Typography.lg, fontWeight: 'bold', marginBottom: Spacing.md, color: Colors.black }}>
              {modalConfig.title}
            </Text>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              {modalConfig.items.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={{ paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border }}
                  onPress={() => modalConfig.onSelect(item)}
                >
                  <Text style={{ fontSize: Typography.md, color: Colors.black, textTransform: 'capitalize' }}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity 
              style={{ marginTop: Spacing.lg, alignItems: 'center' }} 
              onPress={() => setModalConfig({ ...modalConfig, visible: false })}
            >
              <Text style={{ color: Colors.danger, fontSize: Typography.md, fontWeight: 'bold' }}>Cancelar</Text>
            </TouchableOpacity>
          
          </View>
        </View>
      </Modal>
      </ScrollView>
    </View>
    </SafeAreaView> 
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  whiteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.white,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTextRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoPet: {
    fontSize: Typography.xxl - 2,
    fontWeight: '700',
    color: Colors.orangeMedium,
  },
  logoLife: {
    fontSize: Typography.xxl - 2,
    fontWeight: '700',
    color: Colors.pinkMedium, 
  },
  bellWrap: {
    position: 'relative',
    padding: Spacing.xs,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: Radius.pill,
    backgroundColor: Colors.pinkMedium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.lg 
  },
  backButton: { padding: Spacing.xs },
  headerTitle: { fontSize: Typography.xl, fontWeight: 'bold', color: Colors.black },
  placeholder: { width: 34 },
  formContainer: { flex: 1, backgroundColor: '#F7FAFC' }, 
  scrollContent: { padding: Spacing.xl, paddingBottom: 60 },
  inputSpacing: { marginBottom: Spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xl },
  flex1: { flex: 1 },
  label: { fontSize: Typography.sm, fontWeight: '600', color: Colors.black, marginBottom: Spacing.xs },
  dateInput: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    minHeight: 48, borderRadius: Radius.md, borderWidth: 1, 
    borderColor: Colors.borderStrong, 
    backgroundColor: Colors.border, 
    paddingHorizontal: Spacing.lg 
  },
  dateTextInput: { 
    flex: 1, 
    fontSize: Typography.md, 
    color: Colors.black, 
    paddingVertical: 12,
    backgroundColor: 'transparent', 
  },
  toggleGroup: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    backgroundColor: Colors.white, borderRadius: Radius.lg, 
    padding: Spacing.xl, marginBottom: Spacing.xxxl, 
    ...Shadows.sm 
  },
  toggleTextCol: { flex: 1, marginRight: Spacing.lg },
  labelToggle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.black },
  toggleSubtitle: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: Spacing.xs },
  buttonGroup: { 
    flexDirection: 'row', justifyContent: 'space-between', 
    paddingBottom: Spacing.xl 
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
    borderColor: 'rgba(0,0,0,0.03)'
  },
  rowNoMargin: { 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  cardBoxDisabled: {
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    opacity: 0.5,
  },
  textoNormal: {
    fontFamily: 'Nunito_400Regular', 
    fontSize: 16,
  },
  
  subtitulo: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 18,
  },
  
  titulo: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 24,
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
});