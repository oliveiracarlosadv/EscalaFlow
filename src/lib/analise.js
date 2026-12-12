// Análise da escala para o assistente: revisão completa (com nota), cálculos em tabela
// e otimização automática (busca local que mexe só nas folgas automáticas, dentro da mesma
// semana, para manter as horas de cada pessoa). Funções puras, sem React.
import { DIAS_SEMANA, diasDoMes, feriadosNacionais } from './dates.js';
import { validarEscala } from './validacao.js';
import { calcularRelatorio, fmtHoras } from './relatorio.js';
import { folgaAutomatica } from './motor.js';

const ehT = (c) => c?.tipo === 'TRABALHO';
const primeiro = (t) => t.nome.split(/\s+/)[0];
const lista = (xs, max = 6) => (xs.length > max ? `${xs.slice(0, max).join(', ')} e mais ${xs.length - max}` : xs.join(', '));
const PESO = { erro: 3000, aviso: 1000 }; // alertas sempre pesam mais que cobertura
const IGNORAR = new Set(['Amamentação', 'Cobertura 24h']);

/** Grupos de cobertura: por setor (ou a equipe toda, se não houver setores). */
function grupos(trabalhadores, setores = []) {
  const nomes = Object.fromEntries(setores.map((s) => [s.id, s.nome]));
  const mapa = new Map();
  for (const t of trabalhadores) {
    const k = t.setorId && nomes[t.setorId] ? t.setorId : 'todos';
    if (!mapa.has(k)) mapa.set(k, { id: k, nome: k === 'todos' ? 'Equipe' : nomes[k], membros: [] });
    mapa.get(k).membros.push(t);
  }
  return [...mapa.values()];
}

function diasAbertos(escala, funcionamento) {
  const fer = feriadosNacionais(escala.ano);
  const func = funcionamento?.length && funcionamento.length < 7 ? funcionamento : null;
  return diasDoMes(escala.ano, escala.mes).map((d) => ({ ...d, aberto: !fer[d.iso] && (!func || func.includes(d.semana)), feriado: fer[d.iso] }));
}

/** Pessoas trabalhando por dia (total e por setor). */
export function coberturaPorDia(escala, trabalhadores, { setores, funcionamento } = {}) {
  const gs = grupos(trabalhadores, setores);
  return diasAbertos(escala, funcionamento).map((d) => {
    const porGrupo = {};
    let total = 0;
    let folga = 0;
    for (const g of gs) {
      porGrupo[g.id] = g.membros.filter((t) => ehT(escala.celulas?.[t.id]?.[d.iso])).length;
      total += porGrupo[g.id];
    }
    for (const t of trabalhadores) if (escala.celulas?.[t.id]?.[d.iso]?.tipo === 'FOLGA') folga += 1;
    return { d, total, porGrupo, folga };
  });
}

/* ------------------------------ Revisão ------------------------------ */

/**
 * Revisão completa: nota de 0 a 10, seções com o que está bom e o que precisa de atenção,
 * e comandos sugeridos (botões).
 */
