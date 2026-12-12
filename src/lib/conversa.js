// Assistente da escala: entende pedidos em português e os transforma em alterações
// revisáveis. Funciona sem nenhuma IA instalada (regras próprias); quando a IA avançada
// está ativa, ela só traduz o pedido em "ações" deste mesmo catálogo, e quem altera a
// escala é sempre este módulo, conferindo as regras trabalhistas.
import { DIAS_SEMANA, DIAS_SEMANA_LONGO, MESES, diasDoMes, feriadosNacionais, formatBr, hojeIso } from './dates.js';
import { REGIMES } from './codes.js';
import { folgaAutomatica, gerarEscala } from './motor.js';
import { validarEscala } from './validacao.js';
import { calcularRelatorio, fmtHoras } from './relatorio.js';
import { calcular, otimizarEscala, revisarEscala, textoRevisao } from './analise.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export const SUGESTOES = [
  'Revisar a escala',
  'Otimizar a escala',
  'Corrigir os alertas',
  'Calcular horas',
  'Horas extras',
  'Cobertura por dia',
  'Domingos trabalhados',
  'Desfazer',
];

export const AJUDA = `Eu altero, calculo e reviso a escala. Exemplos:
• "Revisar a escala" — nota de 0 a 10, alertas, cobertura, horas e domingos
• "Otimizar a escala" — reequilibra folgas na mesma semana (sem mudar as horas)
• "Corrigir os alertas" · "Pelo menos 3 pessoas por dia" · "Montar de novo"
• "Calcular horas" · "Horas extras" · "Cobertura por dia" · "Domingos trabalhados"
• "Folga para a Ana no dia 24" · "Todos de folga no dia 31" · "Padaria folga no dia 25"
• "Bia trabalha no dia 13 no lugar da Ana" · "Trocar a folga do João do dia 10 para o 12"
• "Maria de férias do dia 15 ao 30" · "Carlos de atestado a partir do dia 26"
• "Pedro entra às 10h e sai às 18h no dia 5" · "A Ana não pode trabalhar aos sábados"
• "Anotar no dia 24: inventário" · "Quem folga no dia 25?" · "Desfazer"
Vários pedidos de uma vez: separe com ponto e vírgula.
Toda alteração aparece para você conferir antes de aplicar.`;

const SEMANAS = [
  ['domingo'], ['segunda'], ['terca'], ['quarta'], ['quinta'], ['sexta'], ['sabado'],
];
const RE_SEMANA = /\b(domingo|segunda|terca|quarta|quinta|sexta|sabado)s?(?:-feira|s-feiras| feira)?\b/g;

const TIPO_ACAO = { folga: 'FOLGA', ferias: 'FERIAS', afastamento: 'AFAST', compensacao: 'COMP', feriado: 'FERIADO' };

/* ---------------- Pessoas ---------------- */

const PALAVRAS_COMUNS = new Set(['dia', 'dias', 'folga', 'para', 'pra', 'com', 'que', 'todos', 'todas', 'uma', 'mes', 'semana', 'domingo', 'sabado', 'ferias', 'turno', 'escala', 'das', 'dos', 'nos', 'nas', 'pelo', 'menos', 'santos', 'silva', 'souza', 'sousa', 'oliveira', 'pereira', 'costa', 'lima', 'ferreira', 'rodrigues', 'almeida']);

/**
 * Encontra os trabalhadores citados no texto, na ordem em que aparecem.
 * Retorna { pessoas: [{t, pos}], ambiguas: [{termo, opcoes:[t]}] }.
 */
export function encontrarPessoas(texto, trabalhadores) {
  const tx = ` ${norm(texto).replace(/[^a-z0-9]+/g, ' ')} `;
  const achados = new Map(); // id -> pos
  const completos = new Set(); // achados pelo nome completo
  const ambiguas = [];
  // 1) nome completo ou dois primeiros nomes
  for (const t of trabalhadores) {
    const partes = norm(t.nome).split(/\s+/).filter(Boolean);
    const candidatos = [partes.join(' '), partes.slice(0, 2).join(' ')].filter((c) => c.includes(' '));
    for (const c of candidatos) {
      const p = tx.indexOf(` ${c} `);
      if (p >= 0) { achados.set(t.id, p); completos.add(t.id); break; }
    }
  }
  // 2) primeiro nome (ou sobrenome raro) sozinho
  const porToken = new Map();
  for (const t of trabalhadores) {
    if (achados.has(t.id)) continue;
    const partes = norm(t.nome).split(/\s+/).filter((p) => p.length >= 3);
    partes.forEach((p, i) => {
      if (i > 0 && PALAVRAS_COMUNS.has(p)) return;
      if (i === 0 || p.length >= 4) (porToken.get(p) || porToken.set(p, []).get(p)).push({ t, i });
    });
  }
  for (const [tok, lista] of porToken) {
    const p = tx.indexOf(` ${tok} `);
    if (p < 0) continue;
    // um nome completo já encontrado que contém este termo resolve a dúvida
    if (trabalhadores.some((t) => completos.has(t.id) && norm(t.nome).split(/\s+/).includes(tok))) continue;
    const primeiros = lista.filter((x) => x.i === 0);
    const opcoes = primeiros.length ? primeiros : lista;
    if (opcoes.length === 1) achados.set(opcoes[0].t.id, p);
    else if (!ambiguas.some((a) => a.termo === tok)) ambiguas.push({ termo: tok, opcoes: opcoes.map((x) => x.t) });
  }
  const pessoas = trabalhadores.filter((t) => achados.has(t.id)).map((t) => ({ t, pos: achados.get(t.id) })).sort((a, b) => a.pos - b.pos);
  return { pessoas, ambiguas };
}

/* ---------------- Datas ---------------- */

/** Remove horários ("10h", "10:30", "às 10") para não confundi-los com dias. */
function semHorarios(tx) {
  return tx
    .replace(/\b\d{1,2}\s*(?:h\s*\d{0,2}|:\d{2})(?:min)?\b/g, ' ')
    .replace(/\b(?:as|das|ate as|entra|sai|entrada|saida)\s+\d{1,2}\b(?!\s*\/)/g, ' ');
}

/**
 * Lê os dias citados no texto, dentro do mês da escala.
 * Retorna { isos: [], foraDoMes: [], semanaSemNumero: [indices], todos: bool }.
 */
export function lerDias(texto, escala) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const porNumero = new Map(dias.map((d) => [d.dia, d]));
  const tx = semHorarios(norm(texto));
  const isos = new Set();
  const foraDoMes = [];
  const add = (n, mes) => {
    if (mes && mes !== escala.mes) { foraDoMes.push(`${n}/${mes}`); return; }
    const d = porNumero.get(n);
    if (d) isos.add(d.iso); else foraDoMes.push(String(n));
  };
  const intervalo = (a, b, ma, mb) => {
    if (ma && ma !== escala.mes) { foraDoMes.push(`${a}/${ma}`); return; }
    if (mb && mb !== escala.mes) { b = dias.length; foraDoMes.push(`${a} a ${b}`); }
    if (b < a) return;
    for (let n = a; n <= b; n++) add(n);
  };
  let resto = tx;
  // intervalos: "do dia 10 ao 20", "de 10 a 20", "entre os dias 10 e 15", "10/12 a 20/12"
  const reIntervalo = /\b(?:do|de|entre(?: os| o)?)\s+(?:dias?\s+)?(\d{1,2})(?:\/(\d{1,2}))?\s+(?:ao|a|ate(?: o)?|e(?: o)?)\s+(?:dia\s+)?(\d{1,2})(?:\/(\d{1,2}))?\b/g;
  resto = resto.replace(reIntervalo, (_, a, ma, b, mb) => { intervalo(+a, +b, ma && +ma, mb && +mb); return ' '; });
  // "a partir do dia 26" (até o fim do mês) e "até o dia 10" (desde o dia 1)
  resto = resto.replace(/\ba partir d[oe]\s+(?:dia\s+)?(\d{1,2})(?:\/(\d{1,2}))?\b/g, (_, a, ma) => { intervalo(+a, dias.length, ma && +ma); return ' '; });
  resto = resto.replace(/\bate (?:o )?dia\s+(\d{1,2})(?:\/(\d{1,2}))?\b/g, (_, b, mb) => { intervalo(1, +b, null, mb && +mb); return ' '; });
  // "dias 10, 11 e 12", "dia 24"
  resto = resto.replace(/\bdias?\s+((?:\d{1,2}(?:\/\d{1,2})?(?:\s*(?:,|e|\/)\s*)?)+)/g, (_, lista) => {
    for (const m of lista.matchAll(/(\d{1,2})(?:\/(\d{1,2}))?/g)) add(+m[1], m[2] && +m[2]);
    return ' ';
  });
  // "quinta 17", "quinta-feira, dia 17": o número manda
  resto = resto.replace(/\b(?:domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:-feira| feira)?,?\s+(?:dia\s+)?(\d{1,2})\b(?!\s*(?:\/|h\b|horas|pessoas))/g, (_, n) => { add(+n); return ' '; });
  // datas soltas "24/12"
  resto = resto.replace(/\b(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?\b/g, (_, d, m) => { add(+d, +m); return ' '; });
  // "no 24", "em 24", "o 24", "e 25" depois de dias já lidos
  if (isos.size) resto.replace(/\b(?:e|,)\s+(\d{1,2})\b(?!\s*(?:pessoas|trabalhadores|funcionarios|horas|h\b))/g, (_, n) => { add(+n); return ' '; });
  resto.replace(/\b(?:no|em)\s+(\d{1,2})\b(?!\s*(?:pessoas|trabalhadores|funcionarios|horas))/g, (_, n) => { add(+n); return ' '; });

  // relativos
  const hoje = hojeIso();
  const idxHoje = dias.findIndex((d) => d.iso === hoje);
  if (/\bhoje\b/.test(resto) && idxHoje >= 0) isos.add(hoje);
  if (/\bamanha\b/.test(resto) && idxHoje >= 0 && dias[idxHoje + 1]) isos.add(dias[idxHoje + 1].iso);
  // datas festivas; "a semana toda depois do Natal" fica para confirmação
  const relativo = /\b(depois|antes|apos) d[oae]s?\b|\bsemana (?:toda|inteira)\b|\bproxima semana\b|\bsemana que vem\b/.test(resto);
  if (/\bvespera de natal\b/.test(resto)) add(24, 12);
  else if (/\bnatal\b/.test(resto)) add(25, 12);
  if (/\breveillon\b|\bvespera de ano ?novo\b|\bvirada do ano\b/.test(resto)) add(31, 12);
  else if (/\b(?:dia de |no )?ano ?novo\b/.test(resto)) add(1, 1);
  if (/\bferiados?\b/.test(resto) && !isos.size) {
    const fer = feriadosNacionais(escala.ano);
    dias.filter((d) => fer[d.iso]).forEach((d) => isos.add(d.iso));
  }

  // "a semana toda depois do Natal", "a semana antes do dia 10", "a semana do dia 15"
  if (relativo && isos.size === 1) {
    const ref = porNumero.get(Number([...isos][0].slice(8)));
    const semanaToda = /\bsemana (?:toda|inteira)\b/.test(resto);
    let faixa = null;
    if (/\b(?:depois|apos) d[oae]s?\b/.test(resto)) faixa = semanaToda ? [ref.dia + 1, ref.dia + 7] : null;
    else if (/\bantes d[oae]s?\b/.test(resto)) faixa = semanaToda ? [ref.dia - 7, ref.dia - 1] : null;
    if (faixa) {
      isos.clear();
      for (let n = Math.max(1, faixa[0]); n <= Math.min(dias.length, faixa[1]); n++) isos.add(porNumero.get(n).iso);
      return { isos: [...isos].sort(), foraDoMes, semanaSemNumero: [], todos: false, relativo: false };
    }
  }
  // dias da semana (só valem se nenhum número foi dado)
  const semanas = new Set();
  let plural = false;
  for (const m of resto.matchAll(RE_SEMANA)) {
    semanas.add(SEMANAS.findIndex((s) => s[0] === m[1]));
    if (/s$|s-feira/.test(m[0]) || /\b(?:aos|todos? os|todas? as|toda|todo)\s*$/.test(resto.slice(Math.max(0, m.index - 12), m.index))) plural = true;
  }
  if (/\bfins? de semana\b|\bfds\b/.test(resto)) { semanas.add(6); semanas.add(0); if (/\bfins\b|todos/.test(resto)) plural = true; }
  if (/\btodos os dias\b|\bo mes (?:todo|inteiro)\b|\btodo o mes\b/.test(resto) && !isos.size && !semanas.size) {
    dias.forEach((d) => isos.add(d.iso));
    return { isos: [...isos].sort(), foraDoMes, semanaSemNumero: [], todos: true };
  }
  if (!isos.size && semanas.size) {
    if (plural || semanas.size > 1) {
      dias.filter((d) => semanas.has(d.semana)).forEach((d) => isos.add(d.iso));
      return { isos: [...isos].sort(), foraDoMes, semanaSemNumero: [], todos: true };
    }
    return { isos: [], foraDoMes, semanaSemNumero: [...semanas], todos: false };
  }
  return { isos: [...isos].sort(), foraDoMes, semanaSemNumero: [], todos: false, relativo };
}

