import React, { useState, useEffect, useCallback } from 'react';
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
import { useLocalSearchParams, Stack, useFocusEffect } from 'expo-router';
import { useNavegacaoAgenda } from '@/hooks/useNavegacaoAgenda';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HomeHeader } from '@/components/home-header';
import { ArrowLeft, Calendar, Clock } from '@/lib/lucide';
import { Colors, Radius, Spacing, Typography, FontFamily } from '@/constants/theme';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUsuarioLogado } from '@/hooks/useUsuarioLogado';
import {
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
  obterIdUsuario,
  type EventoRotinaPayload,
  type PetDoTutor,
} from '@/lib/agendaApi';
import {
  STATUS_CONSULTA_LABEL,
  STATUS_VACINA_LABEL,
  TIPOS_DE_CONSULTA,
  agendarVacina,
  amanhaIso,
  atualizarConsulta,
  atualizarVacina,
  brParaIso,
  buscarConsulta,
  buscarVacina,
  buscarVeterinariosDosPets,
  consultaSomenteLeitura,
  criarConsulta,
  dataDaVacina,
  hojeIso,
  isoParaBr,
  mensagemDeErro,
  statusPermitidos,
  vacinaEstaAgendada,
  vacinaSomenteLeitura,
  type Consulta,
  type StatusConsulta,
  type Vacina,
  type VeterinariosPorPet,
} from '@/lib/agendaSaudeApi';

// Tela de Novo/Editar evento da Agenda.
// Além da rotina (vermífugo, tosa...), agenda Consulta e Vacina igual à Agenda da web:
// consultas e vacinas são as mesmas do prontuário (/api/consultas e /api/vaccines).

// Tipos iguais aos do "Novo agendamento" da web (mesma ordem).
// Consulta e Vacina só aparecem ao criar; na edição o tipo já vem definido.
const TIPOS_NOVO = ['Vacina', 'Vermífugo', 'Antipulgas', 'Consulta', 'Tosa'];
// Na edição de rotina: só os tipos de rotina da web.
const TIPOS_ROTINA = ['Vermífugo', 'Antipulgas', 'Tosa'];
const TIPO_PADRAO = 'Vermífugo';
// Status da rotina, iguais aos da web.
const STATUS_DA_ROTINA = [
  { valor: 'agendado', rotulo: 'Agendado' },
  { valor: 'concluido', rotulo: 'Concluído' },
  { valor: 'cancelado', rotulo: 'Cancelado' },
];
const RECORRENCIAS = ['Sem recorrência', 'Diário', 'Semanal', 'Quinzenal', 'Mensal'];

type Pet = PetDoTutor;
type Origem = 'rotina' | 'consulta' | 'vacina';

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
  setData: (v: string) => void,
  setHora: (v: string) => void,
  setTipo: (v: string) => void,
  setRecorrencia: (v: string) => void,
  setPetSelecionado: (v: null) => void,
  setDateTouched: (v: boolean) => void,
) {
  setData('');
  setHora('');
  setTipo(TIPO_PADRAO);
  setRecorrencia('Sem recorrência');
  setPetSelecionado(null);
  setDateTouched(false);
}

