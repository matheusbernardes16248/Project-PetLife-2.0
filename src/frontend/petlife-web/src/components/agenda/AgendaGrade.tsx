import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import base from "../../pages/tutor/CalendarPage.module.css";
import styles from "./AgendaGrade.module.css";

// Grade da Agenda com três visões: Mês, Semana e Dia.
// Usada pela Agenda do tutor e pela do veterinário.

export type ItemDaGrade = {
  chave: string;
  data: string; // "2026-11-04"
  hora?: string; // "14:30"
  titulo: string;
  classeCor: string;
  icone: ReactNode;
  aoClicar: () => void;
};

export type Visao = "mes" | "semana" | "dia";

type Props = {
  itens: ItemDaGrade[];
  visaoInicial?: Visao;
  classeHoje?: string; // estilo extra do dia de hoje (ex.: azul do vet)
  classeBotaoAtivo?: string; // estilo extra do botão Mês/Semana/Dia ativo
  extraNaBarra?: ReactNode; // ex.: filtro "Mostrar rotina"
  abaixoDaBarra?: ReactNode; // ex.: legenda
  mostrarHoraNoMes?: boolean; // na visão Mês, mostra a hora antes do título
};

const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const diasSemanaLongos = [
  "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira",
  "Quinta-feira", "Sexta-feira", "Sábado",
];
const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

// eslint-disable-next-line react-refresh/only-export-components
  export function formatarData(data: Date) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

function somarDias(data: Date, dias: number) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);
}

function inicioDaSemana(data: Date) {
  return somarDias(data, -data.getDay());
}

function ordenarPorHora(a: ItemDaGrade, b: ItemDaGrade) {
  return (a.hora ?? "").localeCompare(b.hora ?? "");
}

function tituloDaSemana(inicio: Date) {
  const fim = somarDias(inicio, 6);
  const mesFim = nomesMeses[fim.getMonth()].toLowerCase();
  if (inicio.getMonth() === fim.getMonth()) {
    return `${inicio.getDate()} a ${fim.getDate()} de ${mesFim} de ${fim.getFullYear()}`;
  }
  const mesInicio = nomesMeses[inicio.getMonth()].toLowerCase();
  return `${inicio.getDate()} de ${mesInicio} a ${fim.getDate()} de ${mesFim} de ${fim.getFullYear()}`;
}

function tituloDoDia(dia: Date) {
  return `${diasSemanaLongos[dia.getDay()]}, ${dia.getDate()} de ${nomesMeses[dia.getMonth()].toLowerCase()} de ${dia.getFullYear()}`;
}