const ROTULO_ISO = (iso) => `${Number(iso.slice(8))}`;
export function listaDias(isos) {
  if (!isos.length) return '';
  const nums = isos.map((i) => Number(i.slice(8)));
  // agrupa sequências: 10 a 15, 18, 20
  const grupos = [];
  for (const n of nums) {
    const g = grupos[grupos.length - 1];
    if (g && n === g[1] + 1) g[1] = n; else grupos.push([n, n]);
  }
  const partes = grupos.flatMap(([a, b]) => (a === b ? [`${a}`] : b === a + 1 ? [`${a}`, `${b}`] : [`${a} a ${b}`]));
  const txt = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes[partes.length - 1]}` : partes[0];
  return `${nums.length > 1 ? 'dias' : 'dia'} ${txt}`;
}

/* ---------------- Horários ---------------- */

const hh = (h, m = 0) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
export function lerHorarios(texto) {
  const tx = norm(texto);
  const horas = [];
  for (const m of tx.matchAll(/\b(\d{1,2})(?:\s*(?:h|:)\s*(\d{2})?)(?:min)?\b|\b(?:as|das|ate as|ate)\s+(\d{1,2})\b(?!\s*\/)/g)) {
    const h = Number(m[1] ?? m[3]);
    const mi = Number(m[2] || 0);
    if (h <= 23 && mi <= 59) horas.push(hh(h, mi));
  }
  const entrada = tx.match(/\bentr\w*\s+(?:as\s+)?(\d{1,2})(?:\s*(?:h|:)\s*(\d{2})?)?/);
  const saida = tx.match(/\bsa(?:i|ir|ida|indo)\w*\s+(?:as\s+)?(\d{1,2})(?:\s*(?:h|:)\s*(\d{2})?)?/);
  return {
    entrada: entrada ? hh(+entrada[1], +(entrada[2] || 0)) : horas[0] || null,
    saida: saida ? hh(+saida[1], +(saida[2] || 0)) : horas[1] || null,
  };
}

/* ---------------- Utilidades da escala ---------------- */

/** Segunda-feira (ISO) da semana de um dia. */
function segundaDe(dia) {
  return (dia.dia - ((dia.semana + 6) % 7));
}

function contexto(escala, trabalhadores, opcoes = {}) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const porIso = new Map(dias.map((d) => [d.iso, d]));
  const feriados = feriadosNacionais(escala.ano);
  return { escala, trabalhadores, dias, porIso, feriados, funcionamento: opcoes.funcionamento, celulas: clonar(escala.celulas || {}) };
}
const clonar = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { ...v }]));
const trabalho = (t, ent, sai) => ({ tipo: 'TRABALHO', entrada: ent || t.entrada, saida: sai || t.saida });
const ehTrabalho = (cel) => cel?.tipo === 'TRABALHO';
const travado = (cel) => cel && ['FERIAS', 'AFAST'].includes(cel.tipo);
const fechado = (cel) => cel?.fechado;

function trabalhandoNoDia(ctx, iso, exceto) {
  return ctx.trabalhadores.filter((t) => t.id !== exceto && ehTrabalho(ctx.celulas[t.id]?.[iso])).length;
}
function diasDaSemana(ctx, dia) {
  const seg = segundaDe(dia);
  return ctx.dias.filter((d) => d.dia >= seg && d.dia < seg + 7);
}

/** Refaz (pelo gerador) só as linhas que ainda têm alerta, quando isso melhora. Retorna quantas. */
function refazerLinhasComAlerta(ctx, escala, trabalhadores) {
  const restantes = validarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores);
  const ids = new Set(restantes.filter((x) => x.regra !== 'Cobertura 24h' && x.regra !== 'Amamentação').map((x) => x.trabalhadorId));
  if (!ids.size) return 0;
  const novas = gerarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores, { funcionamento: ctx.funcionamento });
  let refeitos = 0;
  for (const id of ids) {
    const t = trabalhadores.find((x) => x.id === id);
    const atual = validarEscala({ ...escala, celulas: ctx.celulas }, [t]).length;
    const antiga = ctx.celulas[id];
    ctx.celulas[id] = novas[id];
    if (validarEscala({ ...escala, celulas: ctx.celulas }, [t]).length >= atual) ctx.celulas[id] = antiga; else refeitos += 1;
  }
  return refeitos;
}

/**
 * Fim de semana completo de folga para quem não tem: folga no sábado e no domingo de um
 * fim de semana e, para manter as horas, trabalho numa folga de semana vizinha. Escolhe a
 * combinação que mais reduz os alertas da pessoa (e, no empate, a de maior cobertura).
 * Retorna quantas pessoas foram ajustadas.
 */
function garantirFimDeSemana(ctx, escala, trabalhadores, avisos) {
  const al = (t) => validarEscala({ ...escala, celulas: ctx.celulas }, [t]);
  const semCompensar = [];
  let ajustados = 0;
  for (const t of trabalhadores) {
    if (t.regime === '12x36' || !al(t).some((a) => a.regra === 'Fim de semana')) continue;
    const linha = ctx.celulas[t.id];
    if (!linha) continue;
    const base = al(t).length;
    let melhor = null;
    ctx.dias.forEach((sab, i) => {
      const dom = ctx.dias[i + 1];
      if (sab.semana !== 6 || !dom) return;
      if (travado(linha[sab.iso]) || travado(linha[dom.iso])) return;
      const trabalhados = [sab, dom].filter((d) => ehTrabalho(linha[d.iso]));
      // folgas de semanas vizinhas que podem virar trabalho (uma para cada dia ganho)
      const vizinhas = ctx.dias.filter((d) => Math.abs(d.dia - sab.dia) <= 9 && d.iso !== sab.iso && d.iso !== dom.iso && linha[d.iso]?.tipo === 'FOLGA' && !fechado(linha[d.iso]));
      const combos = trabalhados.length === 0 ? [[]] : trabalhados.length === 1 ? vizinhas.map((v) => [v]) : vizinhas.flatMap((v, k) => vizinhas.slice(k + 1).map((w) => [v, w]));
      // sem compensação possível, ainda vale tentar (a pessoa fica com folga a mais)
      if (trabalhados.length) combos.push([]);
      if (trabalhados.length === 2) combos.push(...vizinhas.map((v) => [v]));
      for (const combo of combos) {
        const deficit = trabalhados.length - combo.length;
        const guardado = [sab, dom, ...combo].map((d) => [d.iso, linha[d.iso]]);
        const ref = trabalhados[0] ? linha[trabalhados[0].iso] : null;
        linha[sab.iso] = { tipo: 'FOLGA' };
        linha[dom.iso] = { tipo: 'FOLGA' };
        for (const v of combo) linha[v.iso] = trabalho(t, ref?.entrada, ref?.saida);
        const n = al(t).length;
        const cobertura = combo.reduce((a, v) => a - trabalhandoNoDia(ctx, v.iso, t.id), 0) + trabalhandoNoDia(ctx, sab.iso, t.id) + trabalhandoNoDia(ctx, dom.iso, t.id);
        if (n < base && (!melhor || n < melhor.n || (n === melhor.n && (deficit < melhor.deficit || (deficit === melhor.deficit && cobertura > melhor.cobertura))))) {
          melhor = { n, cobertura, deficit, valores: [sab, dom, ...combo].map((d) => [d.iso, linha[d.iso]]) };
        }
        for (const [iso, v] of guardado) linha[iso] = v;
      }
    });
    if (melhor) {
      for (const [iso, v] of melhor.valores) linha[iso] = v;
      ajustados += 1;
      if (melhor.deficit) semCompensar.push(`${primeiro(t)} (+${melhor.deficit} folga)`);
    }
  }
  if (semCompensar.length && avisos) avisos.push(`Para ter o fim de semana livre sem criar outro alerta, ficam com folga a mais no mês (menos horas): ${semCompensar.join(', ')}.`);
  return ajustados;
}

/** Escolhe, entre os dias candidatos, o que deixa menos alertas para o trabalhador. */
function melhorCandidato(ctx, t, candidatos, aplicarEm) {
  const linha = ctx.celulas[t.id];
  let melhor = null;
  for (const [ordem, c] of candidatos.entries()) {
    const antes = linha[c.iso];
    linha[c.iso] = aplicarEm;
    const n = validarEscala({ ...ctx.escala, celulas: ctx.celulas }, [t]).length;
    linha[c.iso] = antes;
    if (!melhor || n < melhor.n || (n === melhor.n && ordem < melhor.ordem)) melhor = { c, n, ordem };
  }
  return melhor.c;
}

/** Folga em um dia; compensa trabalhando em outra folga da mesma semana, para manter a carga. */
function darFolga(ctx, t, iso, { compensar = true, protegidos = new Set(), avisos }) {
  const linha = (ctx.celulas[t.id] ||= {});
  const cel = linha[iso];
  const dia = ctx.porIso.get(iso);
  if (travado(cel)) { avisos.push(`${primeiro(t)} está de ${cel.tipo === 'FERIAS' ? 'férias' : 'afastamento'} no dia ${dia.dia}; não mexi.`); return; }
  if (cel?.tipo === 'FOLGA') { avisos.push(`${primeiro(t)} já está de folga no dia ${dia.dia}.`); return; }
  linha[iso] = { tipo: 'FOLGA' };
  if (!compensar || t.regime === '12x36' || !ehTrabalho(cel)) return;
  // procura uma folga da mesma semana para virar trabalho (no dia que mais precisa de gente)
  const candidatos = diasDaSemana(ctx, dia).filter((d) => d.iso !== iso && !protegidos.has(d.iso) && linha[d.iso]?.tipo === 'FOLGA' && !fechado(linha[d.iso]));
  if (!candidatos.length) { avisos.push(`${primeiro(t)} fica com uma folga a mais na semana do dia ${dia.dia} (não havia outra folga para trocar).`); return; }
  candidatos.sort((a, b) => Number(a.semana === 0) - Number(b.semana === 0) || trabalhandoNoDia(ctx, a.iso, t.id) - trabalhandoNoDia(ctx, b.iso, t.id) || Math.abs(a.dia - dia.dia) - Math.abs(b.dia - dia.dia));
  const c = melhorCandidato(ctx, t, candidatos, trabalho(t, cel.entrada, cel.saida));
  const alertasT = () => validarEscala({ ...ctx.escala, celulas: ctx.celulas }, [t]).length;
  const sem = alertasT();
  const anterior = linha[c.iso];
  linha[c.iso] = trabalho(t, cel.entrada, cel.saida);
  if (alertasT() > sem) {
    linha[c.iso] = anterior;
    avisos.push(`${primeiro(t)} fica com uma folga a mais na semana do dia ${dia.dia}: trocar pelo dia ${c.dia} criaria alerta trabalhista. Se quiser compensar, diga em qual dia.`);
    return;
  }
  avisos.push(`Para manter as horas, ${primeiro(t)} passa a trabalhar no dia ${c.dia} (${DIAS_SEMANA_LONGO[c.semana].toLowerCase()}), que era folga.`);
}

/** Trabalho em um dia; compensa com folga em outro dia da mesma semana (o de maior cobertura). */
function darTrabalho(ctx, t, iso, { compensar = true, protegidos = new Set(), entrada, saida, avisos }) {
  const linha = (ctx.celulas[t.id] ||= {});
  const cel = linha[iso];
  const dia = ctx.porIso.get(iso);
  if (travado(cel)) { avisos.push(`${primeiro(t)} está de ${cel.tipo === 'FERIAS' ? 'férias' : 'afastamento'} no dia ${dia.dia}; não mexi.`); return; }
  const novo = trabalho(t, entrada, saida);
  if (ehTrabalho(cel) && cel.entrada === novo.entrada && cel.saida === novo.saida) { avisos.push(`${primeiro(t)} já trabalha no dia ${dia.dia}.`); return; }
  linha[iso] = novo;
  if (!compensar || t.regime === '12x36' || ehTrabalho(cel)) return;
  const candidatos = diasDaSemana(ctx, dia).filter((d) => d.iso !== iso && !protegidos.has(d.iso) && ehTrabalho(linha[d.iso]));
  if (!candidatos.length) return;
  candidatos.sort((a, b) => trabalhandoNoDia(ctx, b.iso, t.id) - trabalhandoNoDia(ctx, a.iso, t.id) || Math.abs(a.dia - dia.dia) - Math.abs(b.dia - dia.dia));
  const c = melhorCandidato(ctx, t, candidatos, { tipo: 'FOLGA' });
  linha[c.iso] = { tipo: 'FOLGA' };
  avisos.push(`Para não passar das horas, ${primeiro(t)} ganha folga no dia ${c.dia} (${DIAS_SEMANA_LONGO[c.semana].toLowerCase()}).`);
}

let LISTA_ATUAL = [];
/** Primeiro nome; se outro trabalhador tem o mesmo, os dois primeiros nomes. */
const primeiro = (t) => {
  const p = t.nome.split(/\s+/);
  const repetido = LISTA_ATUAL.some((o) => o.id !== t.id && norm(o.nome.split(/\s+/)[0]) === norm(p[0]));
  return repetido ? p.slice(0, 2).join(' ') : p[0];
};
const nomeSemana = (s) => (s === 0 || s === 6 ? `aos ${DIAS_SEMANA_LONGO[s].toLowerCase()}s` : `às ${DIAS_SEMANA_LONGO[s].toLowerCase()}s`);
const nomes = (ts) => {
  const n = ts.map((t) => t.nome);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}` : n[0] || '';
};

