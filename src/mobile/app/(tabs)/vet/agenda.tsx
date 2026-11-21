// Agenda do veterinário no app (arquivo da Lara), igual à Agenda do vet na web:
// consultas e vacinas dos pacientes, pedidos dos tutores para confirmar ou recusar,
// rotina dos pacientes (só para ver) e "Novo agendamento" (já nasce confirmado).
// Fica de fora o "Iniciar atendimento" (formulário clínico completo, só na web).

import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { HomeHeader } from '@/components/home-header';
import AgendaTopo, { type Visao } from '@/components/AgendaTopo';
import GradeDoMes, { MESES } from '@/components/GradeDoMes';
import { Calendar, Clock, Plus, Stethoscope, Syringe } from '@/lib/lucide';
import { useUsuarioLogado } from '@/hooks/useUsuarioLogado';
import { formatarData, formatarHora } from '@/lib/agendaApi';
import { mensagemDeErro } from '@/lib/agendaSaudeApi';
import {
  CORES_VET,
  LEGENDA_VET,
  buscarConsultasEVacinas,
  buscarPacientesDoVet,
  buscarRotinaDosPacientes,
  confirmarVacinaAgendada,
  contarPedidosPendentes,
  criarConsultaDoVet,
  criarVacinaDoVet,
  montarAgendaDoVet,
  responderPedidoDeConsulta,
  type ItemAgendaVet,
  type PacienteDoVet,
} from '@/lib/agendaVetApi';
import type { Consulta, Vacina } from '@/lib/agendaSaudeApi';
import type { EventoRotina } from '@/lib/agendaApi';
import {
  Colors,
  FontFamily,
  IconSize,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from '@/constants/theme';
import { PERFIL_VET } from '@/constants/coresDoPerfil';

const DIAS_SEMANA_LONGOS = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado',
];

const ICONES = { consulta: Stethoscope, vacina: Syringe, rotina: Calendar } as const;

function tituloDoDia(dia: Date) {
  return `${DIAS_SEMANA_LONGOS[dia.getDay()]}, ${dia.getDate()} de ${MESES[dia.getMonth()].toLowerCase()} de ${dia.getFullYear()}`;
}