export function revisarEscala(escala, trabalhadores, opcoes = {}) {
  const secoes = [];
  const comandos = [];
  let nota = 10;
  if (!trabalhadores.length) return { nota: 0, secoes: [{ nivel: 'problema', titulo: 'Escala sem trabalhadores', linhas: [] }], comandos: [] };

  // 1. Alertas trabalhistas
  const alertas = validarEscala(escala, trabalhadores);
  const erros = alertas.filter((a) => a.nivel === 'erro');
  const avisos = alertas.filter((a) => a.nivel !== 'erro');
  const porRegra = {};
  for (const a of alertas) (porRegra[a.regra] ||= new Set()).add(primeiro({ nome: a.nome }));
  nota -= Math.min(5, erros.length * 1.5) + Math.min(2, avisos.length * 0.4);
  secoes.push({
    nivel: erros.length ? 'problema' : avisos.length ? 'atencao' : 'ok',
    titulo: alertas.length ? `Regras trabalhistas: ${erros.length} erro(s) e ${avisos.length} aviso(s)` : 'Regras trabalhistas: nenhum alerta',
    linhas: Object.entries(porRegra).map(([r, ns]) => `${r}: ${lista([...ns])}`),
  });
  if (alertas.length) comandos.push('Corrigir os alertas');

  // 2. Cobertura por dia, em cada setor
  const cob = coberturaPorDia(escala, trabalhadores, opcoes).filter((c) => c.d.aberto);
  const gs = grupos(trabalhadores, opcoes.setores);
  const linhasCob = [];
  let desequilibrio = false;
  let vazio = false;
  for (const g of gs) {
    const ns = cob.map((c) => c.porGrupo[g.id]);
    if (!ns.length || g.membros.length < 2) continue;
    const min = Math.min(...ns);
    const max = Math.max(...ns);
    const media = ns.reduce((a, b) => a + b, 0) / ns.length;
    const fracos = cob.filter((c) => c.porGrupo[g.id] === min).map((c) => `${DIAS_SEMANA[c.d.semana]} ${c.d.dia}`);
    linhasCob.push(`${g.nome} (${g.membros.length}): de ${min} a ${max} por dia, média ${media.toFixed(1).replace('.', ',')}. Dias com menos gente: ${lista(fracos, 5)}.`);
    if (min === 0 && g.membros.length > 1) vazio = true;
    if (max - min >= Math.max(2, Math.ceil(g.membros.length / 3))) desequilibrio = true;
  }
  if (vazio) nota -= 1.5;
  if (desequilibrio) nota -= 1;
  secoes.push({
    nivel: vazio ? 'problema' : desequilibrio ? 'atencao' : 'ok',
    titulo: vazio ? 'Cobertura: há dia sem ninguém em algum setor' : desequilibrio ? 'Cobertura: dias muito cheios e outros vazios' : 'Cobertura: equilibrada',
    linhas: linhasCob,
  });

  // 3. Horas
  const rel = calcularRelatorio(escala, trabalhadores);
  const porRegime = {};
  for (const l of rel.linhas) (porRegime[l.trabalhador.regime] ||= []).push(l);
  const linhasH = [];
  let horasDesiguais = false;
  for (const [reg, ls] of Object.entries(porRegime)) {
    if (ls.length < 2) continue;
    ls.sort((a, b) => b.previstoMes - a.previstoMes);
    const dif = ls[0].previstoMes - ls[ls.length - 1].previstoMes;
    if (dif > 8 * 60) {
      horasDesiguais = true;
      linhasH.push(`${reg}: ${primeiro(ls[0].trabalhador)} faz ${fmtHoras(ls[0].previstoMes)} e ${primeiro(ls[ls.length - 1].trabalhador)} faz ${fmtHoras(ls[ls.length - 1].previstoMes)} (diferença de ${fmtHoras(dif)}).`);
    }
  }
  const acima = rel.linhas.filter((l) => l.trabalhador.regime !== '12x36' && l.previstoSemana.some((m) => m > 44 * 60));
  if (acima.length) linhasH.push(`Semana acima de 44h: ${lista(acima.map((l) => primeiro(l.trabalhador)))}.`);
  linhasH.push(`Total da equipe no mês: ${fmtHoras(rel.totais.previstoMes)}.`);
  if (horasDesiguais) nota -= 0.5;
  secoes.push({ nivel: acima.length ? 'atencao' : horasDesiguais ? 'atencao' : 'ok', titulo: horasDesiguais ? 'Horas: diferença grande entre pessoas do mesmo regime' : 'Horas', linhas: linhasH });

  // 4. Domingos
  const dias = diasDoMes(escala.ano, escala.mes);
  const domingos = dias.filter((d) => d.semana === 0);
  const moveis = trabalhadores.filter((t) => t.regime !== '12x36');
  if (domingos.length && moveis.length > 1) {
    const cont = moveis.map((t) => ({ t, n: domingos.filter((d) => ehT(escala.celulas?.[t.id]?.[d.iso])).length }));
    cont.sort((a, b) => b.n - a.n);
    const dif = cont[0].n - cont[cont.length - 1].n;
    const injusto = dif >= 2;
    if (injusto) nota -= 0.5;
    secoes.push({
      nivel: injusto ? 'atencao' : 'ok',
      titulo: injusto ? 'Domingos: divisão desigual' : 'Domingos: bem divididos',
      linhas: [`Trabalham mais domingos: ${lista(cont.filter((c) => c.n === cont[0].n).map((c) => `${primeiro(c.t)} (${c.n})`))}. Menos: ${lista(cont.filter((c) => c.n === cont[cont.length - 1].n).map((c) => `${primeiro(c.t)} (${c.n})`))}.`],
    });
    if (injusto || desequilibrio || vazio) comandos.push('Otimizar a escala');
  } else if (desequilibrio || vazio) comandos.push('Otimizar a escala');

  comandos.push('Calcular horas', 'Mostrar cobertura por dia');
  nota = Math.max(0, Math.round(nota * 10) / 10);
  return { nota, secoes, comandos: [...new Set(comandos)] };
}

