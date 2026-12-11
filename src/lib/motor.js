// Motor de montagem automática das escalas.
import { diasDoMes, feriadosNacionais, parseIso } from './dates.js';

const DIA_MS = 24 * 60 * 60 * 1000;

/** Diferença em dias inteiros entre duas datas ISO. */
function diffDias(a, b) {
  return Math.round((parseIso(a) - parseIso(b)) / DIA_MS);
}

/**
 * Define o que o trabalhador faz em um dia, segundo seu regime.
 * Retorna { tipo, entrada?, saida? }.
 */
export function celulaPadrao(trab, dia, feriados, opcoes) {
  const trabalho = { tipo: 'TRABALHO', entrada: trab.entrada, saida: trab.saida };

  // 12x36 é um ciclo contínuo (vigias, portaria, plantões): segue mesmo nos dias em que a empresa fecha.
  if (trab.regime !== '12x36' && opcoes.funcionamento && !opcoes.funcionamento.includes(dia.semana)) return { tipo: 'FOLGA', fechado: true };

  if (trab.regime === '12x36') {
    // Alterna trabalho/descanso a partir da data de início do ciclo.
    // Feriados trabalhados no 12x36 já são compensados (art. 59-A, parágrafo único, CLT).
    const inicio = trab.inicioCiclo || dia.iso;
    const d = diffDias(dia.iso, inicio);
    return ((d % 2) + 2) % 2 === 0 ? trabalho : { tipo: 'FOLGA' };
  }

  if (!folgaAutomatica(trab) && (trab.folgas || []).includes(dia.semana)) return { tipo: 'FOLGA' };
  if (opcoes.marcarFeriados && feriados[dia.iso]) return { tipo: 'FERIADO' };
  return trabalho;
}

/**
 * Gera as células de uma escala mensal.
 * opcoes.preservarAusencias: mantém FÉRIAS, AFAST. e COMP. já lançados.
 */
export function gerarEscala(escala, trabalhadores, opcoes = {}) {
  const { marcarFeriados = true, preservarAusencias = true } = opcoes;
  // Dias de funcionamento da empresa (0 = domingo … 6 = sábado). Vazio ou ausente: todos os dias.
  const funcionamento = opcoes.funcionamento?.length && opcoes.funcionamento.length < 7 ? opcoes.funcionamento : null;
  const dias = diasDoMes(escala.ano, escala.mes);
  const feriados = feriadosNacionais(escala.ano);
  const celulas = {};
  const ciclos = ciclos12x36(trabalhadores, dias);
  if (opcoes.ajustes) opcoes.ajustes.push(...ciclos.ajustes);

  for (const t0 of trabalhadores) {
    const t = ciclos.inicio[t0.id] ? { ...t0, inicioCiclo: ciclos.inicio[t0.id] } : t0;
    const anteriores = escala.celulas?.[t.id] || {};
    const linha = {};
    for (const dia of dias) {
      const atual = anteriores[dia.iso];
      if (preservarAusencias && atual && ['FERIAS', 'AFAST', 'COMP'].includes(atual.tipo)) {
        linha[dia.iso] = atual;
      } else {
        linha[dia.iso] = celulaPadrao(t, dia, feriados, { marcarFeriados, funcionamento });
      }
    }
    celulas[t.id] = linha;
  }
  distribuirFolgasAutomaticas(celulas, trabalhadores.filter(folgaAutomatica), dias);
  return celulas;
}

/**
 * 12x36 sem dia descoberto: em cada setor, se os ciclos dos trabalhadores 12x36 coincidem
 * (todos trabalham nos mesmos dias e folgam juntos), alterna os ciclos para que todo dia
 * tenha alguém. Ordena por horário de entrada (diurno e noturno) e alterna dia sim, dia não,
 * de modo que, com 2 diurnos e 2 noturnos, há cobertura 24h; com 1 diurno e 1 noturno, todo dia
 * tem um deles. Devolve { inicio: {id: novaData}, ajustes: [{ id, nome, inicioCiclo }] }.
 */
