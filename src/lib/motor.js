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

  if (trab.regime === '12x36') {
    // Alterna trabalho/descanso a partir da data de início do ciclo.
    // Feriados trabalhados no 12x36 já são compensados (art. 59-A, parágrafo único, CLT).
    const inicio = trab.inicioCiclo || dia.iso;
    const d = diffDias(dia.iso, inicio);
    return ((d % 2) + 2) % 2 === 0 ? trabalho : { tipo: 'FOLGA' };
  }

  if ((trab.folgas || []).includes(dia.semana)) return { tipo: 'FOLGA' };
  if (opcoes.marcarFeriados && feriados[dia.iso]) return { tipo: 'FERIADO' };
  return trabalho;
}

/**
 * Gera as células de uma escala mensal.
 * opcoes.preservarAusencias: mantém FÉRIAS, AFAST. e COMP. já lançados.
 */
export function gerarEscala(escala, trabalhadores, opcoes = {}) {
  const { marcarFeriados = true, preservarAusencias = true } = opcoes;
  const dias = diasDoMes(escala.ano, escala.mes);
  const feriados = feriadosNacionais(escala.ano);
  const celulas = {};

  for (const t of trabalhadores) {
    const anteriores = escala.celulas?.[t.id] || {};
    const linha = {};
    for (const dia of dias) {
      const atual = anteriores[dia.iso];
      if (preservarAusencias && atual && ['FERIAS', 'AFAST', 'COMP'].includes(atual.tipo)) {
        linha[dia.iso] = atual;
      } else {
        linha[dia.iso] = celulaPadrao(t, dia, feriados, { marcarFeriados });
      }
    }
    celulas[t.id] = linha;
  }
  return celulas;
}