function mesmoDia(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Date -> "2026-11-20" */
function paraIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AgendaDoVetScreen() {
  const { id: vetId } = useUsuarioLogado();

  const [visao, setVisao] = useState<Visao>('lista');
  const [pacientes, setPacientes] = useState<PacienteDoVet[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [vacinas, setVacinas] = useState<Vacina[]>([]);
  const [rotina, setRotina] = useState<EventoRotina[]>([]);
  const [mostrarRotina, setMostrarRotina] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  // Mês
  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());
  const [diaSelecionado, setDiaSelecionado] = useState<Date>(hoje);

  // Detalhes (consulta, vacina ou rotina)
  const [itemEscolhido, setItemEscolhido] = useState<ItemAgendaVet | null>(null);
  // Vindo de uma notificação: "abrir" é o id da consulta/vacina e "pedido" muda a cada toque.
  const { abrir, pedido } = useLocalSearchParams<{ abrir?: string; pedido?: string }>();
  const [pedidoAtendido, setPedidoAtendido] = useState<string | undefined>(undefined);
  const [perguntandoRecusa, setPerguntandoRecusa] = useState(false);
  const [respondendo, setRespondendo] = useState(false);
  const [erroDetalhe, setErroDetalhe] = useState('');

  // Novo agendamento do vet
  const [novoAberto, setNovoAberto] = useState(false);
  const [pacienteNovo, setPacienteNovo] = useState('');
  const [tipoNovo, setTipoNovo] = useState<'consulta' | 'vacina'>('consulta');
  const [dataNova, setDataNova] = useState<Date | null>(null);
  const [horaNova, setHoraNova] = useState('');
  const [nomeVacina, setNomeVacina] = useState('');
  const [mostrarData, setMostrarData] = useState(false);
  const [mostrarHora, setMostrarHora] = useState(false);
  const [salvandoNovo, setSalvandoNovo] = useState(false);
  const [erroNovo, setErroNovo] = useState('');

  /** Busca pacientes, consultas e vacinas (e a rotina, se estiver ligada). */
  const carregar = useCallback(
    async (comRotina: boolean) => {
      setErro('');
      try {
        const lista = await buscarPacientesDoVet();
        const dados = await buscarConsultasEVacinas(lista);
        setPacientes(lista);
        setConsultas(dados.consultas);
        setVacinas(dados.vacinas);
        setRotina(comRotina ? await buscarRotinaDosPacientes(lista) : []);
      } catch {
        setErro('Não foi possível carregar a agenda. Tente novamente em instantes.');
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [setErro, setPacientes, setConsultas, setVacinas, setRotina, setCarregando, setAtualizando],
  );

  // Recarrega sempre que a tela aparece.
  useFocusEffect(
    useCallback(() => {
      carregar(mostrarRotina);
    }, [carregar, mostrarRotina]),
  );

  const itens = montarAgendaDoVet(pacientes, consultas, vacinas, rotina, vetId);

  // Item pedido pela notificação (até a pessoa fechar ou abrir outro).
  const itemDaNotificacao =
    abrir && pedido !== pedidoAtendido
      ? itens.find((i) => i.consulta?.id === abrir || i.vacina?.id === abrir)
      : undefined;
  const itemAberto = itemEscolhido ?? itemDaNotificacao ?? null;
  const pedidos = contarPedidosPendentes(itens);

  // Lista: de hoje em diante.
  const inicioDeHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const proximos = itens.filter((i) => i.quando.getTime() >= inicioDeHoje.getTime());

  // Mês: pontinhos e itens do dia escolhido.
  const coresDoDia = (dia: number) => {
    const cores: string[] = [];
    itens.forEach((i) => {
      if (mesmoDia(i.quando, new Date(ano, mes, dia)) && !cores.includes(i.cor) && cores.length < 3) {
        cores.push(i.cor);
      }
    });
    return cores;
  };
  const itensDoDia = itens.filter((i) => mesmoDia(i.quando, diaSelecionado));

  const irParaMes = (novoAno: number, novoMes: number) => {
    const agora = new Date();
    const ehMesAtual = novoAno === agora.getFullYear() && novoMes === agora.getMonth();
    setAno(novoAno);
    setMes(novoMes);
    setDiaSelecionado(ehMesAtual ? agora : new Date(novoAno, novoMes, 1));
  };

  const trocarRotina = (ligar: boolean) => {
    setMostrarRotina(ligar);
    setAtualizando(true);
    carregar(ligar);
  };

  // ---------- Detalhes: confirmar / recusar ----------

  const abrirItem = (item: ItemAgendaVet | null) => {
    setErroDetalhe('');
    setPerguntandoRecusa(false);
    setPedidoAtendido(pedido);
    setItemEscolhido(item);
  };

  const responder = async (resposta: 'CONFIRMADA' | 'CANCELADA') => {
    if (!itemAberto || !vetId) return;
    setRespondendo(true);
    setErroDetalhe('');
    try {
      if (itemAberto.consulta) {
        await responderPedidoDeConsulta(itemAberto.consulta.id, resposta, vetId);
      } else if (itemAberto.vacina) {
        await confirmarVacinaAgendada(itemAberto.vacina.id);
      }
      abrirItem(null);
      setAtualizando(true);
      carregar(mostrarRotina);
    } catch (err) {
      setPerguntandoRecusa(false);
      setErroDetalhe(mensagemDeErro(err, 'Não foi possível responder o pedido. Tente novamente.'));
    } finally {
      setRespondendo(false);
    }
  };

  // ---------- Novo agendamento ----------

  const abrirNovo = () => {
    setPacienteNovo(pacientes[0]?.id ?? '');
    setTipoNovo('consulta');
    setDataNova(null);
    setHoraNova('');
    setNomeVacina('');
    setErroNovo('');
    setNovoAberto(true);
  };

  const salvarNovo = async () => {
    const paciente = pacientes.find((p) => p.id === pacienteNovo);
    if (!paciente || !vetId) {
      setErroNovo('Escolha o paciente.');
      return;
    }
    if (tipoNovo === 'vacina' && !nomeVacina.trim()) {
      setErroNovo('Informe o nome da vacina.');
      return;
    }
    if (!dataNova || !horaNova) {
      setErroNovo('Escolha a data e o horário.');
      return;
    }

    setSalvandoNovo(true);
    setErroNovo('');
    try {
      const dados = { paciente, vetId, data: paraIso(dataNova), hora: horaNova };
      if (tipoNovo === 'consulta') await criarConsultaDoVet(dados);
      else await criarVacinaDoVet({ ...dados, tipo: nomeVacina });
      setNovoAberto(false);
      setAtualizando(true);
      carregar(mostrarRotina);
    } catch (err) {
      setErroNovo(mensagemDeErro(err, 'Não foi possível salvar. Tente novamente.'));
    } finally {
      setSalvandoNovo(false);
    }
  };

  // ---------- Partes da tela ----------

  const legenda = mostrarRotina
    ? [...LEGENDA_VET, { nome: 'Rotina do tutor', cor: CORES_VET.rotina }]
    : LEGENDA_VET;

  const renderCard = (item: ItemAgendaVet) => {
    const Icone = ICONES[item.origem];
    return (
      <Pressable
        key={item.chave}
        style={[styles.card, item.apagado && styles.apagado]}
        onPress={() => abrirItem(item)}
        accessibilityLabel={`Abrir ${item.titulo} de ${item.petNome}`}
      >
        <View style={[styles.barra, { backgroundColor: item.cor }]} />
        <View style={[styles.iconeCirculo, { borderColor: item.cor }]}>
          <Icone size={IconSize.sm} color={item.cor} />
        </View>
        <View style={styles.cardTextos}>
          <Text style={styles.cardTitulo} numberOfLines={1}>{item.titulo}</Text>
          <Text style={styles.cardPet} numberOfLines={1}>
            {item.petNome}{item.tutorNome ? ` • ${item.tutorNome}` : ''}
          </Text>
          <View style={styles.dataLinha}>
            <Text style={styles.dataTexto}>{formatarData(item.quando)}</Text>
            {item.temHora && (
              <>
                <Clock size={IconSize.xs} color={Colors.textMuted} />
                <Text style={styles.dataTexto}>{formatarHora(item.quando)}</Text>
              </>
            )}
          </View>
          <View style={[styles.selo, { backgroundColor: item.cor }]}>
            <Text style={styles.seloTexto}>{item.selo}</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  const consultaAberta = itemAberto?.consulta;
  const vacinaAberta = itemAberto?.vacina;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerApp}>
        <HomeHeader />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            colors={[PERFIL_VET.destaque]}
            tintColor={PERFIL_VET.destaque}
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregar(mostrarRotina);
            }}
          />
        }
      >
        <AgendaTopo
          visao={visao}
          subtitulo="Consultas e vacinas dos seus pacientes."
          legenda={legenda}
          aoTrocarVisao={setVisao}
          cores={PERFIL_VET}
        />

        {/* Novo agendamento (degradê azul do vet) */}
        <Pressable onPress={abrirNovo} accessibilityLabel="Novo agendamento">
          <LinearGradient
            colors={PERFIL_VET.degrade}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.botaoNovo}
          >
            <Plus size={IconSize.sm} color={Colors.white} />
            <Text style={styles.botaoNovoTexto}>Novo agendamento</Text>
          </LinearGradient>
        </Pressable>

        {pedidos > 0 && (
          <View style={styles.aviso}>
            <Text style={styles.avisoTexto}>
              {pedidos === 1
                ? '1 pedido de tutor está aguardando confirmação.'
                : `${pedidos} pedidos de tutores estão aguardando confirmação.`}
            </Text>
          </View>
        )}

        <View style={styles.filtro}>
          <Text style={styles.filtroTexto}>Mostrar rotina dos pacientes</Text>
          <Switch
            value={mostrarRotina}
            onValueChange={trocarRotina}
            trackColor={{ true: PERFIL_VET.destaque, false: Colors.border }}
            thumbColor={Colors.white}
          />
        </View>

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        {carregando ? (
          <ActivityIndicator size="large" color={PERFIL_VET.destaque} style={styles.carregando} />
        ) : visao === 'lista' ? (
          <>
            <Text style={styles.secao}>Próximos agendamentos</Text>
            {proximos.length === 0 ? (
              <Text style={styles.vazio}>Nenhum agendamento de hoje em diante.</Text>
            ) : (
              proximos.map(renderCard)
            )}
          </>
        ) : (
          <>
            <GradeDoMes
              ano={ano}
              mes={mes}
              diaSelecionado={diaSelecionado}
              coresDoDia={coresDoDia}
              aoEscolherDia={(dia) => setDiaSelecionado(new Date(ano, mes, dia))}
              aoMesAnterior={() => (mes === 0 ? irParaMes(ano - 1, 11) : irParaMes(ano, mes - 1))}
              aoProximoMes={() => (mes === 11 ? irParaMes(ano + 1, 0) : irParaMes(ano, mes + 1))}
              aoHoje={() => irParaMes(new Date().getFullYear(), new Date().getMonth())}
              cores={PERFIL_VET}
            />
            <Text style={styles.secao}>{tituloDoDia(diaSelecionado)}</Text>
            {itensDoDia.length === 0 ? (
              <Text style={styles.vazio}>Nenhum agendamento neste dia.</Text>
            ) : (
              itensDoDia.map(renderCard)
            )}
          </>
        )}
      </ScrollView>

      {/* Detalhes do item: o vet confirma ou recusa o pedido do tutor */}
      <Modal visible={!!itemAberto} transparent animationType="fade" onRequestClose={() => abrirItem(null)}>
        <View style={styles.fundoModal}>
          <View style={styles.modal}>
            {itemAberto && (
              <>
                <Text style={styles.modalTitulo}>{itemAberto.titulo}</Text>
                <Linha rotulo="Paciente" valor={itemAberto.petNome} />
                <Linha rotulo="Tutor" valor={itemAberto.tutorNome || '—'} />
                <Linha rotulo="Status" valor={itemAberto.selo} />
                <Linha rotulo="Data" valor={formatarData(itemAberto.quando)} />
                <Linha rotulo="Hora" valor={itemAberto.temHora ? formatarHora(itemAberto.quando) : '—'} />
                {consultaAberta && (
                  <>
                    <Linha rotulo="Clínica" valor={consultaAberta.clinica || '—'} />
                    <Linha rotulo="Motivo" valor={consultaAberta.motivo || '—'} />
                    <Linha
                      rotulo="Registrada por"
                      valor={
                        consultaAberta.autor_id === vetId
                          ? 'Você'
                          : consultaAberta.origem_registro === 'TUTOR'
                            ? 'Tutor'
                            : 'Outro veterinário'
                      }
                    />
                  </>
                )}
                {vacinaAberta?.observacoes ? <Linha rotulo="Observações" valor={vacinaAberta.observacoes} /> : null}

                {itemAberto.podeResponder && !erroDetalhe && (
                  <Text style={styles.nota}>
                    {perguntandoRecusa
                      ? 'Recusar este pedido? A consulta fica cancelada e o tutor é avisado.'
                      : 'Pedido feito pelo tutor com você. Ao responder, o tutor é avisado.'}
                  </Text>
                )}
                {!!erroDetalhe && <Text style={styles.erro}>{erroDetalhe}</Text>}

                <View style={styles.botoes}>
                  {perguntandoRecusa ? (
                    <>
                      <BotaoSimples texto="Voltar" onPress={() => setPerguntandoRecusa(false)} />
                      <BotaoSimples
                        texto={respondendo ? 'Recusando...' : 'Sim, recusar'}
                        perigo
                        onPress={() => responder('CANCELADA')}
                        desativado={respondendo}
                      />
                    </>
                  ) : (
                    <>
                      <BotaoSimples texto="Fechar" onPress={() => abrirItem(null)} />
                      {itemAberto.podeResponder && consultaAberta && (
                        <BotaoSimples texto="Recusar" perigo onPress={() => setPerguntandoRecusa(true)} desativado={respondendo} />
                      )}
                      {itemAberto.podeResponder && (
                        <BotaoSimples
                          texto={respondendo ? 'Confirmando...' : 'Confirmar'}
                          principal
                          onPress={() => responder('CONFIRMADA')}
                          desativado={respondendo}
                        />
                      )}
                    </>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Novo agendamento do vet: consulta ou vacina, já confirmada */}
      <Modal visible={novoAberto} transparent animationType="fade" onRequestClose={() => setNovoAberto(false)}>
        <View style={styles.fundoModal}>
          <ScrollView contentContainerStyle={styles.modal}>
            <Text style={styles.modalTitulo}>Novo agendamento</Text>

            <Text style={styles.rotulo}>Paciente</Text>
            {pacientes.length === 0 ? (
              <Text style={styles.vazio}>Nenhum paciente compartilhado com você.</Text>
            ) : (
              <View style={styles.opcoes}>
                {pacientes.map((p) => (
                  <Opcao
                    key={p.id}
                    texto={p.tutor_nome ? `${p.nome} • ${p.tutor_nome}` : p.nome}
                    ativa={pacienteNovo === p.id}
                    onPress={() => setPacienteNovo(p.id)}
                  />
                ))}
              </View>
            )}

            <Text style={styles.rotulo}>Tipo</Text>
            <View style={styles.opcoesLinha}>
              <Opcao texto="Consulta" ativa={tipoNovo === 'consulta'} onPress={() => setTipoNovo('consulta')} />
              <Opcao texto="Vacina" ativa={tipoNovo === 'vacina'} onPress={() => setTipoNovo('vacina')} />
            </View>

            {tipoNovo === 'vacina' && (
              <>
                <Text style={styles.rotulo}>Vacina</Text>
                <TextInput
                  style={styles.campo}
                  value={nomeVacina}
                  onChangeText={setNomeVacina}
                  placeholder="Ex.: V10, Antirrábica"
                  placeholderTextColor={Colors.textLight}
                />
              </>
            )}

            <View style={styles.opcoesLinha}>
              <View style={styles.metade}>
                <Text style={styles.rotulo}>Data</Text>
                <Pressable style={styles.campo} onPress={() => setMostrarData(true)}>
                  <Text style={dataNova ? styles.campoTexto : styles.campoVazio}>
                    {dataNova ? formatarData(dataNova) : 'DD/MM/AAAA'}
                  </Text>
                </Pressable>
              </View>
              <View style={styles.metade}>
                <Text style={styles.rotulo}>Horário</Text>
                <Pressable style={styles.campo} onPress={() => setMostrarHora(true)}>
                  <Text style={horaNova ? styles.campoTexto : styles.campoVazio}>{horaNova || 'HH:mm'}</Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.nota}>Marcado por você, o agendamento já fica confirmado e o tutor é avisado.</Text>
            {!!erroNovo && <Text style={styles.erro}>{erroNovo}</Text>}

            <View style={styles.botoes}>
              <BotaoSimples texto="Cancelar" onPress={() => setNovoAberto(false)} />
              <BotaoSimples
                texto={salvandoNovo ? 'Salvando...' : 'Salvar'}
                principal
                onPress={salvarNovo}
                desativado={salvandoNovo}
              />
            </View>
          </ScrollView>
        </View>

        {mostrarData && Platform.OS !== 'web' && (
          <DateTimePicker
            value={dataNova ?? new Date()}
            mode="date"
            display="calendar"
            onChange={(_evento, escolhida) => {
              if (Platform.OS === 'android') setMostrarData(false);
              if (escolhida) setDataNova(escolhida);
            }}
          />
        )}
        {mostrarHora && Platform.OS !== 'web' && (
          <DateTimePicker
            value={new Date()}
            mode="time"
            display="default"
            onChange={(_evento, escolhida) => {
              if (Platform.OS === 'android') setMostrarHora(false);
              if (escolhida) setHoraNova(formatarHora(escolhida));
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

// ---------- Pedacinhos da tela ----------

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.linhaRotulo}>{rotulo}</Text>
      <Text style={styles.linhaValor}>{valor}</Text>
    </View>
  );
}

function Opcao({ texto, ativa, onPress }: { texto: string; ativa: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.opcao, ativa && styles.opcaoAtiva]}
      onPress={onPress}
      accessibilityState={{ selected: ativa }}
    >
      <Text style={[styles.opcaoTexto, ativa && styles.opcaoTextoAtivo]}>{texto}</Text>
    </Pressable>
  );
}

function BotaoSimples({
  texto,
  onPress,
  principal,
  perigo,
  desativado,
}: {
  texto: string;
  onPress: () => void;
  principal?: boolean;
  perigo?: boolean;
  desativado?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      style={[
        styles.botao,
        principal && styles.botaoPrincipal,
        perigo && styles.botaoPerigo,
        desativado && styles.apagado,
      ]}
    >
      <Text style={[styles.botaoTexto, (principal || perigo) && styles.botaoTextoClaro]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  headerApp: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xs },
  scroll: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxxl, gap: Spacing.md },
  botaoNovo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.md,
  },
  botaoNovoTexto: { fontFamily: FontFamily.primary, fontSize: Typography.md, color: Colors.white },
  aviso: {
    backgroundColor: PERFIL_VET.fundoSuave,
    borderLeftWidth: Spacing.xs,
    borderLeftColor: PERFIL_VET.destaque,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  avisoTexto: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.light.text },
  filtro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filtroTexto: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.textMuted },
  erro: { fontFamily: FontFamily.body, fontSize: Typography.sm, color: Colors.danger, marginTop: Spacing.sm },
  carregando: { marginTop: Spacing.xxxl },
  secao: { fontFamily: FontFamily.primary, fontSize: Typography.lg, color: Colors.light.text, marginTop: Spacing.sm },
  vazio: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  apagado: { opacity: 0.55 },
  barra: { position: 'absolute', left: 0, top: 0, bottom: 0, width: Spacing.xs },
  iconeCirculo: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.lg,
    marginRight: Spacing.md,
  },
  cardTextos: { flex: 1, gap: Spacing.xxs },
  cardTitulo: { fontFamily: FontFamily.primary, fontSize: Typography.md, color: Colors.light.text },
  cardPet: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.textMuted },
  dataLinha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  dataTexto: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.textMuted },
  selo: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    marginTop: Spacing.xs,
  },
  seloTexto: { fontFamily: FontFamily.secondary, fontSize: Typography.xs, color: Colors.white },
  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modal: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xxl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  modalTitulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xl,
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  linha: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.md },
  linhaRotulo: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.textMuted },
  linhaValor: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  nota: { fontFamily: FontFamily.body, fontSize: Typography.xs, color: Colors.textMuted, marginTop: Spacing.sm },
  botoes: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm, marginTop: Spacing.md, flexWrap: 'wrap' },
  botao: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  botaoPrincipal: { backgroundColor: PERFIL_VET.destaque, borderColor: PERFIL_VET.destaque },
  botaoPerigo: { backgroundColor: Colors.danger, borderColor: Colors.danger },
  botaoTexto: { fontFamily: FontFamily.secondary, fontSize: Typography.sm, color: Colors.light.text },
  botaoTextoClaro: { color: Colors.white },
  rotulo: { fontFamily: FontFamily.primary, fontSize: Typography.sm, color: Colors.light.text, marginTop: Spacing.sm },
  opcoes: { gap: Spacing.xs },
  opcoesLinha: { flexDirection: 'row', gap: Spacing.sm },
  opcao: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  opcaoAtiva: { borderColor: PERFIL_VET.destaque, backgroundColor: PERFIL_VET.fundoSuave },
  opcaoTexto: { fontFamily: FontFamily.body, fontSize: Typography.sm, color: Colors.light.text },
  opcaoTextoAtivo: { fontFamily: FontFamily.secondary, color: PERFIL_VET.destaque },
  metade: { flex: 1 },
  campo: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    color: Colors.light.text,
    marginTop: Spacing.xs,
  },
  campoTexto: { fontFamily: FontFamily.body, fontSize: Typography.sm, color: Colors.light.text },
  campoVazio: { fontFamily: FontFamily.body, fontSize: Typography.sm, color: Colors.textLight },
});