export default function AgendaGrade({
  itens,
  visaoInicial = "mes",
  classeHoje = "",
  classeBotaoAtivo = "",
  extraNaBarra,
  abaixoDaBarra,
  mostrarHoraNoMes = false,
}: Props) {
  const hoje = new Date();
  const textoDeHoje = formatarData(hoje);
  const [visao, setVisao] = useState<Visao>(visaoInicial);
  // Data de referência: o mês, a semana ou o dia que está na tela.
  const [referencia, setReferencia] = useState(
    new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  );

  const itensDoDia = (data: string) =>
    itens.filter((item) => item.data === data).sort(ordenarPorHora);

  function andar(passo: 1 | -1) {
    if (visao === "mes") {
      setReferencia(new Date(referencia.getFullYear(), referencia.getMonth() + passo, 1));
    } else if (visao === "semana") {
      setReferencia(somarDias(referencia, 7 * passo));
    } else {
      setReferencia(somarDias(referencia, passo));
    }
  }

  function abrirDia(dia: Date) {
    setReferencia(dia);
    setVisao("dia");
  }

  function irParaHoje() {
    setReferencia(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()));
  }

  const rotulos = {
    mes: { anterior: "Mês anterior", proximo: "Próximo mês" },
    semana: { anterior: "Semana anterior", proximo: "Próxima semana" },
    dia: { anterior: "Dia anterior", proximo: "Próximo dia" },
  }[visao];

  let titulo = `${nomesMeses[referencia.getMonth()]} ${referencia.getFullYear()}`;
  if (visao === "semana") titulo = tituloDaSemana(inicioDaSemana(referencia));
  if (visao === "dia") titulo = tituloDoDia(referencia);

  function classeDoDia(dia: Date, foraDoMes = false) {
    let classe = base.dayCell;
    if (foraDoMes) classe += " " + base.outsideMonth;
    if (formatarData(dia) === textoDeHoje) classe += " " + base.today + " " + classeHoje;
    return classe;
  }

  function chip(item: ItemDaGrade, comHora: boolean) {
    return (
      <div
        key={item.chave}
        className={`${base.eventChip} ${item.classeCor} ${styles.chipClicavel}`}
        onClick={item.aoClicar}
      >
        {item.icone}
        <span className={base.eventText}>
          {comHora && item.hora ? item.hora + " " : ""}
          {item.titulo}
        </span>
      </div>
    );
  }

  function visaoMes() {
    const ano = referencia.getFullYear();
    const mes = referencia.getMonth();
    const primeiroDiaDaSemana = new Date(ano, mes, 1).getDay();
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    const total = Math.ceil((primeiroDiaDaSemana + diasNoMes) / 7) * 7;
    const dias: Date[] = [];
    for (let i = 0; i < total; i++) {
      dias.push(new Date(ano, mes, 1 - primeiroDiaDaSemana + i));
    }

    return (
      <>
        <div className={base.weekdays}>
          {diasSemana.map((nome) => (
            <div key={nome} className={base.weekday}>{nome}</div>
          ))}
        </div>
        <div className={base.daysGrid}>
          {dias.map((dia) => (
            <div key={formatarData(dia)} className={classeDoDia(dia, dia.getMonth() !== mes)}>
              <button
                type="button"
                className={`${base.dayNumber} ${styles.numeroClicavel}`}
                onClick={() => abrirDia(dia)}
                aria-label={`Ver o dia ${dia.getDate()} de ${nomesMeses[dia.getMonth()].toLowerCase()}`}
              >
                {dia.getDate()}
              </button>
              {itensDoDia(formatarData(dia)).map((item) => chip(item, mostrarHoraNoMes))}
            </div>
          ))}
        </div>
      </>
    );
  }

  function visaoSemana() {
    const inicio = inicioDaSemana(referencia);
    const dias = Array.from({ length: 7 }, (_, i) => somarDias(inicio, i));

    return (
      <div className={styles.semana}>
        {dias.map((dia) => (
          <div key={formatarData(dia)} className={`${classeDoDia(dia)} ${styles.diaDaSemana}`}>
            <button
              type="button"
              className={styles.cabecalhoDia}
              onClick={() => abrirDia(dia)}
              aria-label={`Ver o dia ${dia.getDate()} de ${nomesMeses[dia.getMonth()].toLowerCase()}`}
            >
              <span>{diasSemana[dia.getDay()]}</span>
              <strong>{dia.getDate()}</strong>
            </button>
            {itensDoDia(formatarData(dia)).map((item) => chip(item, true))}
          </div>
        ))}
      </div>
    );
  }

  function visaoDia() {
    const lista = itensDoDia(formatarData(referencia));

    if (lista.length === 0) {
      return <p className={styles.vazio}>Nenhum agendamento neste dia.</p>;
    }

    return (
      <ul className={styles.listaDoDia}>
        {lista.map((item) => (
          <li key={item.chave} className={styles.linhaDoDia}>
            <span className={styles.horaDoDia}>{item.hora || "—"}</span>
            {chip(item, false)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className={base.calendarCard}>
      <div className={base.calendarToolbar}>
        <div className={base.monthNav}>
          <button
            type="button"
            className={base.navBtn}
            onClick={() => andar(-1)}
            aria-label={rotulos.anterior}
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className={`${base.monthTitle} ${styles.titulo}`}>{titulo}</h2>
          <button
            type="button"
            className={base.navBtn}
            onClick={() => andar(1)}
            aria-label={rotulos.proximo}
          >
            <ChevronRight size={20} />
          </button>
          <button type="button" className={styles.btnHoje} onClick={irParaHoje}>
            Hoje
          </button>
        </div>

        {extraNaBarra}

        <div className={base.viewToggle} role="group" aria-label="Visão da agenda">
          {(["mes", "semana", "dia"] as Visao[]).map((v) => (
            <button
              key={v}
              type="button"
              className={`${base.viewBtn} ${visao === v ? `${base.viewBtnActive} ${classeBotaoAtivo}` : ""}`}
              aria-pressed={visao === v}
              onClick={() => setVisao(v)}
            >
              {v === "mes" ? "Mês" : v === "semana" ? "Semana" : "Dia"}
            </button>
          ))}
        </div>
      </div>

      {abaixoDaBarra}

      {visao === "mes" && visaoMes()}
      {visao === "semana" && visaoSemana()}
      {visao === "dia" && visaoDia()}
    </section>
  );
}