/* ---------------- Ações ---------------- */

/**
 * Executa uma lista de ações sobre a escala e devolve a proposta.
 * ação: { acao, pessoas:[t], isos:[], de, para, entrada, saida, quantidade, texto, semanas:[] }
 */
export function executarAcoes(acoes, escala, trabalhadores, opcoes = {}) {
  LISTA_ATUAL = trabalhadores;
  const ctx = contexto(escala, trabalhadores, opcoes);
  const avisos = [];
  const feitos = [];
  const notas = [];
  const sugestoesExtras = [];
  let ajustes = [];

  for (const a of acoes) {
    const ps = a.pessoas || [];
    const protegidos = new Set(a.isos || []);
    switch (a.acao) {
      case 'folga':
        for (const t of ps) for (const iso of a.isos) darFolga(ctx, t, iso, { compensar: a.compensar !== false, protegidos, avisos });
        feitos.push(`Folga para ${nomes(ps)} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      case 'folga_semana':
        // escolhe o melhor dia da semana para a folga: mais colegas trabalhando e menos alertas
        for (const t of ps) {
          const linha = (ctx.celulas[t.id] ||= {});
          const semana = diasDaSemana(ctx, ctx.porIso.get(a.isos[0]));
          const cands = semana.filter((d) => ehTrabalho(linha[d.iso]) && !ctx.feriados[d.iso]);
          if (!cands.length) { avisos.push(`${primeiro(t)} não trabalha em nenhum dia dessa semana.`); continue; }
          cands.sort((x, y) => trabalhandoNoDia(ctx, y.iso, t.id) - trabalhandoNoDia(ctx, x.iso, t.id));
          const d = melhorCandidato(ctx, t, cands, { tipo: 'FOLGA' });
          darFolga(ctx, t, d.iso, { protegidos: new Set(), avisos });
          feitos.push(`Escolhi o dia ${d.dia} (${DIAS_SEMANA_LONGO[d.semana].toLowerCase()}) para a folga de ${primeiro(t)}: é o dia com mais colegas trabalhando (${trabalhandoNoDia(ctx, d.iso, t.id)}).`);
        }
        break;
      case 'trabalho':
        for (const t of ps) for (const iso of a.isos) darTrabalho(ctx, t, iso, { compensar: a.compensar !== false, protegidos, entrada: a.entrada, saida: a.saida, avisos });
        feitos.push(`${nomes(ps)} trabalha${ps.length > 1 ? 'm' : ''} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}${a.entrada ? `, das ${a.entrada} às ${a.saida || ps[0]?.saida}` : ''}.`);
        break;
      case 'substituir': {
        // pessoas[0] sai (folga), pessoas[1] cobre (trabalho)
        const [sai, entra] = ps;
        for (const iso of a.isos) {
          const cel = ctx.celulas[sai.id]?.[iso];
          darFolga(ctx, sai, iso, { protegidos, avisos });
          darTrabalho(ctx, entra, iso, { protegidos, avisos, entrada: ehTrabalho(cel) ? cel.entrada : undefined, saida: ehTrabalho(cel) ? cel.saida : undefined });
        }
        feitos.push(`${entra.nome} cobre ${sai.nome} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      }
      case 'horario':
        for (const t of ps) for (const iso of a.isos) {
          const cel = ctx.celulas[t.id]?.[iso];
          if (travado(cel)) { avisos.push(`${primeiro(t)} não trabalha no dia ${Number(iso.slice(8))} (${cel.tipo === 'FERIAS' ? 'férias' : 'afastamento'}).`); continue; }
          const ent = a.entrada || (ehTrabalho(cel) ? cel.entrada : t.entrada);
          const sai = a.saida || (ehTrabalho(cel) ? cel.saida : t.saida);
          if (!ehTrabalho(cel)) darTrabalho(ctx, t, iso, { protegidos, avisos, entrada: ent, saida: sai });
          else ctx.celulas[t.id][iso] = trabalho(t, ent, sai);
        }
        feitos.push(`Horário de ${nomes(ps)} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}: ${a.entrada || '—'} às ${a.saida || '—'}.`);
        break;
      case 'ferias':
      case 'afastamento':
      case 'compensacao':
      case 'feriado':
        for (const t of ps) for (const iso of a.isos) (ctx.celulas[t.id] ||= {})[iso] = { tipo: TIPO_ACAO[a.acao] };
        feitos.push(`${{ ferias: 'Férias', afastamento: 'Afastamento', compensacao: 'Compensação', feriado: 'Feriado' }[a.acao]} para ${nomes(ps)} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      case 'definir': {
        // valor exato do dia, sem compensação (usado pelas IAs pela internet, que planejam sozinhas)
        const rot = { TRABALHO: 'trabalho', FOLGA: 'folga', FERIAS: 'férias', AFAST: 'afastamento', COMP: 'compensação', FERIADO: 'feriado' }[a.tipo];
        if (!rot) break;
        for (const t of ps) for (const iso of a.isos) {
          (ctx.celulas[t.id] ||= {})[iso] = a.tipo === 'TRABALHO' ? trabalho(t, a.entrada, a.saida) : { tipo: a.tipo };
        }
        feitos.push(`${nomes(ps)}: ${rot}${a.tipo === 'TRABALHO' && a.entrada ? ` (${a.entrada} às ${a.saida || '—'})` : ''} no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      }
      case 'liberar':
        // tira férias/afastamento e volta ao padrão do regime
        for (const t of ps) for (const iso of a.isos) (ctx.celulas[t.id] ||= {})[iso] = trabalho(t);
        feitos.push(`${nomes(ps)} volta a trabalhar no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      case 'trocar': {
        const t = ps[0];
        const linha = (ctx.celulas[t.id] ||= {});
        const x = linha[a.de];
        if (JSON.stringify(x) === JSON.stringify(linha[a.para])) {
          avisos.push(`Nos dias ${Number(a.de.slice(8))} e ${Number(a.para.slice(8))}, ${primeiro(t)} já está igual (${x?.tipo === 'TRABALHO' ? 'trabalho' : (x?.tipo || '').toLowerCase()}). Para dar folga em um dia, escreva "folga para ${primeiro(t)} no dia ${Number(a.para.slice(8))}".`);
          break;
        }
        linha[a.de] = linha[a.para];
        linha[a.para] = x;
        feitos.push(`Troquei o dia ${Number(a.de.slice(8))} pelo dia ${Number(a.para.slice(8))} de ${t.nome}.`);
        break;
      }
      case 'permutar': {
        // duas pessoas trocam o dia entre si
        const [p1, p2] = ps;
        for (const iso of a.isos) {
          const l1 = (ctx.celulas[p1.id] ||= {});
          const l2 = (ctx.celulas[p2.id] ||= {});
          const c1 = l1[iso];
          const c2 = l2[iso];
          l1[iso] = ehTrabalho(c2) ? trabalho(p1, c2.entrada, c2.saida) : c2 ? { ...c2 } : trabalho(p1);
          l2[iso] = ehTrabalho(c1) ? trabalho(p2, c1.entrada, c1.saida) : c1 ? { ...c1 } : trabalho(p2);
        }
        feitos.push(`${p1.nome} e ${p2.nome} trocam entre si no${a.isos.length > 1 ? 's' : ''} ${listaDias(a.isos)}.`);
        break;
      }
      case 'semana_folga':
        for (const t of ps) {
          const isos = ctx.dias.filter((d) => a.semanas.includes(d.semana)).map((d) => d.iso);
          for (const iso of isos) darFolga(ctx, t, iso, { protegidos: new Set(isos), avisos: [] });
        }
        feitos.push(`${nomes(ps)} sem trabalho ${a.semanas.map(nomeSemana).join(' e ')} neste mês (compensado em outros dias da semana).`);
        avisos.push('Para valer nos próximos meses, defina isso como folga fixa no cadastro do trabalhador.');
        break;
      case 'semana_trabalho':
        for (const t of ps) {
          const isos = ctx.dias.filter((d) => a.semanas.includes(d.semana)).map((d) => d.iso);
          for (const iso of isos) darTrabalho(ctx, t, iso, { protegidos: new Set(isos), avisos: [] });
        }
        feitos.push(`${nomes(ps)} trabalha ${a.semanas.map(nomeSemana).join(' e ')} neste mês.`);
        break;
      case 'minimo':
      case 'otimizar': {
        const minimo = a.acao === 'minimo' ? a.quantidade : a.quantidade || 0;
        const foco = ps.length ? new Set(ps.map((t) => t.id)) : null;
        const fixas = trabalhadores.filter((t) => t.regime !== '12x36' && !(t.folgaAutomatica || !(t.folgas || []).length));
        const opt = { setores: opcoes.setores, funcionamento: ctx.funcionamento, minimo, focoIds: foco, incluirFixas: Boolean(a.incluirFixas) };
        const medir = (cel) => otimizarEscala(escala, trabalhadores, cel, { ...opt, tempoMs: 0 }).antes;
        const m0 = medir(ctx.celulas);
        const alertasAntes = validarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores).length;
        // 1º elimina alertas refazendo as linhas problemáticas; 2º equilibra trocando folgas na semana
        const refeitos = foco ? 0 : refazerLinhasComAlerta(ctx, escala, trabalhadores);
        const r = otimizarEscala(escala, trabalhadores, ctx.celulas, opt);
        Object.assign(ctx.celulas, r.celulas);
        const fds = foco ? 0 : garantirFimDeSemana(ctx, escala, trabalhadores.filter((t) => a.incluirFixas || folgaAutomatica(t)), avisos);
        const m1 = medir(ctx.celulas);
        const alertasDepois = validarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores).length;
        const pct = m0.desvio > 0 ? Math.round((1 - m1.desvio / m0.desvio) * 100) : 0;
        const partes = [`alertas ${alertasAntes} → ${alertasDepois}`];
        if (minimo) partes.push(`dias abaixo de ${minimo} pessoa(s) ${m0.faltando} → ${m1.faltando}`);
        if (pct > 0) partes.push(`cobertura ${pct}% mais equilibrada entre os dias`);
        if (m1.domingos < m0.domingos) partes.push(`domingos mais bem divididos (diferença ${m0.domingos} → ${m1.domingos})`);
        if (refeitos) partes.push(`${refeitos} linha(s) refeitas para eliminar alertas`);
        if (fds) partes.push(`fim de semana de folga garantido para ${fds} pessoa(s)`);
        const r1 = { ...r, depois: m1 };
        feitos.push(r.trocas || refeitos || fds
          ? `Otimizei a escala: ${r.trocas} troca(s) de folga dentro da mesma semana; ${partes.join('; ')}.`
          : 'Não encontrei troca de folga que melhore a escala: ela já está no melhor equilíbrio possível com as folgas automáticas.');
        if (minimo && r1.depois.faltando) avisos.push(`Ainda há ${r1.depois.faltando} dia(s) com menos de ${minimo} pessoa(s): falta gente na equipe para cobrir todos os dias sem quebrar o descanso semanal.`);
        if (fixas.length && !a.incluirFixas) {
          avisos.push(`${fixas.length} pessoa(s) têm folga fixa no cadastro (${fixas.slice(0, 5).map(primeiro).join(', ')}${fixas.length > 5 ? '…' : ''}) e ficaram como estão. Para mexer nelas também, peça "otimizar incluindo folgas fixas".`);
          sugestoesExtras.push(minimo ? `Pelo menos ${minimo} pessoas por dia incluindo folgas fixas` : 'Otimizar incluindo folgas fixas');
        } else if (a.incluirFixas && fixas.length) avisos.push('Mudei também folgas que eram fixas no cadastro, só neste mês; o cadastro não muda.');
        break;
      }
      case 'corrigir': {
        const base = { ...escala, celulas: ctx.celulas };
        const antes = validarEscala(base, trabalhadores);
        const ids = new Set(antes.map((x) => x.trabalhadorId));
        if (!ids.size) { avisos.push('A escala não tem alertas trabalhistas.'); break; }
        // 1º: otimização focada em quem tem alerta (mexe pouco); 2º: refaz só as linhas que ainda tiverem alerta
        // a lei vem antes do cadastro: aqui também se mexe em folgas fixas
        const r = otimizarEscala(escala, trabalhadores, ctx.celulas, { setores: opcoes.setores, funcionamento: ctx.funcionamento, focoIds: ids, tempoMs: 1200, incluirFixas: true });
        Object.assign(ctx.celulas, r.celulas);
        const refeitos = refazerLinhasComAlerta(ctx, escala, trabalhadores);
        const fds = garantirFimDeSemana(ctx, escala, trabalhadores, avisos);
        const depois = validarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores);
        feitos.push(`Corrigi o que foi possível: alertas ${antes.length} → ${depois.length}${r.trocas ? ` (${r.trocas} troca(s) de folga na mesma semana` : ' ('}${refeitos ? `${r.trocas ? '; ' : ''}${refeitos} linha(s) refeitas` : ''}${fds ? `${r.trocas || refeitos ? '; ' : ''}fim de semana de folga garantido para ${fds} pessoa(s)` : ''}).`.replace(' ()', ''));
        if (depois.length) {
          const regras = [...new Set(depois.map((x) => x.regra))];
          avisos.push(`Restam alertas de: ${regras.join(', ')}. Eles dependem do cadastro (horário, regime, número de pessoas) ou são só lembretes; veja os detalhes em "quais os alertas?".`);
        }
        break;
      }
      case 'remontar': {
        const aj = [];
        const novas = gerarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores, { funcionamento: ctx.funcionamento, ajustes: aj });
        Object.assign(ctx.celulas, novas);
        ajustes = aj;
        feitos.push('Montei a escala de novo, automaticamente (férias, afastamentos e compensações foram mantidos).');
        break;
      }
      case 'nota': {
        const isos = a.isos?.length ? a.isos : [ctx.dias[0].iso];
        for (const iso of isos) notas.push({ iso, trabalhadorId: ps[0]?.id || null, texto: a.texto });
        feitos.push(`Anotação ${ps[0] ? `de ${ps[0].nome} ` : ''}no ${listaDias(isos)}: "${a.texto}".`);
        break;
      }
      default:
        break;
    }
  }

  // diferenças em relação à escala atual
  const mudancas = [];
  for (const t of trabalhadores) {
    for (const d of ctx.dias) {
      const de = escala.celulas?.[t.id]?.[d.iso] || null;
      const para = ctx.celulas[t.id]?.[d.iso] || null;
      if (JSON.stringify(de) !== JSON.stringify(para) && para) mudancas.push({ trabalhadorId: t.id, nome: t.nome, iso: d.iso, dia: d.dia, semana: d.semana, de, para });
    }
  }
  mudancas.sort((a, b) => a.iso.localeCompare(b.iso) || a.nome.localeCompare(b.nome));
  const antes = validarEscala(escala, trabalhadores).length;
  const depois = validarEscala({ ...escala, celulas: ctx.celulas }, trabalhadores).length;
  // mudança no total de horas, sempre informada
  if (mudancas.length) {
    const h0 = calcularRelatorio(escala, trabalhadores).totais.previstoMes;
    const h1 = calcularRelatorio({ ...escala, celulas: ctx.celulas }, trabalhadores).totais.previstoMes;
    if (h0 !== h1) avisos.push(`Horas da equipe no mês: ${fmtHoras(h0)} → ${fmtHoras(h1)} (${h1 > h0 ? '+' : '−'}${fmtHoras(Math.abs(h1 - h0))}).`);
  }
  return { feitos, avisos: [...new Set(avisos)], mudancas, notas, ajustes, celulas: ctx.celulas, antes, depois, botoes: sugestoesExtras };
}

/* ---------------- Perguntas ---------------- */

function responderPergunta(tx, escala, trabalhadores, pessoas, datas) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const cel = (t, iso) => escala.celulas?.[t.id]?.[iso];
  const isos = datas.isos.length ? datas.isos : datas.semanaSemNumero.length ? dias.filter((d) => datas.semanaSemNumero.includes(d.semana)).map((d) => d.iso) : [];

  if (/\balert|problema|erro|irregular|clt|lei\b/.test(tx)) {
    const al = validarEscala(escala, trabalhadores).filter((a) => !pessoas.length || pessoas.some((p) => p.t.id === a.trabalhadorId));
    if (!al.length) return 'Nenhum alerta trabalhista nesta escala. ✓';
    const linhas = al.slice(0, 8).map((a) => `• ${a.nome}: ${a.mensagem}`);
    return `${al.length} alerta(s):\n${linhas.join('\n')}${al.length > 8 ? `\n… e mais ${al.length - 8}.` : ''}\nSe quiser, diga "corrigir os alertas".`;
  }
  if (/\bhoras?\b|\bcarga\b/.test(tx)) {
    const rel = calcularRelatorio(escala, trabalhadores);
    const alvo = pessoas.length ? rel.linhas.filter((l) => pessoas.some((p) => p.t.id === l.trabalhador.id)) : rel.linhas;
    if (!alvo.length) return 'Não encontrei esse trabalhador nesta escala.';
    const linhas = alvo.slice(0, 15).map((l) => `• ${l.trabalhador.nome}: ${fmtHoras(l.previstoMes)} no mês (semanas: ${l.previstoSemana.map(fmtHoras).join(' · ')})`);
    return `${linhas.join('\n')}${alvo.length > 15 ? `\n… e mais ${alvo.length - 15}. Veja o botão Relatório.` : ''}`;
  }
  if (pessoas.length && /\bfolg|\bquando\b|\bdias?\b.*\btrabalh/.test(tx) && !isos.length) {
    return pessoas.map(({ t }) => {
      const fol = dias.filter((d) => cel(t, d.iso)?.tipo === 'FOLGA').map((d) => d.iso);
      const outros = dias.filter((d) => ['FERIAS', 'AFAST', 'COMP', 'FERIADO'].includes(cel(t, d.iso)?.tipo)).map((d) => `${d.dia} (${cel(t, d.iso).tipo.toLowerCase()})`);
      return `${t.nome} folga nos ${listaDias(fol).replace(/^dias? /, 'dias ') || '— nenhum dia'}${outros.length ? `; outros: ${outros.join(', ')}` : ''}.`;
    }).join('\n');
  }
  if (isos.length) {
    const quer = /\bfolg|descans|livre/.test(tx) ? 'FOLGA' : /\bferias\b/.test(tx) ? 'FERIAS' : /\bafast|atestado/.test(tx) ? 'AFAST' : 'TRABALHO';
    const rotulo = { FOLGA: 'de folga', FERIAS: 'de férias', AFAST: 'afastado(s)', TRABALHO: 'trabalhando' }[quer];
    const linhas = isos.slice(0, 10).map((iso) => {
      const d = dias.find((x) => x.iso === iso);
      const lista = trabalhadores.filter((t) => cel(t, iso)?.tipo === quer).map((t) => (quer === 'TRABALHO' ? `${primeiro(t)} (${cel(t, iso).entrada}–${cel(t, iso).saida})` : primeiro(t)));
      return `• ${DIAS_SEMANA[d.semana]} ${d.dia}: ${lista.length ? `${lista.length} — ${lista.join(', ')}` : 'ninguém'}`;
    });
    return `${rotulo[0].toUpperCase()}${rotulo.slice(1)}:\n${linhas.join('\n')}${isos.length > 10 ? `\n… e mais ${isos.length - 10} dia(s).` : ''}`;
  }
  if (/\bmenos gente|cobertura|desfalc|vazio/.test(tx)) {
    const conta = dias.map((d) => ({ d, n: trabalhadores.filter((t) => cel(t, d.iso)?.tipo === 'TRABALHO').length }));
    conta.sort((a, b) => a.n - b.n);
    return `Dias com menos gente trabalhando:\n${conta.slice(0, 6).map(({ d, n }) => `• ${DIAS_SEMANA[d.semana]} ${d.dia}: ${n}`).join('\n')}`;
  }
  return null;
}

/* ---------------- Interpretação por regras ---------------- */

/** Qual cálculo o texto pede (ou null). */
function qualCalculo(tx, temPessoa) {
  const verbo = /\b(calcul|soma|some|total|quant[oa]s?|mostr|list|relatorio|tabela|resumo|ver |veja|quais)/.test(tx);
  if (/\bhoras? extras?\b|\bextras?\b|acima de 44|excedent|passa(?:m|ndo)? de 44/.test(tx)) return 'extras';
  if (/\bcobertura\b|\bpessoas? por dia\b|quant[oa]s? (?:pessoas|trabalhadores|funcionarios) (?:trabalham|por dia|em cada dia)|\bpor dia\b.*\btrabalh/.test(tx) && !/\bdias?\s+\d/.test(tx)) return 'cobertura';
  if ((verbo || /^(domingos|feriados)\b/.test(tx)) && /\bdomingos?\b|\bferiados?\b/.test(tx) && /\btrabalh/.test(tx) && !/\bdias?\s+\d/.test(tx)) return 'domingos';
  if ((verbo || /^folgas\b/.test(tx)) && /\bfolgas?\b/.test(tx) && (/\b(cada|todos|equipe|quantas folgas)\b/.test(tx) || /^folgas( do mes| de todos)?$/.test(tx))) return 'folgas';
  if (/\bhoras?\b|\bcarga horaria\b|\bjornada\b/.test(tx) && (verbo || /\?$/.test(tx)) && !temPessoa) return 'horas';
  if (/^calcul/.test(tx)) return 'horas';
  return null;
}

/**
 * Grupo citado no texto: "todos", "todo mundo", "a equipe", o nome de um setor,
 * "as mulheres", "os homens", "os do 12x36". Retorna { rotulo, membros } ou null.
 */
export function encontrarGrupo(texto, trabalhadores, setores = []) {
  const tx = ` ${norm(texto).replace(/[^a-z0-9]+/g, ' ')} `;
  for (const s of setores) {
    const n = norm(s.nome).trim();
    if (n.length >= 3 && tx.includes(` ${n} `)) {
      const membros = trabalhadores.filter((t) => t.setorId === s.id);
      if (membros.length) return { rotulo: s.nome, membros };
    }
  }
  if (/ (?:todo mundo|toda (?:a )?equipe|a equipe|equipe toda|todos os (?:trabalhadores|funcionarios|colaboradores)|geral) /.test(tx) || / (?:todos|todas) (?!os |as |dias|semanas?)/.test(tx)) {
    return { rotulo: 'todos', membros: trabalhadores };
  }
  if (/ (?:as )?mulheres /.test(tx)) { const m = trabalhadores.filter((t) => t.sexo === 'F'); if (m.length) return { rotulo: 'as mulheres', membros: m }; }
  if (/ (?:os )?homens /.test(tx)) { const m = trabalhadores.filter((t) => t.sexo === 'M'); if (m.length) return { rotulo: 'os homens', membros: m }; }
  if (/ 12x36 | vigias? | plantonistas? /.test(tx)) { const m = trabalhadores.filter((t) => t.regime === '12x36'); if (m.length) return { rotulo: '12x36', membros: m }; }
  return null;
}

/** Divide um texto com vários pedidos ("folga para a Ana no dia 24; Bia de férias do 10 ao 20"). */
export function dividirPedidos(texto) {
  const partes = String(texto).split(/\s*(?:[;\n]+|\.\s+(?=[A-Za-zÀ-ú])|,?\s+e depois\s+|,?\s+e tambem\s+|,?\s+e também\s+|,?\s+alem disso\s+|,?\s+além disso\s+)\s*/).map((p) => p.trim()).filter((p) => p.length > 2);
  return partes.length ? partes : [String(texto)];
}

const RE_PERGUNTA = /^\s*(quem|quantas?|quantos|quais?|quando|como esta|tem |ha |existe|mostr|list|ver |veja)|\?\s*$/;

/**
 * Entende um pedido sem IA. Retorna:
 *  { tipo: 'acoes', acoes } | { tipo: 'resposta', texto } | { tipo: 'duvida', texto } | null (não entendeu)
 */
export function interpretar(texto, escala, trabalhadores, opcoes = {}) {
  LISTA_ATUAL = trabalhadores;
  const tx = norm(texto).trim();
  if (!tx) return null;
  if (/^(desfa[zc]\w*|desfazer|volt\w* (?:como estava|atras)|cancel\w* (?:a )?ultima)/.test(tx)) return { tipo: 'desfazer' };
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/.test(tx) && tx.length < 25) return { tipo: 'resposta', texto: `Olá! ${AJUDA}` };
  if (/\b(ajuda|o que voce faz|o que vc faz|como (?:usar|funciona)|comandos|exemplos?)\b/.test(tx)) return { tipo: 'resposta', texto: AJUDA };
  if (/^(obrigad|valeu|ok\b|certo|beleza|blz)/.test(tx) && tx.length < 20) return { tipo: 'resposta', texto: 'Por nada! Se precisar de mais algum ajuste, é só escrever.' };

  const { pessoas, ambiguas } = encontrarPessoas(texto, trabalhadores);
  const datas = lerDias(texto, escala);

  if (ambiguas.length) {
    const a = ambiguas[0];
    return { tipo: 'duvida', texto: `Há mais de uma pessoa com "${a.termo}": ${a.opcoes.map((t) => t.nome).join(', ')}. Pode escrever o nome completo?` };
  }

  // anotação (antes de tudo: o texto anotado pode ter qualquer palavra)
  const nota = texto.match(/\b(?:anot[ea]r?|anotacao|anotação|observa[çc][ãa]o|obs|lembrete|registr[ea]r?|nota)\b[^:]*:\s*(.+)$/i);
  if (nota) {
    return { tipo: 'acoes', acoes: [{ acao: 'nota', pessoas: pessoas.slice(0, 1).map((p) => p.t), isos: datas.isos, texto: nota[1].trim().slice(0, 300) }] };
  }

  // revisão completa
  if (/\b(revis|revej|rever\b|analis|avali|verifi|confer|auditor|diagnost|esta (?:boa|certa|correta|ok)|ta (?:boa|certa)|como esta a escala|pontos? fracos?|o que (?:esta|ta) errado|tem (?:algum )?problema)/.test(tx) && !pessoas.length) {
    const r = revisarEscala(escala, trabalhadores, opcoes);
    return { tipo: 'resposta', texto: textoRevisao(r), botoes: r.comandos };
  }
  // otimização geral
  if (/\b(otimiz|equilibr|balance|melhor[ae]r?\b|melhore|deix\w* (?:a escala )?melhor|distribu\w* melhor|organiz\w* (?:a escala|melhor|as folgas)|justa|justo)/.test(tx) && !/\?$/.test(tx)) {
    const min = tx.match(/\b(?:pelo menos|no minimo|minimo de|ao menos)\s+(\d{1,2})/);
    const g = encontrarGrupo(texto, trabalhadores, opcoes.setores);
    return { tipo: 'acoes', acoes: [{ acao: 'otimizar', incluirFixas: /\b(fixas?|inclusive|incluindo|tudo)\b/.test(tx), quantidade: min ? Number(min[1]) : 0, pessoas: pessoas.length ? pessoas.map((p) => p.t) : g ? g.membros : [] }] };
  }
  // cálculos (o pedido de mínimo por dia é ação, não cálculo)
  const calc = /\b(?:pelo menos|no minimo|minimo de|ao menos)\s+\d/.test(tx) ? null : qualCalculo(tx, pessoas.length);
  if (calc) {
    const g = encontrarGrupo(texto, trabalhadores, opcoes.setores);
    const alvo = pessoas.length ? pessoas.map((p) => p.t) : g ? g.membros : null;
    const r = calcular(calc, escala, trabalhadores, { ...opcoes, pessoas: alvo });
    return { tipo: 'resposta', texto: r.texto, tabela: r.tabela };
  }

  if (RE_PERGUNTA.test(tx) && !/^(pode|poderia|da para|consegue)/.test(tx)) {
    const r = responderPergunta(tx, escala, trabalhadores, pessoas, datas);
    if (r) return { tipo: 'resposta', texto: r };
  }

  // ações sem pessoa
  if (/\b(corrig|resolv|arrum|consert|elimin|tir[ae]r?)\w*\b.*\b(alerta|problema|erro|irregularidade)/.test(tx) || /^corrigir\b/.test(tx)) return { tipo: 'acoes', acoes: [{ acao: 'corrigir' }] };
  if (/\b(mont|ger|refaz|refa[cz]|cri)\w*\b.*\b(de novo|novamente|outra vez|do zero|automatic)/.test(tx) || /\bremont/.test(tx)) return { tipo: 'acoes', acoes: [{ acao: 'remontar' }] };
  const min = tx.match(/\b(?:pelo menos|no minimo|minimo de|minimo|ao menos|sempre)\s+(\d{1,2})\s*(?:pessoas?|trabalhadores?|funcionarios?|colaboradores?|vigias?|por dia)/);
  if (min) return { tipo: 'acoes', acoes: [{ acao: 'minimo', incluirFixas: /\b(fixas?|inclusive|incluindo|tudo)\b/.test(tx), quantidade: Number(min[1]), pessoas: pessoas.map((p) => p.t) }] };
  if (/\brodizio\b.*\bdomingo|\bdomingo.*\brodizio\b/.test(tx)) return { tipo: 'duvida', texto: 'A montagem automática já faz o rodízio de domingos (mulheres a cada 2 semanas; demais a cada 3) e garante um fim de semana completo de folga no mês. Quer que eu monte a escala de novo? Escreva "montar de novo".' };

  const grupo = !pessoas.length ? encontrarGrupo(texto, trabalhadores, opcoes.setores) : null;
  if (grupo) for (const t of grupo.membros) pessoas.push({ t, pos: 0 });
  if (!pessoas.length) {
    if (/\b(folg|trabalh|ferias|atestado|afast|troc|horario|entra)/.test(tx)) {
      return { tipo: 'duvida', semPessoa: true, texto: `Não encontrei o nome do trabalhador. Nesta escala estão: ${trabalhadores.slice(0, 12).map(primeiro).join(', ')}${trabalhadores.length > 12 ? '…' : ''}.` };
    }
    return null;
  }

  const ps = pessoas.map((p) => p.t);
  if (datas.relativo && datas.isos.length <= 1 && !/\bdias?\s+\d/.test(tx)) {
    return { tipo: 'duvida', semDia: true, texto: `Quais dias exatamente? Ex.: "do dia 26 ao 31" ou "dias 26, 27 e 28".` };
  }
  const precisaDia = () => {
    if (datas.semanaSemNumero.length) {
      const d = diasDoMes(escala.ano, escala.mes).filter((x) => datas.semanaSemNumero.includes(x.semana)).map((x) => x.dia);
      return { tipo: 'duvida', texto: `Qual ${DIAS_SEMANA_LONGO[datas.semanaSemNumero[0]].toLowerCase()}? Dias ${d.join(', ')}. Ou escreva "${[0, 6].includes(datas.semanaSemNumero[0]) ? 'todos os' : 'todas as'} ${DIAS_SEMANA_LONGO[datas.semanaSemNumero[0]].toLowerCase()}s".` };
    }
    if (datas.foraDoMes.length) return { tipo: 'duvida', texto: `O dia ${datas.foraDoMes[0]} não está em ${MESES[escala.mes - 1]} de ${escala.ano}, mês desta escala.` };
    return { tipo: 'duvida', semDia: true, texto: 'Em qual dia? Ex.: "dia 24", "dias 10 e 11" ou "do dia 10 ao 20".' };
  };

  // trocar folga de um dia para outro
  if (/\b(troc|mud|pass|mov|transfer|jog|empurr|adi)\w*/.test(tx) && ps.length === 1 && datas.isos.length === 2) {
    const ordem = [...norm(texto).matchAll(/\b(\d{1,2})\b/g)].map((m) => Number(m[1]));
    const [x, y] = datas.isos;
    const primeiroCitado = ordem.find((n) => n === Number(x.slice(8)) || n === Number(y.slice(8)));
    const de = primeiroCitado === Number(y.slice(8)) ? y : x;
    const para = de === x ? y : x;
    return { tipo: 'acoes', acoes: [{ acao: 'trocar', pessoas: ps, de, para }] };
  }
  // duas pessoas trocam entre si
  if (/\b(troc|permut|invert)\w*/.test(tx) && ps.length === 2 && datas.isos.length && !/\bno lugar\b/.test(tx)) {
    return { tipo: 'acoes', acoes: [{ acao: 'permutar', pessoas: ps, isos: datas.isos }] };
  }
  // substituição: "Bia trabalha no lugar da Ana dia 13" / "Bia cobre a Ana"
  if (ps.length === 2 && /\b(no lugar|substitu|cobr[ei]|cobrindo|cobrir)\w*/.test(tx)) {
    if (!datas.isos.length) return precisaDia();
    const posLugar = norm(texto).search(/\b(no lugar d[aoe]s?|substitu\w*|cobr\w*)\b/);
    // quem aparece depois da expressão é quem sai; com "dela/dele" é o primeiro citado
    let sai = pessoas.find((p) => p.pos > posLugar)?.t;
    if (/\blugar del[ae]\b/.test(tx) || !sai) sai = pessoas[0].t;
    const entra = ps.find((t) => t.id !== sai.id);
    return { tipo: 'acoes', acoes: [{ acao: 'substituir', pessoas: [sai, entra], isos: datas.isos }] };
  }

  const negaTrabalho = /\bn[ao]o (?:vai |pode |vem |ira |quer |deve |consegue )?(?:trabalhar|trabalha|vir|vem)\b|\bsem trabalhar\b|\bdispens|\bfolg|\bdescans|\blivre\b|\bfora\b/.test(tx);

  if (/\bferias\b/.test(tx)) {
    if (/\b(tir|cancel|remov|exclu|apag|volt)\w*/.test(tx)) return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'liberar', pessoas: ps, isos: datas.isos }] } : precisaDia();
    return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'ferias', pessoas: ps, isos: datas.isos }] } : precisaDia();
  }
  if (/\b(atestado|afast|licenca|doente|medic|internad|cirurgi|operac|hospital|ausent|ausencia|acident|inss|maternidade|paternidade|luto|nojo|gala|casamento)/.test(tx)) {
    return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'afastamento', pessoas: ps, isos: datas.isos }] } : precisaDia();
  }
  if (/\bcompensa/.test(tx)) return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'compensacao', pessoas: ps, isos: datas.isos }] } : precisaDia();

  const hor = lerHorarios(texto);
  if ((hor.entrada || hor.saida) && /\b(entr|sai|horario|das\b|turno|\d{1,2}\s*h)/.test(tx) && !negaTrabalho) {
    const isos = datas.isos.length ? datas.isos : null;
    if (!isos) return precisaDia();
    return { tipo: 'acoes', acoes: [{ acao: 'horario', pessoas: ps, isos, entrada: hor.entrada, saida: hor.saida }] };
  }

  if (datas.isos.length && /\bsemana\b/.test(tx) && /\b(um dia|algum dia|melhor dia|escolh|qualquer dia|o melhor)\b/.test(tx) && (negaTrabalho || /\bfolg/.test(tx))) {
    return { tipo: 'acoes', acoes: [{ acao: 'folga_semana', pessoas: ps, isos: datas.isos.slice(0, 1) }] };
  }
  const semCompensar = /\bsem compensa|\bfolga extra|\bfolga a mais|\bhora extra|\bextra\b/.test(tx);
  if (negaTrabalho) {
    if (!datas.isos.length && !datas.semanaSemNumero.length && /\b(nunca|nao pode|nao trabalha)\b/.test(tx)) return precisaDia();
    if (/\b(nunca|nao pode|nao trabalha|nao vai trabalhar)\b.*\b(domingo|segunda|terca|quarta|quinta|sexta|sabado)s\b|\baos? (domingo|segunda|terca|quarta|quinta|sexta|sabado)s?\b/.test(tx) && datas.todos && !/\bdias?\s+\d/.test(tx)) {
      const sem = [...new Set(diasDoMes(escala.ano, escala.mes).filter((d) => datas.isos.includes(d.iso)).map((d) => d.semana))];
      return { tipo: 'acoes', acoes: [{ acao: 'semana_folga', pessoas: ps, semanas: sem }] };
    }
    return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'folga', pessoas: ps, isos: datas.isos, compensar: !semCompensar }] } : precisaDia();
  }
  if (/\b(trabalh|vem|vir|venha|plant|escal|cobr|ir trabalhar)\w*/.test(tx)) {
    if (datas.todos && /\baos? (domingo|segunda|terca|quarta|quinta|sexta|sabado)s?\b|\btodos? os|todas? as\b/.test(tx) && !/\bdias?\s+\d/.test(tx)) {
      const sem = [...new Set(diasDoMes(escala.ano, escala.mes).filter((d) => datas.isos.includes(d.iso)).map((d) => d.semana))];
      return { tipo: 'acoes', acoes: [{ acao: 'semana_trabalho', pessoas: ps, semanas: sem }] };
    }
    return datas.isos.length ? { tipo: 'acoes', acoes: [{ acao: 'trabalho', pessoas: ps, isos: datas.isos, compensar: !semCompensar }] } : precisaDia();
  }

  // perguntas sobre a pessoa sem verbo de ação
  if (RE_PERGUNTA.test(tx) || /\b(horas|alertas?|folgas?)\b/.test(tx)) {
    const r = responderPergunta(tx, escala, trabalhadores, pessoas, datas);
    if (r) return { tipo: 'resposta', texto: r };
  }
  return null;
}

/* ---------------- IA avançada: tradução do pedido em ações ---------------- */

export const ESQUEMA_ACOES = {
  type: 'object',
  properties: {
    resposta: { type: 'string' },
    acoes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          acao: { type: 'string', enum: ['definir', 'folga', 'folga_semana', 'trabalho', 'substituir', 'trocar', 'permutar', 'horario', 'ferias', 'afastamento', 'compensacao', 'liberar', 'semana_folga', 'minimo', 'otimizar', 'corrigir', 'remontar', 'nota'] },
          pessoas: { type: 'array', items: { type: 'string' } },
          dias: { type: 'array', items: { type: 'integer' } },
          de: { type: 'integer' },
          para: { type: 'integer' },
          diaSemana: { type: 'string' },
          tipo: { type: 'string', enum: ['TRABALHO', 'FOLGA', 'FERIAS', 'AFAST', 'COMP', 'FERIADO'] },
          entrada: { type: 'string' },
          saida: { type: 'string' },
          quantidade: { type: 'integer' },
          texto: { type: 'string' },
        },
        required: ['acao'],
      },
    },
  },
  required: ['resposta', 'acoes'],
};

/** Mensagens curtas (o modelo do navegador tem janela de 4 mil tokens). */
export function mensagensIA(pedido, escala, trabalhadores, historico = []) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const fer = feriadosNacionais(escala.ano);
  const alertas = validarEscala(escala, trabalhadores);
  const lista = trabalhadores.slice(0, 40).map((t) => {
    const fol = dias.filter((d) => escala.celulas?.[t.id]?.[d.iso]?.tipo === 'FOLGA').map((d) => d.dia);
    return `- ${t.nome} (${REGIMES[t.regime]?.nome || t.regime}, ${t.entrada}-${t.saida}; folgas: ${fol.join(',') || 'nenhuma'})`;
  });
  const sistema = `Você é o assistente de escalas do EscalaFlow (Brasil, CLT). Converta o pedido do gestor em ações JSON. Não invente nomes nem dias.
Ações possíveis (campo "acao"):
folga (pessoas, dias) · folga_semana (pessoas, dias=[um dia da semana desejada]: o sistema escolhe o melhor dia) · trabalho (pessoas, dias) · substituir (pessoas=[quem sai, quem cobre], dias) · trocar (pessoas=[1], de, para: move o que havia no dia "de" para o dia "para") · permutar (pessoas=[2], dias: trocam entre si) · horario (pessoas, dias, entrada "HH:MM", saida "HH:MM") · ferias (pessoas, dias) · afastamento (pessoas, dias: atestado/licença) · compensacao (pessoas, dias) · liberar (pessoas, dias: tira férias/afastamento) · semana_folga (pessoas, diaSemana: "sabado"...: não trabalha nesse dia da semana) · minimo (quantidade: pessoas por dia) · otimizar (equilibra folgas e cobertura) · corrigir (corrige alertas) · remontar (monta tudo de novo) · nota (texto, dias opcionais, pessoas opcional).
"dias" são números do mês (1 a ${dias.length}). Intervalos viram listas (10 a 13 → [10,11,12,13]).
Datas relativas: "depois do dia X" começa em X+1; "a semana toda depois do Natal" → [26,27,28,29,30,31]; "antes do dia X" termina em X-1. Use exatamente os dias que o gestor pediu.
Em "resposta", escreva uma frase curta em português para o gestor. Se for só uma pergunta ou conversa, responda em "resposta" com "acoes": [].
Responda SOMENTE o JSON: {"resposta": "...", "acoes": [...]}`;
  const ctx = [
    `Escala: ${MESES[escala.mes - 1]} de ${escala.ano}. Dia 1 = ${DIAS_SEMANA_LONGO[dias[0].semana].toLowerCase()}. Domingos: ${dias.filter((d) => d.semana === 0).map((d) => d.dia).join(', ')}.`,
    `Feriados: ${dias.filter((d) => fer[d.iso]).map((d) => `${d.dia} (${fer[d.iso]})`).join(', ') || 'nenhum'}.`,
    'Trabalhadores:',
    ...lista,
    `Alertas: ${alertas.length ? alertas.slice(0, 6).map((a) => `${a.nome}: ${a.mensagem}`).join(' | ') : 'nenhum'}.`,
  ].join('\n');
  // Sem histórico: com modelos pequenos, respostas anteriores contaminam a nova.
  void historico;
  return [
    { role: 'system', content: `${sistema}\n\n${ctx}` },
    { role: 'user', content: pedido.trim() },
  ];
}

function extrairJson(texto) {
  const limpo = String(texto || '').replace(/```(?:json)?/gi, '');
  const ini = limpo.indexOf('{');
  const fim = limpo.lastIndexOf('}');
  if (ini < 0 || fim <= ini) return null;
  try { return JSON.parse(limpo.slice(ini, fim + 1)); } catch { return null; }
}