export function ciclos12x36(trabalhadores, dias) {
  const inicio = {};
  const ajustes = [];
  const primeiro = dias[0].iso;
  const fase = (t) => (((diffDias(primeiro, t.inicioCiclo || primeiro) % 2) + 2) % 2); // 0 = trabalha no dia 1
  const grupos = {};
  trabalhadores.filter((t) => t.regime === '12x36' && t.ativo !== false).forEach((t) => {
    (grupos[t.setorId || 'sem'] ||= []).push(t);
  });
  for (const grupo of Object.values(grupos)) {
    if (grupo.length < 2) continue;
    const porTurno = {};
    grupo.forEach((t) => { (porTurno[t.entrada] ||= []).push(t); });
    const descobre = new Set(grupo.map(fase)).size < 2
      || Object.values(porTurno).some((tt) => tt.length >= 2 && new Set(tt.map(fase)).size < 2);
    if (!descobre) continue;
    const ordem = [...grupo].sort((a, b) => (a.entrada || '').localeCompare(b.entrada || '') || grupo.indexOf(a) - grupo.indexOf(b));
    ordem.forEach((t, k) => {
      const desejada = k % 2;
      if (fase(t) === desejada) return;
      const data = desejada === 0 ? dias[0].iso : dias[1].iso;
      inicio[t.id] = data;
      ajustes.push({ id: t.id, nome: t.nome, inicioCiclo: data });
    });
  }
  return { inicio, ajustes };
}

/** Sem nenhum dia de folga marcado (fora do 12x36), o sistema escolhe as folgas. */
export function folgaAutomatica(t) {
  return t.regime !== '12x36' && (t.folgaAutomatica || !(t.folgas || []).length);
}

/** Trabalhadora: aplica as regras do trabalho da mulher (CLT, arts. 372 a 401). */
export const ehMulher = (t) => t.sexo === 'F';

/**
 * Intervalo máximo, em dias, entre duas folgas em domingo:
 * mulher, 14 (revezamento quinzenal, art. 386 da CLT); demais, 21
 * (ao menos um domingo a cada três semanas, Lei 10.101/2000, art. 6º, parágrafo único).
 */
export const intervaloDomingo = (t) => (ehMulher(t) ? 14 : 21);

/** Folgas por semana de quem não tem folga fixa (padrão do regime). */
export function folgasPorSemana(t) {
  const n = Number(t.folgasSemana);
  if (n >= 1 && n <= 3) return n;
  return t.regime === '5x2' ? 2 : 1;
}

/**
 * Distribui as folgas de quem está "sem folga fixa".
 * Regras, nesta ordem:
 *  1. nunca 7 dias seguidos de trabalho (art. 67 da CLT);
 *  2. a quantidade de folgas de cada semana (segunda a domingo) conforme o regime;
 *  3. folgas nos dias com menos gente ausente (cobertura equilibrada);
 *  4. rodízio de domingos obrigatório: mulheres folgam ao menos um domingo a cada
 *     2 semanas (art. 386 da CLT) e os demais a cada 3 semanas (Lei 10.101/2000);
 *     os domingos de folga são escalonados entre as pessoas;
 *  5. no 5x2, as duas folgas preferencialmente juntas;
 *  6. ao menos um fim de semana completo (sábado e domingo) de folga no mês,
 *     escalonado entre as pessoas para não esvaziar o mesmo fim de semana.
 */