export function textoRevisao(r) {
  const marca = { ok: '✅', atencao: '⚠️', problema: '❌' };
  const veredito = r.nota >= 9 ? 'Escala muito boa.' : r.nota >= 7 ? 'Escala boa, com pontos a ajustar.' : r.nota >= 5 ? 'Escala com problemas que merecem ajuste.' : 'Escala com problemas sérios.';
  const linhas = [`Revisão da escala: nota ${String(r.nota).replace('.', ',')} de 10. ${veredito}`];
  for (const s of r.secoes) {
    linhas.push(`${marca[s.nivel]} ${s.titulo}`);
    for (const l of s.linhas) linhas.push(`   • ${l}`);
  }
  if (r.comandos.some((c) => /Otimizar|Corrigir/.test(c))) linhas.push('Posso resolver isso: use os botões abaixo.');
  return linhas.join('\n');
}

/* ------------------------------ Cálculos ------------------------------ */

/**
 * Cálculos em tabela. qual: 'horas' | 'extras' | 'domingos' | 'cobertura' | 'folgas'.
 * Retorna { texto, tabela: { colunas, linhas } }.
 */
export function calcular(qual, escala, trabalhadores, opcoes = {}) {
  const alvo = opcoes.pessoas?.length ? opcoes.pessoas : trabalhadores;
  const rel = calcularRelatorio(escala, alvo);
  const dias = diasDoMes(escala.ano, escala.mes);
  const fer = feriadosNacionais(escala.ano);
  const extrasDe = (l) => (l.trabalhador.regime === '12x36' ? 0 : l.previstoSemana.reduce((a, m) => a + Math.max(0, m - 44 * 60), 0));

  if (qual === 'horas' || qual === 'extras') {
    const ls = qual === 'extras' ? rel.linhas.filter((l) => extrasDe(l) > 0) : rel.linhas;
    if (qual === 'extras' && !ls.length) return { texto: 'Ninguém passa de 44 horas em nenhuma semana. ✓' };
    const colunas = ['Trabalhador', ...rel.semanas.map((s) => `${s.rotulo} (${s.periodo})`), 'Mês', 'Acima de 44h'];
    const linhas = ls.map((l) => [l.trabalhador.nome, ...l.previstoSemana.map(fmtHoras), fmtHoras(l.previstoMes), extrasDe(l) ? fmtHoras(extrasDe(l)) : '—']);
    const totExtras = rel.linhas.reduce((a, l) => a + extrasDe(l), 0);
    if (qual === 'horas' && ls.length > 1) linhas.push(['Total', ...rel.totais.previstoSemana.map(fmtHoras), fmtHoras(rel.totais.previstoMes), totExtras ? fmtHoras(totExtras) : '—']);
    const texto = qual === 'extras'
      ? `${ls.length} pessoa(s) com semana acima de 44h; total excedente: ${fmtHoras(totExtras)}. Peça "otimizar a escala" ou "corrigir os alertas" para reduzir.`
      : `Horas escaladas por semana (segunda a domingo) e no mês. Total: ${fmtHoras(rel.totais.previstoMes)}${totExtras ? `, das quais ${fmtHoras(totExtras)} acima de 44h semanais` : ''}.`;
    return { texto, tabela: { colunas, linhas } };
  }
  if (qual === 'domingos' || qual === 'folgas') {
    const colunas = ['Trabalhador', 'Dias de trabalho', 'Folgas', 'Domingos trabalhados', 'Feriados trabalhados', 'Fim de semana livre'];
    const linhas = alvo.map((t) => {
      const c = escala.celulas?.[t.id] || {};
      const dom = dias.filter((d) => d.semana === 0 && ehT(c[d.iso])).length;
      const fe = dias.filter((d) => fer[d.iso] && ehT(c[d.iso])).length;
      const fds = dias.some((d, i) => d.semana === 6 && dias[i + 1] && !ehT(c[d.iso]) && c[d.iso] && c[dias[i + 1].iso] && !ehT(c[dias[i + 1].iso]));
      return [t.nome, String(dias.filter((d) => ehT(c[d.iso])).length), String(dias.filter((d) => c[d.iso]?.tipo === 'FOLGA').length), String(dom), String(fe), t.regime === '12x36' ? '12x36' : fds ? 'sim' : 'não'];
    });
    return { texto: `Dias de trabalho, folgas, domingos e feriados de cada pessoa no mês (${dias.filter((d) => d.semana === 0).length} domingos).`, tabela: { colunas, linhas } };
  }
  // cobertura
  const cob = coberturaPorDia(escala, trabalhadores, opcoes);
  const gs = grupos(trabalhadores, opcoes.setores);
  const colunas = ['Dia', ...(gs.length > 1 ? gs.map((g) => g.nome) : []), 'Trabalhando', 'De folga'];
  const linhas = cob.map((c) => [`${DIAS_SEMANA[c.d.semana]} ${c.d.dia}${c.d.feriado ? ' (feriado)' : !c.d.aberto ? ' (fechado)' : ''}`, ...(gs.length > 1 ? gs.map((g) => String(c.porGrupo[g.id])) : []), String(c.total), String(c.folga)]);
  const abertos = cob.filter((c) => c.d.aberto);
  const min = Math.min(...abertos.map((c) => c.total));
  const max = Math.max(...abertos.map((c) => c.total));
  return { texto: `Pessoas trabalhando por dia: de ${min} a ${max} nos dias de funcionamento.`, tabela: { colunas, linhas } };
}