/** Campo de escolha (lista que abre ao tocar), no mesmo visual dos outros do formulário. */
function Seletor({
  label,
  valor,
  placeholder,
  aberto,
  aoAbrir,
  opcoes,
  aoEscolher,
  bloqueado,
}: {
  label: string;
  valor: string;
  placeholder?: string;
  aberto: boolean;
  aoAbrir: () => void;
  opcoes: { valor: string; rotulo: string }[];
  aoEscolher: (valor: string) => void;
  bloqueado?: boolean;
}) {
  const atual = opcoes.find((o) => o.valor === valor);
  return (
    <Card>
      <CardContent style={styles.sectionContent}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.selectWrapper}>
          <Pressable
            style={[styles.selectField, bloqueado && styles.campoBloqueado]}
            onPress={() => { if (!bloqueado) aoAbrir(); }}
            accessibilityLabel={label}
          >
            <Text style={[styles.selectFieldText, !atual && styles.selectPlaceholderText]}>
              {atual ? atual.rotulo : placeholder ?? 'Selecione'}
            </Text>
            {!bloqueado && <Text style={styles.selectArrow}>{aberto ? '▲' : '▼'}</Text>}
          </Pressable>

          {aberto && !bloqueado && (
            <View style={styles.dropdown}>
              {opcoes.map((o) => {
                const selected = o.valor === valor;
                return (
                  <Pressable
                    key={o.valor || 'vazio'}
                    style={[styles.dropdownItem, selected && styles.dropdownItemSelected]}
                    onPress={() => aoEscolher(o.valor)}
                  >
                    <Text style={[styles.dropdownItemText, selected && styles.dropdownItemTextSelected]}>
                      {o.rotulo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </CardContent>
    </Card>
  );
}

/** Campo de texto simples dentro de um Card. */
function CampoTexto({
  label,
  valor,
  aoMudar,
  placeholder,
  bloqueado,
  multiline,
  teclado,
}: {
  label: string;
  valor: string;
  aoMudar: (v: string) => void;
  placeholder?: string;
  bloqueado?: boolean;
  multiline?: boolean;
  teclado?: 'default' | 'numeric' | 'decimal-pad';
}) {
  return (
    <Card>
      <CardContent style={styles.sectionContent}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={Colors.textLight}
          style={[styles.input, multiline && styles.textArea, bloqueado && styles.campoBloqueado]}
          value={valor}
          onChangeText={aoMudar}
          editable={!bloqueado}
          multiline={multiline}
          keyboardType={teclado ?? 'default'}
          accessibilityLabel={label}
        />
      </CardContent>
    </Card>
  );
}

const AddCalendarioScreen = () => {
  const navegar = useNavegacaoAgenda();
  // Usuário do login novo (useAuth), com o UserContext antigo como reserva.
  const { id: idDoUsuario } = useUsuarioLogado();
  const { eventoId, consultaId, vacinaId } = useLocalSearchParams<{
    eventoId?: string;
    consultaId?: string;
    vacinaId?: string;
  }>();

  const isEditMode = !!(eventoId || consultaId || vacinaId);

  const [data, setData] = useState('');
  const [hora, setHora] = useState('');
  const [tipo, setTipo] = useState(TIPO_PADRAO);
  const [recorrencia, setRecorrencia] = useState('Sem recorrência');
  const [saving, setSaving] = useState(false);
  // Status original do evento: a API substitui o status ao editar, então mandamos o mesmo de volta.
  // Status da rotina (Agendado, Concluído, Cancelado), como na web.
  const [statusOriginal, setStatusOriginal] = useState('agendado');
  // Data do item ao abrir a edição: se não mudar, um item antigo pode ser salvo.
  const [dataOriginal, setDataOriginal] = useState('');

  const [pets, setPets] = useState<Pet[]>([]);
  const [petSelecionado, setPetSelecionado] = useState<Pet | null>(null);

  // ---- Consulta e vacina (iguais à Agenda da web) ----
  const [userId, setUserId] = useState<string | null>(null);
  const [veterinarios, setVeterinarios] = useState<VeterinariosPorPet>({});
  const [veterinarioId, setVeterinarioId] = useState('');
  const [consultaOriginal, setConsultaOriginal] = useState<Consulta | null>(null);
  const [vacinaOriginal, setVacinaOriginal] = useState<Vacina | null>(null);
  const [tipoConsulta, setTipoConsulta] = useState('Rotina');
  const [statusConsulta, setStatusConsulta] = useState<StatusConsulta>('SOLICITADA');
  const [clinica, setClinica] = useState('');
  const [motivo, setMotivo] = useState('');
  const [valor, setValor] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [nomeVacina, setNomeVacina] = useState('');
  const [dataProximaDose, setDataProximaDose] = useState('');
  const [lote, setLote] = useState('');
  const [fabricante, setFabricante] = useState('');

  const [showPetDropdown, setShowPetDropdown] = useState(false);
  const [showTipoDropdown, setShowTipoDropdown] = useState(false);
  const [showRecorrenciaDropdown, setShowRecorrenciaDropdown] = useState(false);
  const [aberto, setAberto] = useState<'' | 'vet' | 'tipoConsulta' | 'status' | 'statusRotina'>('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  // Só o setter é usado (marca que a data foi mexida); o valor não é lido.
  const [, setDateTouched] = useState(false);

  // De onde vem o item: na edição, pela rota; ao criar, pelo tipo escolhido.
  const origem: Origem = consultaId
    ? 'consulta'
    : vacinaId
      ? 'vacina'
      : eventoId
        ? 'rotina'
        : tipo === 'Consulta'
          ? 'consulta'
          : tipo === 'Vacina'
            ? 'vacina'
            : 'rotina';

  // Vacina já aplicada (registrada pelo tutor) usa os campos do prontuário;
  // vacina nova ou agendada usa o formulário simples (vacina, data e horário).
  const vacinaAplicada = !!vacinaOriginal && !vacinaEstaAgendada(vacinaOriginal);

  // O tutor só vê: consulta registrada por outra pessoa, vacina do vet ou vacina agendada.
  const somenteLeitura =
    (!!consultaOriginal && consultaSomenteLeitura(consultaOriginal, userId)) ||
    (!!vacinaOriginal && vacinaSomenteLeitura(vacinaOriginal));

  useFocusEffect(
    useCallback(() => {
      const buscarDados = async () => {
        try {
          setPets(await buscarPetsDoTutor());
        } catch {
          console.log('Erro ao buscar pets');
        }
        // Se não der para saber os veterinários, o formulário continua funcionando.
        buscarVeterinariosDosPets().then(setVeterinarios).catch(() => setVeterinarios({}));
        setUserId(await obterIdUsuario(idDoUsuario));
      };
      buscarDados();
      // Lista tudo o que o callback usa (exigência do React Compiler, que roda no lint).
    }, [idDoUsuario, setPets, setVeterinarios, setUserId])
  );

  const limparConsultaVacina = () => {
    setConsultaOriginal(null);
    setVacinaOriginal(null);
    setVeterinarioId('');
    setTipoConsulta('Rotina');
    setStatusConsulta('SOLICITADA');
    setClinica('');
    setMotivo('');
    setValor('');
    setObservacoes('');
    setNomeVacina('');
    setDataProximaDose('');
    setLote('');
    setFabricante('');
    setAberto('');
  };

  // Ao trocar de item (novo evento, outro evento, consulta ou vacina), o formulário
  // começa limpo. Isso é feito durante a renderização, quando a rota muda (padrão
  // recomendado pelo React), e não dentro do useEffect (o React Compiler acusa erro).
  const chaveDaRota = `${eventoId ?? ''}|${consultaId ?? ''}|${vacinaId ?? ''}`;
  const [rotaAtual, setRotaAtual] = useState<string | null>(null);
  if (rotaAtual !== chaveDaRota) {
    setRotaAtual(chaveDaRota);
    limparConsultaVacina();
    resetForm(setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
    setStatusOriginal('agendado');
    setDataOriginal('');
  }

  // Na edição, carrega o item da API (os setState ficam depois do await).
  useEffect(() => {
    if (!isEditMode) return;

    const escolherPet = async (petId?: string | null) => {
      if (!petId) {
        setPetSelecionado(null);
        return;
      }
      const lista = await buscarPetsDoTutor();
      setPetSelecionado(lista.find((p) => p.id === petId) ?? null);
    };

    const carregar = async () => {
      try {
        if (consultaId) {
          const c = await buscarConsulta(String(consultaId));
          setConsultaOriginal(c);
          setTipo('Consulta');
          setData(isoParaBr(c.data));
          setDataOriginal(isoParaBr(c.data));
          setHora(c.hora ?? '');
          setVeterinarioId(c.veterinario_id ?? '');
          setTipoConsulta(c.tipo_atendimento || 'Rotina');
          setStatusConsulta(c.status);
          setClinica(c.clinica ?? '');
          setMotivo(c.motivo ?? '');
          setValor(c.valor === null || c.valor === undefined ? '' : String(c.valor));
          setObservacoes(c.observacoes ?? '');
          await escolherPet(c.pet_id);
          return;
        }

        if (vacinaId) {
          const v = await buscarVacina(String(vacinaId));
          setVacinaOriginal(v);
          setTipo('Vacina');
          setNomeVacina(v.tipo ?? '');
          setData(isoParaBr(dataDaVacina(v)));
          setDataOriginal(isoParaBr(dataDaVacina(v)));
          setHora(v.hora ?? '');
          setVeterinarioId(v.veterinario_id ?? '');
          setDataProximaDose(isoParaBr(v.data_proxima_dose));
          setLote(v.lote ?? '');
          setFabricante(v.fabricante ?? '');
          setObservacoes(v.observacoes ?? '');
          await escolherPet(v.pet_id);
          return;
        }

        const evento = await buscarEvento(String(eventoId));

        setObservacoes(evento.observacoes ?? '');
        setTipo(nomeDoTipo(evento.tipo));
        setData(extractDateFromIso(evento.dataHora));
        setDataOriginal(extractDateFromIso(evento.dataHora));
        setHora(extractTimeFromIso(evento.dataHora));
        setRecorrencia(extractRecorrencia(evento.recorrente, evento.intervaloDias));
        setStatusOriginal(evento.status || 'agendado');
        setDateTouched(true);
        await escolherPet(evento.petId);
      } catch {
        Alert.alert('Erro', 'Não foi possível carregar o item para edição.');
      }
    };

    carregar();
  }, [isEditMode, eventoId, consultaId, vacinaId]);

  // ---- Regras da consulta (iguais à web) ----
  const dataIsoAtual = validarData(data) ? brParaIso(data) : '';
  // Com um veterinário do PetLife escolhido, quem confirma é ele (o tutor é avisado).
  const vetConfirma = !!veterinarioId && consultaOriginal?.origem_registro !== 'VETERINARIO';
  const opcoesStatusConsulta = statusPermitidos(consultaOriginal, vetConfirma, dataIsoAtual);

  // Mudar data, hora ou vet de uma consulta confirmada pede nova confirmação.
  const remarcandoConfirmada =
    vetConfirma &&
    consultaOriginal?.status === 'CONFIRMADA' &&
    (dataIsoAtual !== consultaOriginal.data.split('T')[0] ||
      hora !== (consultaOriginal.hora ?? '') ||
      veterinarioId !== (consultaOriginal.veterinario_id ?? ''));

  const vetsDoPet = petSelecionado ? veterinarios[petSelecionado.id] ?? [] : [];
  // Mantém na lista o vet atual mesmo que o pet não esteja mais compartilhado com ele.
  const opcoesVeterinario = [
    { valor: '', rotulo: 'Sem veterinário do PetLife' },
    ...vetsDoPet.map((v) => ({ valor: v.id, rotulo: v.crmv ? `${v.nome} • CRMV ${v.crmv}` : v.nome })),
    ...(veterinarioId && !vetsDoPet.some((v) => v.id === veterinarioId)
      ? [{ valor: veterinarioId, rotulo: 'Veterinário atual' }]
      : []),
  ];

  const escolherVeterinario = (id: string) => {
    setVeterinarioId(id);
    setAberto('');
    const comVet = !!id && consultaOriginal?.origem_registro !== 'VETERINARIO';
    const permitidos = statusPermitidos(consultaOriginal, comVet, dataIsoAtual);
    if (!permitidos.includes(statusConsulta)) setStatusConsulta(permitidos[0]);
  };

  // Ao trocar o pet, se ele tem um único veterinário, já vem escolhido.
  const trocarPet = (pet: Pet | null) => {
    setPetSelecionado(pet);
    setShowPetDropdown(false);
    if (origem === 'rotina') return;
    const lista = pet ? veterinarios[pet.id] ?? [] : [];
    escolherVeterinario(lista.length === 1 ? lista[0].id : '');
  };

  const canSubmit = (() => {
    if (somenteLeitura) return false;
    if (origem === 'consulta') return !!petSelecionado && data.length >= 10 && hora.length === 5;
    if (origem === 'vacina') {
      if (vacinaAplicada) return nomeVacina.trim().length > 0 && data.length >= 10;
      return !!petSelecionado && nomeVacina.trim().length > 0 && data.length >= 10 && hora.length === 5;
    }
    return !!petSelecionado && data.trim().length >= 10;
  })();

  const closeAllDropdowns = () => {
    setShowPetDropdown(false);
    setShowTipoDropdown(false);
    setShowRecorrenciaDropdown(false);
    setAberto('');
  };

  // Formato da API (mesmo que a web usa):
  // tipo = categoria em minúsculo, observacoes = observações digitadas,
  // dataHora no horário de Brasília sem fuso (o backend converte para UTC).
  const buildEvento = (): EventoRotinaPayload => ({
    petId: petSelecionado ? petSelecionado.id : '',
    tipo: chaveDoTipo(tipo),
    observacoes: observacoes.trim(),
    dataHora: montarDataHora(data, hora),
    recorrente: recorrencia !== 'Sem recorrência',
    intervaloDias:
      recorrencia === 'Diário' ? 1
      : recorrencia === 'Semanal' ? 7
      : recorrencia === 'Quinzenal' ? 15
      : recorrencia === 'Mensal' ? 30
      : null,
    status: statusOriginal,
  });

  const salvarConsulta = async () => {
    const valorNumero = valor.trim() ? Number(valor.replace(',', '.')) : null;
    const dados = {
      clinica: clinica.trim() || null,
      data: brParaIso(data),
      hora: hora || null,
      tipo_atendimento: tipoConsulta,
      motivo: motivo.trim() || null,
      observacoes: observacoes.trim() || null,
      valor: valorNumero,
      status: statusConsulta,
    };
    if (consultaOriginal) {
      await atualizarConsulta(consultaOriginal.id, {
        ...dados,
        veterinario_id: veterinarioId,
        solicitante_id: userId,
      });
      return;
    }
    await criarConsulta({
      ...dados,
      pet_id: petSelecionado ? petSelecionado.id : '',
      autor_id: userId ?? '',
      tutor_id: userId,
      // Com o veterinário escolhido, ele recebe o aviso do pedido.
      veterinario_id: veterinarioId || null,
    });
  };

  const salvarVacina = async () => {
    // Vacina nova na Agenda: fica agendada para o futuro e o vet confirma.
    if (!vacinaOriginal) {
      await agendarVacina({
        pet_id: petSelecionado ? petSelecionado.id : '',
        tipo: nomeVacina.trim(),
        data: brParaIso(data),
        hora,
        veterinario_id: veterinarioId || null,
        observacoes: observacoes.trim() || null,
      });
      return;
    }
    // Vacina já aplicada registrada pelo tutor: campos do prontuário.
    await atualizarVacina(vacinaOriginal.id, {
      tipo: nomeVacina.trim(),
      data_aplicacao: brParaIso(data),
      data_proxima_dose: validarData(dataProximaDose) ? brParaIso(dataProximaDose) : null,
      lote: lote.trim() || null,
      fabricante: fabricante.trim() || null,
      observacoes: observacoes.trim() || null,
    });
  };

  const handleSave = async () => {
    if (saving || somenteLeitura) return;
    setSaving(true);

    const parar = (tituloAlerta: string, texto: string) => {
      setSaving(false);
      Alert.alert(tituloAlerta, texto);
    };

    // O pet é obrigatório, como na web.
    if (!petSelecionado && !vacinaAplicada) {
      return parar('Campo obrigatório', 'Escolha um pet.');
    }
    if (origem === 'vacina' && !nomeVacina.trim()) {
      return parar('Campo obrigatório', 'Informe o nome da vacina.');
    }
    if (!data.trim()) {
      return parar('Campo obrigatório', 'Informe a data.');
    }
    const parts = data.split('/');
    if (parts.length !== 3 || parts[2].length !== 4) {
      return parar('Data inválida', 'Preencha a data no formato DD/MM/AAAA.');
    }
    if (!validarData(data)) {
      return parar('Data inválida', 'Verifique se essa data existe.');
    }
    // Rotina e consulta: só de hoje em diante. Na edição, a data antiga pode ficar.
    const dataMudou = !isEditMode || data !== dataOriginal;
    if (origem !== 'vacina' && dataMudou && brParaIso(data) < hojeIso()) {
      return parar('Data inválida', 'Escolha uma data de hoje em diante.');
    }
    if (hora && !validarHora(hora)) {
      return parar('Hora inválida', 'Informe um horário válido entre 00:00 e 23:59.');
    }
    if ((origem === 'consulta' || (origem === 'vacina' && !vacinaAplicada)) && !hora) {
      return parar('Campo obrigatório', 'Escolha o horário.');
    }
    // Na Agenda, o tutor só agenda vacinas futuras (igual à web).
    if (origem === 'vacina' && !vacinaOriginal && brParaIso(data) < amanhaIso()) {
      return parar(
        'Data inválida',
        'Escolha uma data a partir de amanhã. Vacinas já tomadas são registradas no prontuário.',
      );
    }
    if (dataProximaDose && !validarData(dataProximaDose)) {
      return parar('Data inválida', 'Verifique a data da próxima dose.');
    }
    if (origem === 'consulta' && valor.trim()) {
      const numero = Number(valor.replace(',', '.'));
      if (Number.isNaN(numero) || numero < 0) {
        return parar('Valor inválido', 'O valor não pode ser negativo.');
      }
    }

    const nome = origem === 'consulta' ? 'Consulta' : origem === 'vacina' ? 'Vacina' : 'Evento';
    try {
      if (origem === 'consulta') {
        await salvarConsulta();
      } else if (origem === 'vacina') {
        await salvarVacina();
      } else if (isEditMode) {
        await atualizarEvento(String(eventoId), buildEvento());
      } else {
        await criarEvento(buildEvento());
      }

      const mensagens = {
        Consulta: isEditMode ? 'Consulta atualizada com sucesso!' : 'Consulta solicitada com sucesso!',
        Vacina: isEditMode ? 'Vacina atualizada com sucesso!' : 'Vacina agendada com sucesso!',
        Evento: isEditMode ? 'Agendamento atualizado com sucesso!' : 'Agendamento salvo com sucesso!',
      };
      Alert.alert('Sucesso', mensagens[nome], [
        {
          text: 'OK',
          onPress: () => {
            if (!isEditMode) {
              resetForm(setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
              limparConsultaVacina();
            }
            navegar.abrirRotina();
          },
        },
      ]);
    } catch (error) {
      console.log('ERRO REAL:', error);
      Alert.alert('Erro', mensagemDeErro(error, 'Não foi possível salvar. Tente novamente.'));
    } finally {
      setSaving(false);
    }
  };

  const voltar = () => {
    resetForm(setData, setHora, setTipo, setRecorrencia, setPetSelecionado, setDateTouched);
    limparConsultaVacina();
    navegar.abrirRotina();
  };

  const tituloTela = (() => {
    if (origem === 'consulta') return somenteLeitura ? 'Consulta' : consultaOriginal ? 'Editar Consulta' : 'Nova Consulta';
    if (origem === 'vacina') return somenteLeitura ? 'Vacina' : vacinaOriginal ? 'Editar Vacina' : 'Agendar Vacina';
    return isEditMode ? 'Editar agendamento' : 'Novo agendamento';
  })();

  const avisoSomenteLeitura = (() => {
    if (!somenteLeitura) return '';
    if (consultaOriginal) return 'Esta consulta foi registrada por outra pessoa. Você pode só visualizar.';
    if (vacinaOriginal && vacinaOriginal.origem_registro !== 'TUTOR') {
      return 'Esta vacina foi registrada pelo veterinário. Você pode só visualizar.';
    }
    const status = vacinaOriginal?.status ? STATUS_VACINA_LABEL[vacinaOriginal.status] : '';
    return `Vacina agendada (${status}). O veterinário confirma e registra a aplicação.`;
  })();

  // Tipo: ao criar, todos; na edição de rotina, só os de rotina; consulta/vacina ficam fixas.
  // Um evento antigo de outro tipo (ex.: Banho) continua aparecendo na edição.
  const opcoesTipo = (isEditMode ? TIPOS_ROTINA : TIPOS_NOVO).map((t) => ({ valor: t, rotulo: t }));
  if (!opcoesTipo.some((o) => o.valor === tipo)) opcoesTipo.push({ valor: tipo, rotulo: tipo });
  const tipoBloqueado = origem !== 'rotina' && isEditMode;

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
                <Pressable style={styles.backButton} onPress={voltar} accessibilityLabel="Voltar">
                  <ArrowLeft size={20} color="black" />
                </Pressable>
              </View>

              <View>
                <View style={styles.titleRow}>
                  <Text style={styles.headerTitle}>{tituloTela}</Text>
                </View>
                <Text style={styles.headerSubtitle}>
                  {origem !== 'rotina'
                    ? 'Mesma do prontuário do pet'
                    : isEditMode
                      ? 'Altere os dados deste compromisso.'
                      : 'Adicione um novo compromisso para o seu pet.'}
                </Text>
              </View>
            </View>

            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {!!avisoSomenteLeitura && (
                <View style={styles.aviso}>
                  <Text style={styles.avisoTexto}>{avisoSomenteLeitura}</Text>
                </View>
              )}

              {/* Pet */}
              <Card>
                <CardContent style={styles.sectionContent}>
                  <Text style={styles.label}>Pet</Text>
                  <View style={styles.selectWrapper}>
                    <Pressable
                      style={[styles.selectField, (somenteLeitura || (isEditMode && origem !== 'rotina')) && styles.campoBloqueado]}
                      onPress={() => {
                        // Na edição de consulta/vacina o pet não muda (igual à web).
                        if (somenteLeitura || (isEditMode && origem !== 'rotina')) return;
                        const a = showPetDropdown;
                        closeAllDropdowns();
                        setShowPetDropdown(!a);
                      }}
                      accessibilityLabel="Pet"
                    >
                      <Text style={[styles.selectFieldText, !petSelecionado && styles.selectPlaceholderText]}>
                        {petSelecionado ? `${petSelecionado.nome} • ${petSelecionado.especie}` : 'Selecione um pet'}
                      </Text>
                      <Text style={styles.selectArrow}>{showPetDropdown ? '▲' : '▼'}</Text>
                    </Pressable>

                    {showPetDropdown && (
                      <View style={styles.dropdown}>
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
                              onPress={() => trocarPet(item)}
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

              {/* Tipo (define os campos do formulário) */}
              <Seletor
                label="Tipo"
                valor={tipo}
                aberto={showTipoDropdown}
                aoAbrir={() => { const a = showTipoDropdown; closeAllDropdowns(); setShowTipoDropdown(!a); }}
                opcoes={opcoesTipo}
                aoEscolher={(t) => { setTipo(t); setShowTipoDropdown(false); }}
                bloqueado={tipoBloqueado}
              />

              {/* Nome da vacina */}
              {origem === 'vacina' && (
                <CampoTexto
                  label="Vacina"
                  valor={nomeVacina}
                  aoMudar={setNomeVacina}
                  placeholder="Ex: V10, Antirrábica"
                  bloqueado={somenteLeitura}
                />
              )}

              {/* Veterinário (consulta e vacina nova/agendada) */}
              {(origem === 'consulta' || (origem === 'vacina' && !vacinaAplicada)) && (
                <Seletor
                  label="Veterinário"
                  valor={veterinarioId}
                  aberto={aberto === 'vet'}
                  aoAbrir={() => { const a = aberto === 'vet'; closeAllDropdowns(); setAberto(a ? '' : 'vet'); }}
                  opcoes={opcoesVeterinario}
                  aoEscolher={escolherVeterinario}
                  bloqueado={somenteLeitura || (origem === 'vacina' && !!vacinaOriginal)}
                />
              )}

              {/* Data e Hora */}
              <View style={styles.row}>
                <Card style={styles.halfCard}>
                  <CardContent style={styles.sectionContent}>
                    <Text style={styles.label}>{vacinaAplicada ? 'Aplicação' : 'Data'}</Text>
                    <View style={[styles.inputWithIcon, somenteLeitura && styles.campoBloqueado]}>
                      <TextInput
                        placeholder="DD/MM/AAAA"
                        placeholderTextColor={Colors.textLight}
                        style={styles.inputWithIconField}
                        value={data}
                        onChangeText={(text) => { setDateTouched(true); setData(formatDateMask(text)); }}
                        onFocus={() => setDateTouched(true)}
                        keyboardType="numeric"
                        maxLength={10}
                        editable={!somenteLeitura}
                        accessibilityLabel="Data"
                      />
                      {!somenteLeitura && (
                        <Pressable onPress={() => setShowDatePicker(true)} style={styles.inputIconButton}>
                          <Calendar size={18} color={Colors.textMuted} />
                        </Pressable>
                      )}
                    </View>
                  </CardContent>
                </Card>

                {!vacinaAplicada && (
                  <Card style={styles.halfCard}>
                    <CardContent style={styles.sectionContent}>
                      <Text style={styles.label}>Horário</Text>
                      <View style={[styles.inputWithIcon, somenteLeitura && styles.campoBloqueado]}>
                        <TextInput
                          placeholder="HH:mm"
                          placeholderTextColor={Colors.textLight}
                          style={styles.inputWithIconField}
                          value={hora}
                          onChangeText={(text) => setHora(formatTimeMask(text))}
                          keyboardType="numeric"
                          maxLength={5}
                          editable={!somenteLeitura}
                          accessibilityLabel="Horário"
                        />
                        {!somenteLeitura && (
                          <Pressable onPress={() => setShowTimePicker(true)} style={styles.inputIconButton}>
                            <Clock size={18} color={Colors.textMuted} />
                          </Pressable>
                        )}
                      </View>
                    </CardContent>
                  </Card>
                )}
              </View>

              {origem === 'vacina' && !vacinaOriginal && (
                <Text style={styles.dica}>
                  A vacina fica agendada a partir de amanhã e o veterinário confirma.
                  Vacinas já tomadas são registradas no prontuário.
                </Text>
              )}

              {/* Campos da consulta */}
              {origem === 'consulta' && (
                <>
                  <Seletor
                    label="Tipo de atendimento"
                    valor={tipoConsulta}
                    aberto={aberto === 'tipoConsulta'}
                    aoAbrir={() => { const a = aberto === 'tipoConsulta'; closeAllDropdowns(); setAberto(a ? '' : 'tipoConsulta'); }}
                    opcoes={(TIPOS_DE_CONSULTA.includes(tipoConsulta)
                      ? TIPOS_DE_CONSULTA
                      : [...TIPOS_DE_CONSULTA, tipoConsulta]
                    ).map((t) => ({ valor: t, rotulo: t }))}
                    aoEscolher={(t) => { setTipoConsulta(t); setAberto(''); }}
                    bloqueado={somenteLeitura}
                  />

                  <Seletor
                    label="Status"
                    valor={statusConsulta}
                    aberto={aberto === 'status'}
                    aoAbrir={() => { const a = aberto === 'status'; closeAllDropdowns(); setAberto(a ? '' : 'status'); }}
                    opcoes={(somenteLeitura || opcoesStatusConsulta.includes(statusConsulta)
                      ? somenteLeitura ? [statusConsulta] : opcoesStatusConsulta
                      : [...opcoesStatusConsulta, statusConsulta]
                    ).map((st) => ({ valor: st, rotulo: STATUS_CONSULTA_LABEL[st] }))}
                    aoEscolher={(st) => { setStatusConsulta(st as StatusConsulta); setAberto(''); }}
                    bloqueado={somenteLeitura}
                  />

                  {vetConfirma && !consultaOriginal && (
                    <Text style={styles.dica}>
                      O veterinário recebe o pedido e confirma a consulta. Você é avisado.
                    </Text>
                  )}
                  {remarcandoConfirmada && (
                    <View style={styles.aviso}>
                      <Text style={styles.avisoTexto}>
                        Mudar data, horário ou veterinário de uma consulta confirmada pede uma nova
                        confirmação do veterinário.
                      </Text>
                    </View>
                  )}

                  <CampoTexto label="Clínica (opcional)" valor={clinica} aoMudar={setClinica} bloqueado={somenteLeitura} />
                  <CampoTexto label="Motivo (opcional)" valor={motivo} aoMudar={setMotivo} bloqueado={somenteLeitura} />
                  <CampoTexto
                    label="Valor (opcional)"
                    valor={valor}
                    aoMudar={setValor}
                    placeholder="Ex: 150,00"
                    teclado="decimal-pad"
                    bloqueado={somenteLeitura}
                  />
                </>
              )}

              {/* Campos do prontuário: vacina já aplicada registrada pelo tutor */}
              {origem === 'vacina' && vacinaAplicada && (
                <>
                  <CampoTexto
                    label="Próxima dose (opcional)"
                    valor={dataProximaDose}
                    aoMudar={(t) => setDataProximaDose(formatDateMask(t))}
                    placeholder="DD/MM/AAAA"
                    teclado="numeric"
                    bloqueado={somenteLeitura}
                  />
                  <CampoTexto label="Lote (opcional)" valor={lote} aoMudar={setLote} bloqueado={somenteLeitura} />
                  <CampoTexto label="Fabricante (opcional)" valor={fabricante} aoMudar={setFabricante} bloqueado={somenteLeitura} />
                </>
              )}

              {/* Status da rotina (igual à web) */}
              {origem === 'rotina' && (
                <Seletor
                  label="Status"
                  valor={statusOriginal}
                  aberto={aberto === 'statusRotina'}
                  aoAbrir={() => { const a = aberto === 'statusRotina'; closeAllDropdowns(); setAberto(a ? '' : 'statusRotina'); }}
                  opcoes={STATUS_DA_ROTINA}
                  aoEscolher={(st) => { setStatusOriginal(st); setAberto(''); }}
                />
              )}

              {/* Recorrência (só rotina) */}
              {origem === 'rotina' && (
                <Seletor
                  label="Recorrência (opcional)"
                  valor={recorrencia}
                  aberto={showRecorrenciaDropdown}
                  aoAbrir={() => { const a = showRecorrenciaDropdown; closeAllDropdowns(); setShowRecorrenciaDropdown(!a); }}
                  opcoes={RECORRENCIAS.map((r) => ({ valor: r, rotulo: r }))}
                  aoEscolher={(r) => { setRecorrencia(r); setShowRecorrenciaDropdown(false); }}
                />
              )}

              {/* Observações (todos os tipos, como na web) */}
              <CampoTexto
                label="Observações (opcional)"
                valor={observacoes}
                aoMudar={setObservacoes}
                placeholder="Adicione detalhes sobre o agendamento..."
                multiline
                bloqueado={somenteLeitura}
              />

              {/* Botões */}
              <View style={styles.actions}>
                <View style={styles.actionItem}>
                  <Button
                    title={somenteLeitura ? 'Voltar' : 'Cancelar'}
                    onPress={voltar}
                    variant="outline"
                    size="sm"
                  />
                </View>

                {!somenteLeitura && (
                  <View style={styles.actionItem}>
                    <Button
                      title={
                        saving
                          ? 'Salvando...'
                          : isEditMode
                            ? 'Atualizar'
                            : origem === 'consulta'
                              ? 'Solicitar Consulta'
                              : origem === 'vacina'
                                ? 'Agendar Vacina'
                                : 'Salvar agendamento'
                      }
                      onPress={handleSave}
                      variant="default"
                      size="sm"
                      fullWidth={false}
                      disabled={!canSubmit || saving}
                      style={{ backgroundColor: saving ? Colors.textMuted : Colors.blueMedium }}
                      textStyle={{ color: Colors.white }}
                    />
                  </View>
                )}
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
  // Campo que o tutor só pode ver (consulta de outro, vacina do vet ou agendada).
  campoBloqueado: {
    opacity: 0.6,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  aviso: {
    backgroundColor: '#FEF3C7',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  avisoTexto: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: '#92400E',
  },
  dica: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.textMuted,
    paddingHorizontal: Spacing.xs,
  },
});