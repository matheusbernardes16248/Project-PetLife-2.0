import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TextInput,
  Pressable,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, Stack, useFocusEffect } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HomeHeader } from '@/components/home-header';
import { UserContext } from '@/contexts/userContext';
import { ArrowLeft, Calendar, Clock } from '@/lib/lucide';
import { Colors, Radius, Spacing, Typography, FontFamily } from '@/constants/theme';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TIPOS_EVENTO,
  atualizarEvento,
  buscarEvento,
  buscarPetsDoTutor,
  chaveDoTipo,
  criarEvento,
  formatarData,
  formatarHora,
  lerDataHora,
  montarDataHora,
  nomeDoTipo,
  type EventoRotinaPayload,
  type PetDoTutor,
} from '@/lib/agendaApi';

const TIPOS = TIPOS_EVENTO;
const RECORRENCIAS = ['Sem recorrência', 'Diário', 'Semanal', 'Quinzenal', 'Mensal'];

type Pet = PetDoTutor;

// Usa o horário do celular (antes usava UTC e, à noite, podia cair no dia seguinte).
function formatDateBrInput(date: Date) {
  return formatarData(date);
}

function formatDateMask(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

function formatTimeMask(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
}

function getDatePickerValue(dateValue: string) {
  const parts = String(dateValue).split('/');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

// A API devolve a data em UTC; aqui vira o horário do celular.
function extractDateFromIso(iso: string) {
  if (!iso) return '';
  const date = lerDataHora(iso);
  return Number.isNaN(date.getTime()) ? '' : formatarData(date);
}

function extractTimeFromIso(iso: string) {
  if (!iso) return '';
  const date = lerDataHora(iso);
  return Number.isNaN(date.getTime()) ? '' : formatarHora(date);
}

function extractRecorrencia(recorrente?: boolean, intervalo?: number | null) {
  if (!recorrente || !intervalo) return 'Sem recorrência';
  if (intervalo === 1) return 'Diário';
  if (intervalo === 7) return 'Semanal';
  if (intervalo === 15) return 'Quinzenal';
  if (intervalo === 30) return 'Mensal';
  return 'Sem recorrência';
}

function validarData(data: string): boolean {
  const parts = data.split('/');
  if (parts.length !== 3) return false;
  const [dia, mes, ano] = parts.map(Number);
  if (mes < 1 || mes > 12) return false;
  if (dia < 1 || dia > 31) return false;
  const date = new Date(ano, mes - 1, dia);
  return (
    date.getFullYear() === ano &&
    date.getMonth() === mes - 1 &&
    date.getDate() === dia
  );
}

function validarHora(hora: string): boolean {
  if (!hora) return true;
  const parts = hora.split(':');
  if (parts.length !== 2) return false;
  const [h, m] = parts.map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

function resetForm(
  setTitulo: (v: string) => void,
  setData: (v: string) => void,
  setHora: (v: string) => void,
  setTipo: (v: string) => void,
  setRecorrencia: (v: string) => void,
  setPetSelecionado: (v: null) => void,
  setDateTouched: (v: boolean) => void,
) {
  setTitulo('');
  setData('');
  setHora('');
  setTipo('Lembrete');
  setRecorrencia('Sem recorrência');
  setPetSelecionado(null);
  setDateTouched(false);
}

const AddCalendarioScreen = () => {
  const router = useRouter();
  const { user } = useContext(UserContext);
  const { eventoId } = useLocalSearchParams<{ eventoId?: string }>();

  const isEditMode = !!eventoId;

  const [titulo, setTitulo] = useState('');
  const [data, setData] = useState('');
  const [hora, setHora] = useState('');
  const [tipo, setTipo] = useState('Lembrete');
  const [recorrencia, setRecorrencia] = useState('Sem recorrência');
  const [saving, setSaving] = useState(false);
  // Status original do evento: a API substitui o status ao editar, então mandamos o mesmo de volta.
  const [statusOriginal, setStatusOriginal] = useState('agendado');

  const [pets, setPets] = useState<Pet[]>([]);
  const [petSelecionado, setPetSelecionado] = useState<Pet | null>(null);

  const [showPetDropdown, setShowPetDropdown] = useState(false);
  const [showTipoDropdown, setShowTipoDropdown] = useState(false);
  const [showRecorrenciaDropdown, setShowRecorrenciaDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateTouched, setDateTouched] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const buscarPets = async () => {
        try {
          setPets(await buscarPetsDoTutor());
        } catch {
          console.log('Erro ao buscar pets');
        }
      };
      buscarPets();
    }, [user?.id])
  );

  useEffect(() => {
    if (!isEditMode) {
      resetForm(setTitulo, setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
      setStatusOriginal('agendado');
      return;
    }

    const carregarEvento = async () => {
      try {
        const evento = await buscarEvento(String(eventoId));

        // Eventos criados na web não têm título: usa o nome do tipo.
        setTitulo(evento.observacoes?.trim() || nomeDoTipo(evento.tipo));
        setTipo(nomeDoTipo(evento.tipo));
        setData(extractDateFromIso(evento.dataHora));
        setHora(extractTimeFromIso(evento.dataHora));
        setRecorrencia(extractRecorrencia(evento.recorrente, evento.intervaloDias));
        setStatusOriginal(evento.status || 'agendado');
        setDateTouched(true);

        if (evento.petId) {
          const lista = await buscarPetsDoTutor();
          setPetSelecionado(lista.find((p) => p.id === evento.petId) ?? null);
        } else {
          setPetSelecionado(null);
        }
      } catch {
        Alert.alert('Erro', 'Não foi possível carregar o evento para edição.');
      }
    };

    carregarEvento();
  }, [isEditMode, eventoId]);

  const canSubmit = titulo.trim().length > 0 && data.trim().length >= 10;

  const closeAllDropdowns = () => {
    setShowPetDropdown(false);
    setShowTipoDropdown(false);
    setShowRecorrenciaDropdown(false);
  };

  // Formato da API (mesmo que a web usa):
  // tipo = categoria em minúsculo, observacoes = título digitado,
  // dataHora no horário de Brasília sem fuso (o backend converte para UTC).
  const buildEvento = (): EventoRotinaPayload => ({
    petId: petSelecionado ? petSelecionado.id : '',
    tipo: chaveDoTipo(tipo),
    observacoes: titulo.trim(),
    dataHora: montarDataHora(data, hora),
    recorrente: recorrencia !== 'Sem recorrência',
    intervaloDias:
      recorrencia === 'Diário' ? 1
      : recorrencia === 'Semanal' ? 7
      : recorrencia === 'Quinzenal' ? 15
      : recorrencia === 'Mensal' ? 30
      : null,
    status: isEditMode ? statusOriginal : 'agendado',
  });

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);

    if (!titulo.trim()) {
      setSaving(false);
      Alert.alert('Campo obrigatório', 'Informe um título para o evento.');
      return;
    }
    if (!data.trim()) {
      setSaving(false);
      Alert.alert('Campo obrigatório', 'Informe a data do evento.');
      return;
    }
    const parts = data.split('/');
    if (parts.length !== 3 || parts[2].length !== 4) {
      setSaving(false);
      Alert.alert('Data inválida', 'Preencha a data no formato DD/MM/AAAA.');
      return;
    }
    if (!validarData(data)) {
      setSaving(false);
      Alert.alert('Data inválida', 'Verifique se a data existe no calendário.');
      return;
    }
    if (hora && !validarHora(hora)) {
      setSaving(false);
      Alert.alert('Hora inválida', 'Informe um horário válido entre 00:00 e 23:59.');
      return;
    }

    try {
      if (isEditMode) {
        await atualizarEvento(String(eventoId), buildEvento());

        Alert.alert('Sucesso', 'Evento atualizado com sucesso!', [
          { text: 'OK', onPress: () => router.push('/(tabs)/calendar') },
        ]);
      } else {
        await criarEvento(buildEvento());

        Alert.alert('Sucesso', 'Evento salvo com sucesso!', [
          {
            text: 'OK',
            onPress: () => {
              resetForm(setTitulo, setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
              router.push('/(tabs)/calendar');
            },
          },
        ]);
      }
    } catch (error) {
      console.log('ERRO REAL:', error);
      Alert.alert('Erro', 'Não foi possível salvar o evento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>
          <HomeHeader />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.container}>
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <Pressable style={styles.backButton} onPress={() => {
                  resetForm(setTitulo, setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
                  router.push('/(tabs)/calendar');
                }}>
                  <ArrowLeft size={20} color="black" />
                </Pressable>
              </View>

              <View>
                <View style={styles.titleRow}>
                  <Text style={styles.headerTitle}>
                    {isEditMode ? 'Editar Evento' : 'Novo Evento'}
                  </Text>
                </View>
                <Text style={styles.headerSubtitle}>Calendário de rotina</Text>
              </View>
            </View>

            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Título */}
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Título</Text>
                  <TextInput
                    placeholder="Ex: Banho e Tosa"
                    placeholderTextColor={Colors.textLight}
                    style={styles.input}
                    value={titulo}
                    onChangeText={setTitulo}
                    autoCapitalize="sentences"
                  />
                </CardContent>
              </Card>

              {/* Pet */}
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Pet (opcional)</Text>
                  <View style={styles.selectWrapper}>
                    <Pressable
                      style={styles.selectField}
                      onPress={() => { closeAllDropdowns(); setShowPetDropdown((p) => !p); }}
                    >
                      <Text style={[styles.selectFieldText, !petSelecionado && styles.selectPlaceholderText]}>
                        {petSelecionado ? `${petSelecionado.nome} • ${petSelecionado.especie}` : 'Selecione um pet'}
                      </Text>
                      <Text style={styles.selectArrow}>{showPetDropdown ? '▲' : '▼'}</Text>
                    </Pressable>

                    {showPetDropdown && (
                      <View style={styles.dropdown}>
                        <Pressable
                          style={styles.dropdownItem}
                          onPress={() => { setPetSelecionado(null); setShowPetDropdown(false); }}
                        >
                          <Text style={styles.selectPlaceholderText}>Nenhum pet</Text>
                        </Pressable>

                        {pets.length === 0 && (
                          <Text style={[styles.selectPlaceholderText, { padding: Spacing.md }]}>
                            Nenhum pet encontrado
                          </Text>
                        )}

                        {pets.map((item) => {
                          const selected = petSelecionado?.id === item.id;
                          return (
                            <Pressable
                              key={item.id}
                              style={[styles.dropdownItem, selected && styles.dropdownItemSelected]}
                              onPress={() => { setPetSelecionado(item); setShowPetDropdown(false); }}
                            >
                              <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}>
                                {item.nome} • {item.especie}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>
                </CardContent>
              </Card>

              {/* Data e Hora */}
              <View style={styles.row}>
                <Card style={styles.halfCard}>
                  <CardContent style={styles.sectionContent}>
                    <Text style={styles.label}>Data</Text>
                    <View style={styles.inputWithIcon}>
                      <TextInput
                        placeholder="DD/MM/AAAA"
                        placeholderTextColor={Colors.textLight}
                        style={styles.inputWithIconField}
                        value={data}
                        onChangeText={(text) => { setDateTouched(true); setData(formatDateMask(text)); }}
                        onFocus={() => setDateTouched(true)}
                        keyboardType="numeric"
                        maxLength={10}
                      />
                      <Pressable onPress={() => setShowDatePicker(true)} style={styles.inputIconButton}>
                        <Calendar size={18} color={Colors.textMuted} />
                      </Pressable>
                    </View>
                  </CardContent>
                </Card>

                <Card style={styles.halfCard}>
                  <CardContent style={styles.sectionContent}>
                    <Text style={styles.label}>Horário</Text>
                    <View style={styles.inputWithIcon}>
                      <TextInput
                        placeholder="HH:mm"
                        placeholderTextColor={Colors.textLight}
                        style={styles.inputWithIconField}
                        value={hora}
                        onChangeText={(text) => setHora(formatTimeMask(text))}
                        keyboardType="numeric"
                        maxLength={5}
                      />
                      <Pressable onPress={() => setShowTimePicker(true)} style={styles.inputIconButton}>
                        <Clock size={18} color={Colors.textMuted} />
                      </Pressable>
                    </View>
                  </CardContent>
                </Card>
              </View>

              {/* Tipo */}
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Tipo</Text>
                  <View style={styles.selectWrapper}>
                    <Pressable
                      style={styles.selectField}
                      onPress={() => { closeAllDropdowns(); setShowTipoDropdown((p) => !p); }}
                    >
                      <Text style={styles.selectFieldText}>{tipo}</Text>
                      <Text style={styles.selectArrow}>{showTipoDropdown ? '▲' : '▼'}</Text>
                    </Pressable>

                    {showTipoDropdown && (
                      <View style={styles.dropdown}>
                        {TIPOS.map((item) => {
                          const selected = tipo === item;
                          return (
                            <Pressable
                              key={item}
                              style={[styles.dropdownItem, selected && styles.dropdownItemSelected]}
                              onPress={() => { setTipo(item); setShowTipoDropdown(false); }}
                            >
                              <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}>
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

              {/* Recorrência */}
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Recorrência (opcional)</Text>
                  <View style={styles.selectWrapper}>
                    <Pressable
                      style={styles.selectField}
                      onPress={() => { closeAllDropdowns(); setShowRecorrenciaDropdown((p) => !p); }}
                    >
                      <Text style={styles.selectFieldText}>{recorrencia}</Text>
                      <Text style={styles.selectArrow}>{showRecorrenciaDropdown ? '▲' : '▼'}</Text>
                    </Pressable>

                    {showRecorrenciaDropdown && (
                      <View style={styles.dropdown}>
                        {RECORRENCIAS.map((item) => {
                          const selected = recorrencia === item;
                          return (
                            <Pressable
                              key={item}
                              style={[styles.dropdownItem, selected && styles.dropdownItemSelected]}
                              onPress={() => { setRecorrencia(item); setShowRecorrenciaDropdown(false); }}
                            >
                              <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}>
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

              {/* Botões */}
              <View style={styles.actions}>
                <View style={styles.actionItem}>
                  <Button
                    title="Cancelar"
                    onPress={() => {
                      resetForm(setTitulo, setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
                      router.push('/(tabs)/calendar');
                    }}
                    variant="outline"
                    size="sm"
                  />
                </View>

                <View style={styles.actionItem}>
                  <Button
                    title={saving ? 'Salvando...' : isEditMode ? 'Atualizar' : 'Salvar Evento'}
                    onPress={handleSave}
                    variant="default"
                    size="sm"
                    fullWidth={false}
                    disabled={!canSubmit || saving}
                    style={{ backgroundColor: saving ? Colors.textMuted : Colors.blueMedium }}
                    textStyle={{ color: Colors.white }}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>

        {showDatePicker && Platform.OS !== 'web' && (
          <DateTimePicker
            value={getDatePickerValue(data)}
            mode="date"
            display="calendar"
            onChange={(event, selectedDate) => {
              if (Platform.OS === 'android') setShowDatePicker(false);
              if (selectedDate) {
                setData(formatDateBrInput(selectedDate));
                setDateTouched(true);
              }
            }}
          />
        )}

        {showTimePicker && Platform.OS !== 'web' && (
          <DateTimePicker
            value={(() => {
              const [h, m] = hora.split(':');
              const d = new Date();
              d.setHours(Number(h) || 0, Number(m) || 0, 0);
              return d;
            })()}
            mode="time"
            display="default"
            onChange={(event, selectedDate) => {
              if (Platform.OS === 'android') setShowTimePicker(false);
              if (selectedDate) {
                const h = String(selectedDate.getHours()).padStart(2, '0');
                const m = String(selectedDate.getMinutes()).padStart(2, '0');
                setHora(`${h}:${m}`);
              }
            }}
          />
        )}
      </SafeAreaView>
    </>
  );
};

export default AddCalendarioScreen;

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
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  backButton: {
    height: 40,
    width: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    backgroundColor: Colors.white,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.danger,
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
    flexDirection: 'row',
    alignItems: 'center',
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectWrapper: {
    position: 'relative',
  },
  selectField: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    overflow: 'hidden',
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
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  halfCard: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  actionItem: {
    flex: 1,
  },
});