/** Converte a resposta da IA em ações deste módulo. Retorna { resposta, acoes, problemas }. */
export function acoesDaIA(texto, escala, trabalhadores) {
  const json = extrairJson(texto);
  if (!json) return { resposta: '', acoes: [], problemas: ['A IA não respondeu no formato esperado.'] };
  const dias = diasDoMes(escala.ano, escala.mes);
  const isoDe = (n) => dias.find((d) => d.dia === Number(n))?.iso;
  const problemas = [];
  const acoes = [];
  for (const a of Array.isArray(json.acoes) ? json.acoes : []) {
    const pessoas = [];
    for (const nome of a.pessoas || []) {
      const { pessoas: ach } = encontrarPessoas(String(nome), trabalhadores);
      if (ach[0]) pessoas.push(ach[0].t); else problemas.push(`"${nome}" não está nesta escala.`);
    }
    const isos = (a.dias || []).map(isoDe).filter(Boolean);
    const precisaPessoa = !['minimo', 'otimizar', 'corrigir', 'remontar', 'nota'].includes(a.acao);
    if (precisaPessoa && !pessoas.length) continue;
    const ac = { acao: a.acao, pessoas, isos, entrada: /^\d{2}:\d{2}$/.test(a.entrada || '') ? a.entrada : undefined, saida: /^\d{2}:\d{2}$/.test(a.saida || '') ? a.saida : undefined };
    if (a.acao === 'trocar') { ac.de = isoDe(a.de); ac.para = isoDe(a.para); if (!ac.de || !ac.para) continue; }
    else if (a.acao === 'semana_folga') {
      const s = SEMANAS.findIndex((x) => norm(a.diaSemana || '').startsWith(x[0]));
      if (s < 0) continue;
      ac.semanas = [s];
    } else if (a.acao === 'minimo') { ac.quantidade = Math.max(1, Math.min(50, Number(a.quantidade) || 0)); if (!a.quantidade) continue; }
    else if (a.acao === 'definir') {
      ac.tipo = String(a.tipo || '').toUpperCase();
      if (!['TRABALHO', 'FOLGA', 'FERIAS', 'AFAST', 'COMP', 'FERIADO'].includes(ac.tipo) || !isos.length) continue;
    } else if (a.acao === 'nota') { ac.texto = String(a.texto || '').slice(0, 300); if (!ac.texto) continue; }
    else if (['substituir', 'permutar'].includes(a.acao) && pessoas.length < 2) continue;
    else if (precisaPessoa && !['corrigir', 'remontar'].includes(a.acao) && !isos.length) continue;
    acoes.push(ac);
  }
  return { resposta: typeof json.resposta === 'string' ? json.resposta.slice(0, 800) : '', acoes, problemas };
}