/* ------------------------------ Otimização ------------------------------ */

function aleatorio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Melhora a escala trocando, para quem tem folga automática, um dia de folga por um dia de
 * trabalho da mesma semana (a carga de cada pessoa não muda). Objetivo, em ordem de peso:
 * menos alertas trabalhistas; ao menos "minimo" pessoas por dia; cobertura equilibrada em
 * cada setor; domingos divididos com justiça.
 * Retorna { celulas, trocas, antes, depois } (métricas: alertas, faltando, amplitude, domingos).
 */
export function otimizarEscala(escala, trabalhadores, celulasIniciais, opcoes = {}) {
  const { setores, funcionamento, minimo = 0, tempoMs = 1500, focoIds, incluirFixas = false } = opcoes;
  const celulas = Object.fromEntries(Object.entries(celulasIniciais).map(([k, v]) => [k, { ...v }]));
  const esc = { ...escala, celulas };
  const dias = diasAbertos(escala, funcionamento);
  const gs = grupos(trabalhadores, setores);
  const grupoDe = {};
  gs.forEach((g, gi) => g.membros.forEach((t) => { grupoDe[t.id] = gi; }));
  const semanaDe = dias.map((d) => d.dia - ((d.semana + 6) % 7));
  const moveis = trabalhadores.filter((t) => t.regime !== '12x36' && (incluirFixas || folgaAutomatica(t)) && (!focoIds || focoIds.has(t.id)));

  // contagens
  const cont = gs.map(() => dias.map(() => 0));
  for (const t of trabalhadores) dias.forEach((d, i) => { if (ehT(celulas[t.id]?.[d.iso])) cont[grupoDe[t.id]][i] += 1; });
  const domingos = {};
  for (const t of moveis) domingos[t.id] = dias.filter((d) => d.semana === 0 && ehT(celulas[t.id]?.[d.iso])).length;
  const alertaT = (t) => validarEscala(esc, [t]).filter((a) => !IGNORAR.has(a.regra)).reduce((s, a) => s + (PESO[a.nivel] || 1000), 0);
  const alertas = {};
  for (const t of trabalhadores) alertas[t.id] = alertaT(t);

  // mínimo de pessoas: vale para a equipe toda (ou para o grupo em foco)
  const total = dias.map((_, i) => cont.reduce((a, c) => a + c[i], 0));
  const custoDia = (n) => n * n * 4;
  const custoMin = (n) => (minimo && n < minimo ? (minimo - n) * (minimo - n) * 200 : 0);
  const custoDom = (n) => n * n * 10;

  const metricas = () => {
    const al = validarEscala(esc, trabalhadores).filter((a) => !IGNORAR.has(a.regra)).length;
    let faltando = 0;
    let amplitude = 0;
    let desvio = 0;
    let nGrupos = 0;
    gs.forEach((g, gi) => {
      const ns = dias.filter((d) => d.aberto).map((d) => cont[gi][dias.indexOf(d)]);
      if (!ns.length || g.membros.length < 2) return;
      amplitude = Math.max(amplitude, Math.max(...ns) - Math.min(...ns));
      const media = ns.reduce((a, b) => a + b, 0) / ns.length;
      desvio += Math.sqrt(ns.reduce((a, n) => a + (n - media) ** 2, 0) / ns.length);
      nGrupos += 1;
      if (minimo && focoIds) faltando += ns.filter((n) => n < minimo).length;
    });
    if (minimo && !focoIds) faltando = dias.filter((d, i) => d.aberto && cont.reduce((a, c) => a + c[i], 0) < minimo).length;
    const ds = Object.values(domingos);
    return { alertas: al, faltando, amplitude, desvio: nGrupos ? desvio / nGrupos : 0, domingos: ds.length ? Math.max(...ds) - Math.min(...ds) : 0 };
  };
  const antes = metricas();
  if (!moveis.length) return { celulas, trocas: 0, antes, depois: antes };

  const rnd = aleatorio(12345 + escala.mes * 31 + trabalhadores.length);
  const inicio = Date.now();
  let trocas = 0;
  for (let it = 0; it < 60000 && Date.now() - inicio < tempoMs; it++) {
    const t = moveis[Math.floor(rnd() * moveis.length)];
    const linha = celulas[t.id];
    if (!linha) continue;
    const ia = Math.floor(rnd() * dias.length);
    const a = dias[ia];
    const ca = linha[a.iso];
    if (ca?.tipo !== 'FOLGA' || ca.fechado || !a.aberto) continue;
    const opcoesB = [];
    dias.forEach((d, i) => { if (i !== ia && semanaDe[i] === semanaDe[ia] && d.aberto && ehT(linha[d.iso])) opcoesB.push(i); });
    if (!opcoesB.length) continue;
    const ib = opcoesB[Math.floor(rnd() * opcoesB.length)];
    const b = dias[ib];
    const cb = linha[b.iso];
    const g = grupoDe[t.id];
    // custo antes
    const domAntes = custoDom(domingos[t.id]);
    const contMin = focoIds ? cont[g] : total;
    const antesC = alertas[t.id] + custoDia(cont[g][ia]) + custoDia(cont[g][ib]) + custoMin(contMin[ia]) + custoMin(contMin[ib]) + domAntes;
    // aplica: a vira trabalho (com o horário de b), b vira folga
    linha[a.iso] = { tipo: 'TRABALHO', entrada: cb.entrada, saida: cb.saida };
    linha[b.iso] = { tipo: 'FOLGA' };
    cont[g][ia] += 1;
    cont[g][ib] -= 1;
    total[ia] += 1;
    total[ib] -= 1;
    const novoDom = domingos[t.id] + (a.semana === 0 ? 1 : 0) - (b.semana === 0 ? 1 : 0);
    const novoAl = alertaT(t);
    const depoisC = novoAl + custoDia(cont[g][ia]) + custoDia(cont[g][ib]) + custoMin(contMin[ia]) + custoMin(contMin[ib]) + custoDom(novoDom);
    if (depoisC < antesC) {
      alertas[t.id] = novoAl;
      domingos[t.id] = novoDom;
      trocas += 1;
    } else {
      linha[a.iso] = ca;
      linha[b.iso] = cb;
      cont[g][ia] -= 1;
      cont[g][ib] += 1;
      total[ia] -= 1;
      total[ib] += 1;
    }
  }
  return { celulas, trocas, antes, depois: metricas() };
}
