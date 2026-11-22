import React, { useState, useCallback, useEffect, useContext } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Colors, Spacing, Radius, Typography, IconSize } from '@/constants/theme';
import { getTreatmentsByPet, updateTreatment, deleteTreatment } from '@/lib/treatmentsApi';
import { MedicationCard, Medication } from '../../../../../components/medicationCard';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/button';
import { HomeHeader } from '@/components/home-header';
import { getPet } from '@/lib/petApi';
import { UserContext } from '@/contexts/userContext';

export default function TreatmentsScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string; petName: string }>();
  const [fetchedPetName, setFetchedPetName] = useState('Carregando...');
  const { user } = useContext(UserContext);

  const [treatments, setTreatments] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [dosesList, setDosesList] = useState<any[]>([]);

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [firstDoseDate, setFirstDoseDate] = useState(new Date());

  useEffect(() => {
    const fetchPetName = async () => {
      if (!petId) return;
      try {
        const petData = await getPet(String(petId));
        setFetchedPetName(petData.nome);
      } catch (error) {
        console.log('Erro ao buscar nome do pet:', error);
        setFetchedPetName('Meu Pet');
      }
    };

    fetchPetName();
  }, [petId]);

  const loadData = useCallback(async () => {
    if (!petId) return;
    setLoading(true);
    try {
      const data = await getTreatmentsByPet(String(petId));

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      const safeParseDate = (dateStr: any) => {
        if (!dateStr) return { dObj: null, strBr: '' };

        let cleanStr = String(dateStr).substring(0, 10);
        cleanStr = cleanStr.replace(/,/g, '-').replace(/\//g, '-');

        const p = cleanStr.split('-');
        if (p.length !== 3) return { dObj: null, strBr: '' };

        let year: string, month: string, day: string;

        if (p[0].length === 4) {
          [year, month, day] = p;
        } else if (p[2].length === 4) {
          [day, month, year] = p;
        } else {
          return { dObj: null, strBr: '' };
        }

        return {
          dObj: new Date(Number(year), Number(month) - 1, Number(day), 12, 0, 0),
          strBr: `${day}/${month}/${year}`,
        };
      };

      const formatted = data.flatMap((item: any) => {
        const inicioGlobal = safeParseDate(item.data_inicio);
        const fimGlobal = safeParseDate(item.data_fim);

        const durMatch = item.duracao_uso ? item.duracao_uso.match(/(\d+)\s*(.*)/) : null;
        const durAmt = durMatch ? parseInt(durMatch[1], 10) : 0;
        const durUnit = durMatch ? durMatch[2].toLowerCase() : '';

        const recMatch = item.recorrencia ? item.recorrencia.match(/(\d+)\s*(.*)/) : null;
        const recAmt = recMatch ? parseInt(recMatch[1], 10) : 0;
        const recUnit = recMatch ? recMatch[2].toLowerCase() : '';

        let totalDoses = 0;
        if (durAmt > 0 && item.frequencia_horas) {
          let horasTotais = 0;
          if (durUnit.startsWith('dia')) horasTotais = durAmt * 24;
          else if (durUnit.startsWith('semana')) horasTotais = durAmt * 24 * 7;
          else if (durUnit.startsWith('mes')) horasTotais = durAmt * 24 * 30;

          if (horasTotais > 0) {
            totalDoses = Math.ceil(horasTotais / Number(item.frequencia_horas));
          }
        }

        const ciclosTotais = item.ciclos && item.ciclos > 1 ? item.ciclos : 1;
        const cardsGerados = [];

        for (let i = 1; i <= ciclosTotais; i++) {
          let cycleStartObj = inicioGlobal.dObj ? new Date(inicioGlobal.dObj) : null;

          if (cycleStartObj && i > 1 && recAmt > 0) {
            const saltos = i - 1;
            if (recUnit.startsWith('dia')) {
              cycleStartObj.setDate(cycleStartObj.getDate() + saltos * recAmt);
            } else if (recUnit.startsWith('semana')) {
              cycleStartObj.setDate(cycleStartObj.getDate() + saltos * recAmt * 7);
            } else if (recUnit.startsWith('mes')) {
              cycleStartObj.setMonth(cycleStartObj.getMonth() + saltos * recAmt);
            }
          }

          let cycleEndObj = cycleStartObj ? new Date(cycleStartObj) : null;
          if (cycleEndObj && durAmt > 0) {
            if (durUnit.startsWith('dia')) {
              cycleEndObj.setDate(cycleEndObj.getDate() + durAmt - 1);
            } else if (durUnit.startsWith('semana')) {
              cycleEndObj.setDate(cycleEndObj.getDate() + durAmt * 7 - 1);
            } else if (durUnit.startsWith('mes')) {
              cycleEndObj.setMonth(cycleEndObj.getMonth() + durAmt);
              cycleEndObj.setDate(cycleEndObj.getDate() - 1);
            }
          } else if (fimGlobal.dObj) {
            cycleEndObj = new Date(fimGlobal.dObj);
          } else {
            cycleEndObj = null;
          }

          const isContinuous = !item.duracao_uso && !item.data_fim;

          const dataInicioVisual = cycleStartObj
            ? `${String(cycleStartObj.getDate()).padStart(2, '0')}/${String(
                cycleStartObj.getMonth() + 1
              ).padStart(2, '0')}/${cycleStartObj.getFullYear()}`
            : '--/--/----';

          const dataFimVisual = cycleEndObj
            ? `${String(cycleEndObj.getDate()).padStart(2, '0')}/${String(
                cycleEndObj.getMonth() + 1
              ).padStart(2, '0')}/${cycleEndObj.getFullYear()}`
            : '--/--/----';

          const textoDataCard = isContinuous
            ? 'Uso Contínuo'
            : `${dataInicioVisual} até ${dataFimVisual}`;

          const historyData = item.historico_doses ? item.historico_doses[`ciclo_${i}`] : [];
          const dosesTomadas = historyData ? historyData.filter((d: any) => d.taken).length : 0;

          let tagStatus = 'Em andamento';
          if (item.ativo === false) {
            tagStatus = 'Encerrado';
          } else if (cycleStartObj && hoje < cycleStartObj) {
            tagStatus = 'A iniciar';
          } else if (
            (cycleEndObj && hoje > cycleEndObj) ||
            (totalDoses > 0 && dosesTomadas === totalDoses)
          ) {
            tagStatus = 'Encerrado';
          }

          cardsGerados.push({
            id: `${item.id}-ciclo-${i}`,
            medicamento: item.medicamento,
            dose: item.dose,
            frequencia_horas: item.frequencia_horas ?? null,
            type: tagStatus,
            data_fim: item.data_fim,
            startDate: dataInicioVisual,
            endDate: textoDataCard,
            observacoes: item.observacoes ?? null,
            cycleIndex: i,
            totalCycles: ciclosTotais,
            totalDoses,
            dosesTaken: dosesTomadas,
            rawTreatment: item,
            cycleStartDate: cycleStartObj ? cycleStartObj.toISOString() : null,
          });
        }

        return cardsGerados;
      });

      setTreatments(formatted);
    } catch (error) {
      console.log('ERRO AO CARREGAR LISTA:', error);
      Alert.alert('Erro', 'Não foi possível carregar os medicamentos.');
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleOpenModal = (cardData: any) => {
    setSelectedCard(cardData);

    const isContinuous = !cardData.rawTreatment.data_fim;
    const historyKey = isContinuous ? 'ciclo_1' : `ciclo_${cardData.cycleIndex}`;

    let totalDosesToShow = cardData.totalDoses;

    if (isContinuous || !totalDosesToShow) {
      const dosesPorDia = 24 / (cardData.rawTreatment.frequencia_horas || 24);
      totalDosesToShow = Math.ceil(dosesPorDia * 7);
    }

    const history = cardData.rawTreatment.historico_doses?.[historyKey] || [];

    const generatedDoses = [];
    for (let i = 0; i < totalDosesToShow; i++) {
      generatedDoses.push({
        index: i,
        taken: history[i]?.taken || false,
        time: history[i]?.time || null,
      });
    }

    setDosesList(generatedDoses);
    setModalVisible(true);
  };

  const saveDosesToDb = async (newDoses: any[]) => {
    try {
      const updatedTreatment = { ...selectedCard.rawTreatment };
      if (!updatedTreatment.historico_doses) updatedTreatment.historico_doses = {};
      updatedTreatment.historico_doses[`ciclo_${selectedCard.cycleIndex}`] = newDoses;
      await updateTreatment(selectedCard.rawTreatment.id, updatedTreatment);
      loadData();
    } catch (error) {
      console.log('Erro ao salvar histórico:', error);
    }
  };

  const handleTryStartFirstDose = () => {
    if (!selectedCard?.cycleStartDate) {
      setFirstDoseDate(new Date());
      setShowTimePicker(true);
      return;
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const dataPlanejada = new Date(selectedCard.cycleStartDate);
    dataPlanejada.setHours(0, 0, 0, 0);

    const dataFormatada = `${String(dataPlanejada.getDate()).padStart(2, '0')}/${String(
      dataPlanejada.getMonth() + 1
    ).padStart(2, '0')}/${dataPlanejada.getFullYear()}`;

    const openPicker = () => {
      setFirstDoseDate(new Date());
      setShowTimePicker(true);
    };

    const salvarMudancaDataRecalculada = async () => {
      try {
        const today = new Date();
        const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(today.getDate()).padStart(2, '0')}`;

        const updatedTreatment = { ...selectedCard.rawTreatment, data_inicio: todayIso };

        if (selectedCard.rawTreatment.data_inicio && selectedCard.rawTreatment.data_fim) {
          const oldStartStr = String(selectedCard.rawTreatment.data_inicio).split('T')[0];
          const oldEndStr = String(selectedCard.rawTreatment.data_fim).split('T')[0];

          const oldStartParts = oldStartStr.split('-');
          const oldEndParts = oldEndStr.split('-');

          const oldStartObj = new Date(
            Number(oldStartParts[0]),
            Number(oldStartParts[1]) - 1,
            Number(oldStartParts[2]),
            12,
            0,
            0
          );
          const oldEndObj = new Date(
            Number(oldEndParts[0]),
            Number(oldEndParts[1]) - 1,
            Number(oldEndParts[2]),
            12,
            0,
            0
          );
          const todayObj = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            12,
            0,
            0
          );

          const diffTime = todayObj.getTime() - oldStartObj.getTime();
          const newEndObj = new Date(oldEndObj.getTime() + diffTime);

          updatedTreatment.data_fim = `${newEndObj.getFullYear()}-${String(
            newEndObj.getMonth() + 1
          ).padStart(2, '0')}-${String(newEndObj.getDate()).padStart(2, '0')}`;
        }

        await updateTreatment(selectedCard.rawTreatment.id, updatedTreatment);
        loadData();

        setSelectedCard((prev: any) => ({
          ...prev,
          rawTreatment: updatedTreatment,
        }));

        openPicker();
      } catch (error) {
        console.log('Erro ao atualizar datas:', error);
        Alert.alert('Erro', 'Não foi possível reajustar as datas do tratamento.');
      }
    };

    if (hoje < dataPlanejada) {
      Alert.alert(
        'Adiantar Tratamento',
        `Este tratamento estava programado para iniciar no dia ${dataFormatada}. Deseja adiantar o início e os próximos ciclos para hoje?`,
        [
          { text: 'Não, manter data', style: 'cancel' },
          { text: 'Sim, iniciar hoje', onPress: salvarMudancaDataRecalculada },
        ]
      );
      return;
    }

    if (hoje > dataPlanejada) {
      Alert.alert(
        'Atenção',
        `Você está iniciando este tratamento após a data recomendada (${dataFormatada}). Deseja adiar o início e reajustar os próximos ciclos para hoje?`,
        [
          { text: 'Não, seguir normal', style: 'cancel', onPress: openPicker },
          { text: 'Sim, atualizar para hoje', onPress: salvarMudancaDataRecalculada },
        ]
      );
      return;
    }

    openPicker();
  };

  const handleDeleteTreatment = (id: string | number) => {
    Alert.alert(
      'Excluir Medicamento',
      'Tem certeza que deseja excluir este tratamento? Todo o histórico de doses será perdido e isso não pode ser desfeito.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTreatment(id);
              loadData();
            } catch (error) {
              console.log('Erro ao excluir:', error);
              Alert.alert('Erro', 'Não foi possível excluir o medicamento.');
            }
          },
        },
      ]
    );
  };

  const handleToggleDose = (index: number) => {
    if (index === 0 && !dosesList[0].time) return;

    const newDoses = [...dosesList];
    const isNowTaken = !newDoses[index].taken;
    newDoses[index].taken = isNowTaken;

    if (isNowTaken) {
      newDoses[index].time = new Date().toISOString();
    } else {
      newDoses[index].time = null;

      if (index === 0) {
        for (let i = 1; i < newDoses.length; i++) {
          if (!newDoses[i].taken) {
            newDoses[i].time = null;
          }
        }
      }
    }

    setDosesList(newDoses);
    saveDosesToDb(newDoses);
  };

  const handleTimePicked = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selectedDate && event.type !== 'dismissed') {
      const newDoses = [...dosesList];

      newDoses[0].taken = true;
      newDoses[0].time = selectedDate.toISOString();

      const freqHoras = Number(selectedCard.frequencia_horas || 24);

      for (let i = 1; i < newDoses.length; i++) {
        if (!newDoses[i].taken) {
          const nextTime = new Date(selectedDate.getTime() + i * freqHoras * 60 * 60 * 1000);
          newDoses[i].time = nextTime.toISOString();
        }
      }

      setDosesList(newDoses);
      saveDosesToDb(newDoses);
    } else if (Platform.OS === 'ios' && event.type === 'dismissed') {
      setShowTimePicker(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView style={[styles.container, { paddingHorizontal: 0 }]} edges={['top']}>
        <View style={[styles.homeHeaderWrapper, { paddingHorizontal: Spacing.lg }]}>
          <HomeHeader />
        </View>

        <LinearGradient
          colors={['#FF7A00', '#E52E71', '#5B51D8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradientHeader,
            {
              borderRadius: 0,
              marginHorizontal: 0,
              marginTop: 0,
              paddingHorizontal: Spacing.lg,
              paddingVertical: Spacing.lg,
            },
          ]}
        >
          <View style={styles.headerTopRow}>
            <TouchableOpacity onPress={() => router.back()}>
              <Feather name="arrow-left" size={IconSize.lg} color={Colors.white} />
            </TouchableOpacity>

            <Button
              title="Adicionar"
              onPress={() =>
                router.push({
                  pathname: '/shared/pets/[petId]/treatments/add-treatment',
                  params: {
                    petId: String(petId),
                    petName: fetchedPetName,
                  },
                })
              }
              variant="whiteOutline"
              size="sm"
              leftIcon={<Feather name="plus" size={16} color={Colors.orangeMedium} />}
              fullWidth={false}
            />
          </View>

          <View style={styles.headerTitleRow}>
            <MaterialCommunityIcons
              name="pill"
              size={IconSize.lg}
              color={Colors.white}
              style={styles.pillIcon}
            />
            <Text style={styles.headerTitle}>Medicamentos</Text>
          </View>
          <Text style={styles.headerSubtitle}>{fetchedPetName}</Text>
        </LinearGradient>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={Colors.pinkMedium}
            style={{ marginTop: Spacing.xxl }}
          />
        ) : (
          <FlatList
            data={treatments}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[styles.listContainer, { paddingHorizontal: Spacing.lg }]}
            renderItem={({ item }) => {
              const userRoleFormatado = user?.perfil === 'veterinario' ? 'Veterinário' : 'Tutor';
              const prescritor =
                item.rawTreatment?.prescrito_por ||
                (item.rawTreatment?.veterinario_id ? 'Veterinário' : 'Tutor');
              const isOwner = prescritor === userRoleFormatado;

              return (
                <MedicationCard
                  data={item}
                  canModify={isOwner}
                  onPress={() => handleOpenModal(item)}
                  onEdit={() => {
                    router.push({
                      pathname: '/shared/pets/[petId]/treatments/add-treatment',
                      params: {
                        petId: String(petId),
                        petName: fetchedPetName,
                        treatmentId: String(item.rawTreatment.id),
                        initialData: JSON.stringify(item),
                      },
                    });
                  }}
                  onDelete={() => handleDeleteTreatment(item.rawTreatment.id)}
                />
              );
            }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text
                style={{
                  fontFamily: 'Nunito_600SemiBold',
                  textAlign: 'center',
                  color: Colors.textMuted,
                  marginTop: 40,
                }}
              >
                Nenhum medicamento registrado ainda.
              </Text>
            }
          />
        )}

        <Modal visible={isModalVisible} transparent animationType="slide">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
            <View
              style={{
                backgroundColor: Colors.white,
                padding: 20,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                maxHeight: '80%',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <Text style={styles.modalTitle}>
                  {selectedCard?.medicamento}{' '}
                  {!selectedCard?.rawTreatment?.data_fim
                    ? '(Semanal)'
                    : `- Ciclo ${selectedCard?.cycleIndex}`}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    loadData();
                  }}
                  hitSlop={15}
                >
                  <Feather name="x" size={24} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {dosesList.map((dose, i) => {
                  let timeString = 'Pendente';
                  if (dose.time) {
                    const d = new Date(dose.time);
                    timeString = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1)
                      .toString()
                      .padStart(2, '0')} às ${d.getHours().toString().padStart(2, '0')}:${d
                      .getMinutes()
                      .toString()
                      .padStart(2, '0')}`;
                  }

                  return (
                    <TouchableOpacity
                      key={i}
                      onPress={() => handleToggleDose(i)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: 15,
                        borderBottomWidth: 1,
                        borderBottomColor: Colors.border,
                      }}
                    >
                      <View
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          borderWidth: 2,
                          borderColor: dose.taken ? Colors.pinkMedium : Colors.textMuted,
                          backgroundColor: dose.taken ? Colors.pinkMedium : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 15,
                        }}
                      >
                        {dose.taken && <Feather name="check" size={16} color="white" />}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 16,
                            fontFamily: 'Nunito_800ExtraBold',
                            color: dose.taken ? Colors.textMuted : Colors.black,
                            textDecorationLine: dose.taken ? 'line-through' : 'none',
                          }}
                        >
                          Dose {i + 1}
                        </Text>

                        {(dose.time || i !== 0) && (
                          <Text
                            style={{
                              fontSize: 12,
                              color: dose.time ? Colors.pinkMedium : Colors.textMuted,
                              marginTop: 2,
                              fontFamily: 'Nunito_600SemiBold',
                            }}
                          >
                            {timeString}
                          </Text>
                        )}
                      </View>

                      {i === 0 && !dose.time && (
                        <TouchableOpacity
                          style={{
                            backgroundColor: Colors.blueMedium,
                            paddingHorizontal: 14,
                            paddingVertical: 8,
                            borderRadius: 8,
                            marginLeft: 10,
                          }}
                          onPress={handleTryStartFirstDose}
                        >
                          <Text
                            style={{
                              fontSize: 12,
                              color: 'white',
                              fontFamily: 'Nunito_800ExtraBold',
                            }}
                          >
                            Definir Horário
                          </Text>
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {showTimePicker &&
                (Platform.OS === 'ios' ? (
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      backgroundColor: '#ffffff',
                      padding: 20,
                      borderTopLeftRadius: 24,
                      borderTopRightRadius: 24,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: -4 },
                      shadowOpacity: 0.15,
                      shadowRadius: 10,
                      elevation: 10,
                      alignItems: 'center',
                      zIndex: 1000,
                    }}
                  >
                    <View
                      style={{
                        width: 40,
                        height: 4,
                        backgroundColor: '#E0E0E0',
                        borderRadius: 2,
                        marginBottom: 15,
                      }}
                    />
                    <Text
                      style={{
                        fontWeight: 'bold',
                        marginBottom: 10,
                        color: '#000000',
                        fontSize: Typography.md,
                        fontFamily: 'Nunito_800ExtraBold',
                      }}
                    >
                      Deslize para escolher a hora:
                    </Text>

                    <DateTimePicker
                      value={firstDoseDate}
                      mode="time"
                      is24Hour={true}
                      display="spinner"
                      themeVariant="light"
                      textColor="#000000"
                      style={{ height: 130, width: '100%' }}
                      onChange={(event, date) => {
                        if (date) setFirstDoseDate(date);
                      }}
                    />

                    <TouchableOpacity
                      style={{
                        marginTop: 10,
                        backgroundColor: Colors.pinkMedium,
                        paddingVertical: 14,
                        paddingHorizontal: 40,
                        borderRadius: Radius.md,
                        width: '100%',
                        alignItems: 'center',
                      }}
                      onPress={() => {
                        handleTimePicked({ type: 'set' }, firstDoseDate);
                        setShowTimePicker(false);
                      }}
                    >
                      <Text
                        style={{
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: Typography.md,
                          fontFamily: 'Nunito_800ExtraBold',
                        }}
                      >
                        Confirmar Horário
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <DateTimePicker
                    value={firstDoseDate}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={(event, date) => {
                      handleTimePicked(event, date);
                    }}
                  />
                ))}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  gradientHeader: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  pillIcon: { marginRight: Spacing.sm, transform: [{ rotate: '45deg' }] },
  headerTitle: {
    color: Colors.white,
    fontSize: Typography.xxl,
    fontFamily: 'Nunito_800ExtraBold',
  },
  headerSubtitle: {
    color: Colors.white,
    fontSize: Typography.sm,
    fontFamily: 'Nunito_600SemiBold',
    marginTop: Spacing.xs,
  },
  listContainer: { padding: Spacing.xl },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Nunito_800ExtraBold',
    color: Colors.black,
    flex: 1,
  },
  homeHeaderWrapper: {
    backgroundColor: Colors.white,
    paddingBottom: Spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});