/** Texto curto de uma célula. */
export function descreverCelula(cel, tipos) {
  if (!cel) return '—';
  if (cel.tipo === 'TRABALHO') return `${cel.entrada}–${cel.saida}`;
  return tipos[cel.tipo]?.rotulo || cel.tipo;
}

export const dataCurta = (iso) => formatBr(iso).slice(0, 5);
export { ROTULO_ISO };

/* ---------------- IAs pela internet (Claude, GPT, Gemini) ---------------- */

const codigoCelula = (c) => {
  if (!c) return '-';
  if (c.tipo === 'TRABALHO') return `T${c.entrada || ''}-${c.saida || ''}`;
  return { FOLGA: 'F', FERIAS: 'FER', AFAST: 'AF', COMP: 'COMP', FERIADO: 'FERIADO' }[c.tipo] || c.tipo;
};

/**
 * Instruções e contexto completos para uma IA grande: a grade inteira, os alertas, as
 * horas e a revisão calculadas pelo EscalaFlow. Devolve { sistema, mensagens }.
 */
export function mensagensNuvem(pedido, escala, trabalhadores, historico = [], opcoes = {}) {
  LISTA_ATUAL = trabalhadores;
  const dias = diasDoMes(escala.ano, escala.mes);
  const fer = feriadosNacionais(escala.ano);
  const setorNome = (id) => (opcoes.setores || []).find((x) => x.id === id)?.nome;
  const alertas = validarEscala(escala, trabalhadores);
  const rel = calcularRelatorio(escala, trabalhadores);
  let revisao = '';
  try { revisao = textoRevisao(revisarEscala(escala, trabalhadores, opcoes)); } catch { /* sem revisão */ }
  const abertos = opcoes.funcionamento?.length ? opcoes.funcionamento.map((s) => DIAS_SEMANA_LONGO[s].toLowerCase()).join(', ') : 'todos os dias';

  const cab = dias.map((d) => `${d.dia}${DIAS_SEMANA[d.semana].slice(0, 3).toLowerCase()}${fer[d.iso] ? '*' : ''}`).join(' ');
  const linhas = trabalhadores.map((t) => {
    const r = rel.linhas.find((l) => l.trabalhador.id === t.id);
    const info = [setorNome(t.setorId), REGIMES[t.regime]?.nome || t.regime, `${t.entrada}-${t.saida}`, t.sexo === 'F' ? 'mulher' : t.sexo === 'M' ? 'homem' : '', t.regime === '12x36' ? 'ciclo 12x36' : folgaAutomatica(t) ? 'folga automática' : `folga fixa: ${(t.folgas || []).map((x) => DIAS_SEMANA[x]).join('/')}`, r ? `${fmtHoras(r.previstoMes)} no mês (semanas: ${r.previstoSemana.map(fmtHoras).join(' · ')})` : ''].filter(Boolean).join('; ');
    const cel = dias.map((d) => codigoCelula(escala.celulas?.[t.id]?.[d.iso])).join(' ');
    return `- ${t.nome} [${info}]\n  ${cel}`;
  });

  const sistema = `Você é o assistente de escalas de trabalho do EscalaFlow, no Brasil (CLT). Fala português do Brasil, de forma direta e prática, com o gestor de uma empresa.
Você pode: alterar a escala, revisar, calcular (horas, horas extras, cobertura, domingos, custos), explicar regras trabalhistas e sugerir melhorias. Use os dados abaixo; não invente nomes nem dias.

Regras que o EscalaFlow confere: jornada diária; 11h de interjornada; descanso semanal (no máximo 6 dias seguidos de trabalho); 44h semanais; mulheres não trabalham dois domingos seguidos (art. 386 da CLT); um fim de semana completo de folga por mês; amamentação; cobertura 24h no 12x36.

Para ALTERAR a escala, devolva ações. Quem aplica é o EscalaFlow, e o gestor confere antes. Ações (campo "acao"):
- definir: pessoas, dias, tipo (TRABALHO, FOLGA, FERIAS, AFAST, COMP, FERIADO), entrada e saida "HH:MM" opcionais. Valor exato, sem compensação automática. Prefira esta para mudanças planejadas por você; para manter as horas, inclua você mesmo a compensação.
- folga / trabalho (pessoas, dias): compensa sozinho na mesma semana para manter as horas.
- substituir (pessoas=[quem sai, quem cobre], dias) · trocar (pessoas=[1], de, para) · permutar (pessoas=[2], dias)
- horario (pessoas, dias, entrada, saida) · ferias / afastamento / compensacao / liberar (pessoas, dias)
- semana_folga (pessoas, diaSemana) · minimo (quantidade) · otimizar (quantidade opcional) · corrigir · remontar · nota (texto, dias e pessoas opcionais)
"dias" são números do mês (1 a ${dias.length}). Use os nomes como estão na lista.

Responda SEMPRE e SOMENTE com um JSON: {"resposta": "texto para o gestor", "acoes": [...]}.
Em "resposta": explique o que fez ou responda a pergunta, com números quando houver (pode usar listas com "•" e quebras de linha). Se for só pergunta ou conversa, "acoes": [].
Se faltar informação essencial, pergunte em "resposta" e não invente.`;

  const contextoTxt = [
    `Escala: ${MESES[escala.mes - 1]} de ${escala.ano}. Hoje: ${formatBr(hojeIso())}. A empresa abre: ${abertos}.`,
    `Feriados: ${dias.filter((d) => fer[d.iso]).map((d) => `${d.dia} (${fer[d.iso]})`).join(', ') || 'nenhum'} (marcados com * na grade).`,
    'Legenda: T08:00-17:00 = trabalho nesse horário; F = folga; FER = férias; AF = afastamento; COMP = compensação; FERIADO; - = vazio.',
    `Dias: ${cab}`,
    'Trabalhadores e grade (um código por dia, na ordem dos dias):',
    ...linhas,
    `Total da equipe no mês: ${fmtHoras(rel.totais.previstoMes)}.`,
    `Alertas atuais (${alertas.length}): ${alertas.length ? alertas.map((a) => `${a.nome}: ${a.regra}: ${a.mensagem}`).join(' | ') : 'nenhum'}.`,
    revisao ? `Revisão automática do EscalaFlow:\n${revisao}` : '',
  ].filter(Boolean).join('\n');

  // histórico recente (texto), com o contexto atual junto do pedido novo
  const hist = historico.filter((m) => m.texto && (m.de === 'usuario' || m.de === 'ia')).slice(-10)
    .map((m) => ({ role: m.de === 'usuario' ? 'user' : 'assistant', content: m.texto }));
  const mensagens = [];
  for (const m of [...hist, { role: 'user', content: `${contextoTxt}\n\nPedido do gestor: ${pedido.trim()}` }]) {
    const ult = mensagens[mensagens.length - 1];
    if (ult && ult.role === m.role) ult.content += `\n\n${m.content}`;
    else mensagens.push({ ...m });
  }
  while (mensagens[0]?.role === 'assistant') mensagens.shift();
  return { sistema, mensagens };
}