export function distribuirFolgasAutomaticas(celulas, autos, dias) {
  if (!autos.length) return;
  const ausentes = dias.map((d) => Object.values(celulas).filter((l) => l[d.iso] && l[d.iso].tipo !== 'TRABALHO').length);

  // Semanas de segunda a domingo, recortadas ao mês.
  const semanas = [];
  dias.forEach((d, i) => {
    if (i === 0 || d.semana === 1) semanas.push([]);
    semanas[semanas.length - 1].push(i);
  });

  // Fins de semana completos do mês (sábado e domingo dentro do mês).
  const finsDeSemana = [];
  dias.forEach((d, i) => { if (d.semana === 6 && dias[i + 1]?.semana === 0) finsDeSemana.push([i, i + 1]); });

  autos.forEach((t, ordem) => {
    const linha = celulas[t.id];
    // 6. Fim de semana completo de folga: se ainda não houver, reserva um.
    const temFimDeSemana = finsDeSemana.some(([s, d]) => linha[dias[s].iso].tipo !== 'TRABALHO' && linha[dias[d].iso].tipo !== 'TRABALHO');
    if (!temFimDeSemana && finsDeSemana.length) {
      // Escalona entre as pessoas e, no empate, escolhe o fim de semana com menos ausentes.
      const n = finsDeSemana.length;
      const ordemFds = finsDeSemana.map((_, k) => (k + ordem) % n);
      const custo = (k) => ausentes[finsDeSemana[k][0]] + ausentes[finsDeSemana[k][1]];
      const k = ordemFds.reduce((a, b) => (custo(b) < custo(a) ? b : a), ordemFds[0]);
      for (const i of finsDeSemana[k]) {
        if (linha[dias[i].iso].tipo === 'TRABALHO') {
          linha[dias[i].iso] = { tipo: 'FOLGA', auto: true };
          ausentes[i] += 1;
        }
      }
    }
    const porSemana = folgasPorSemana(t);
    const descansa = (i) => linha[dias[i].iso].tipo !== 'TRABALHO';
    const intervalo = intervaloDomingo(t);
    const ciclo = intervalo / 7;
    const primeiroDomingo = dias.findIndex((d) => d.semana === 0);
    // Escalona: cada pessoa tem o domingo obrigatório numa semana diferente do ciclo.
    let ultimoDomingoFolga = primeiroDomingo - intervalo + 7 * (ordem % ciclo);

    for (const semana of semanas) {
      // Último descanso antes do dia i (no início do mês, supõe descanso na véspera).
      const ultimoAntes = (i) => { for (let j = i - 1; j >= 0; j--) if (descansa(j)) return j; return -1; };
      let precisa = semana.length === 7 ? porSemana : Math.round((semana.length * porSemana) / 7);
      // Dias sem trabalho já existentes (empresa fechada, férias, afastamento, compensação)
      // contam como folga da semana; feriado não conta.
      precisa -= semana.filter((i) => ['FOLGA', 'FERIAS', 'AFAST', 'COMP'].includes(linha[dias[i].iso].tipo)).length;
      const escolhidos = [];
      const marcar = (i) => {
        linha[dias[i].iso] = { tipo: 'FOLGA', auto: true };
        ausentes[i] += 1;
        escolhidos.push(i);
        precisa -= 1;
      };
      // Domingo de folga obrigatório nesta semana?
      const domingo = semana.find((i) => dias[i].semana === 0);
      if (domingo !== undefined) {
        if (descansa(domingo)) ultimoDomingoFolga = domingo;
        else if (domingo - ultimoDomingoFolga >= intervalo) { marcar(domingo); ultimoDomingoFolga = domingo; }
      }

      for (;;) {
        // Primeiro dia da semana que seria o 7º seguido de trabalho.
        const risco = semana.find((i) => !descansa(i) && i - ultimoAntes(i) >= 7);
        if (precisa <= 0 && risco === undefined) break;
        let pool = semana.filter((i) => !descansa(i));
        if (risco !== undefined) {
          const ini = ultimoAntes(risco);
          const restrito = pool.filter((i) => i > ini && i <= risco);
          if (restrito.length) pool = restrito;
        }
        if (!pool.length) break;
        const pontuar = (i) => {
          let p = ausentes[i] * 10;
          // Folgas juntas: ao lado de outra folga da semana ou de um dia de empresa fechada.
          if ([i - 1, i + 1].some((j) => escolhidos.includes(j) || linha[dias[j]?.iso]?.fechado)) p -= 3;
          return p + ((i + ordem * 3) % 7) * 0.1; // espalha os empates entre as pessoas
        };
        const melhor = pool.reduce((x, y) => (pontuar(y) < pontuar(x) ? y : x));
        marcar(melhor);
        if (dias[melhor].semana === 0) ultimoDomingoFolga = melhor;
      }
    }
  });
}
