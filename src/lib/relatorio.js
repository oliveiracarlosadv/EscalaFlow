// Relatório de horas da escala: horas por semana e no mês, com faltas.
// Faltas ficam na própria escala: escala.faltas[trabalhadorId][dataIso] = 'F' (falta) | 'J' (justificada).
import { diasDoMes, formatBr } from './dates.js';
import { minutosTrabalhados } from './validacao.js';

export const TIPOS_FALTA = {
  F: { rotulo: 'Falta', curto: 'F' },
  J: { rotulo: 'Falta justificada', curto: 'J' },
};

/** Próximo estado ao tocar no dia: nada → Falta → Justificada → nada. */
export const proximaFalta = (atual) => (atual === 'F' ? 'J' : atual === 'J' ? null : 'F');

export const fmtHoras = (min) => {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `${h}h${r ? String(r).padStart(2, '0') : ''}`;
};
/** Horas decimais (para planilhas). */
export const horasDecimais = (min) => Math.round((min / 60) * 100) / 100;

/** Semanas de segunda a domingo, recortadas ao mês. */
export function semanasDoMes(ano, mes) {
  const dias = diasDoMes(ano, mes);
  const semanas = [];
  dias.forEach((d, i) => {
    if (i === 0 || d.semana === 1) semanas.push({ dias: [] });
    semanas[semanas.length - 1].dias.push(d);
  });
  return semanas.map((s, k) => {
    const ini = s.dias[0];
    const fim = s.dias[s.dias.length - 1];
    return {
      ...s,
      numero: k + 1,
      rotulo: `Sem. ${k + 1}`,
      periodo: `${String(ini.dia).padStart(2, '0')}–${String(fim.dia).padStart(2, '0')}`,
      inicio: ini.iso,
      fim: fim.iso,
    };
  });
}

/**
 * Calcula o relatório da escala.
 * Retorna { dias, semanas, linhas, totais }, onde cada linha tem:
 *   previstoSemana[] e previstoMes (minutos escalados), faltas por dia,
 *   minutos não trabalhados por falta e realizado (previsto menos faltas).
 */
export function calcularRelatorio(escala, trabalhadores) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const semanas = semanasDoMes(escala.ano, escala.mes);
  const faltasEscala = escala.faltas || {};

  const linhas = trabalhadores.map((t) => {
    const cel = escala.celulas?.[t.id] || {};
    const faltas = faltasEscala[t.id] || {};
    const previstoSemana = semanas.map(() => 0);
    const realizadoSemana = semanas.map(() => 0);
    let diasTrabalho = 0;
    let folgas = 0;
    let qtdF = 0;
    let qtdJ = 0;
    let minF = 0;
    let minJ = 0;

    semanas.forEach((s, k) => {
      for (const d of s.dias) {
        const c = cel[d.iso];
        const min = minutosTrabalhados(c, t);
        if (c?.tipo === 'TRABALHO') {
          diasTrabalho += 1;
          previstoSemana[k] += min;
          const f = faltas[d.iso];
          if (f === 'F') { qtdF += 1; minF += min; } else if (f === 'J') { qtdJ += 1; minJ += min; } else realizadoSemana[k] += min;
        } else if (c?.tipo === 'FOLGA') folgas += 1;
      }
    });

    const previstoMes = previstoSemana.reduce((a, b) => a + b, 0);
    return {
      trabalhador: t,
      previstoSemana,
      realizadoSemana,
      previstoMes,
      realizadoMes: previstoMes - minF - minJ,
      diasTrabalho,
      folgas,
      faltas: { F: qtdF, J: qtdJ, minF, minJ },
      dataFaltas: Object.entries(faltas).filter(([iso, v]) => v && cel[iso]?.tipo === 'TRABALHO').map(([iso, v]) => ({ iso, tipo: v })),
    };
  });

  const soma = (fn) => linhas.reduce((a, l) => a + fn(l), 0);
  const totais = {
    previstoSemana: semanas.map((_, k) => soma((l) => l.previstoSemana[k])),
    realizadoSemana: semanas.map((_, k) => soma((l) => l.realizadoSemana[k])),
    previstoMes: soma((l) => l.previstoMes),
    realizadoMes: soma((l) => l.realizadoMes),
    diasTrabalho: soma((l) => l.diasTrabalho),
    faltasF: soma((l) => l.faltas.F),
    faltasJ: soma((l) => l.faltas.J),
    minFaltas: soma((l) => l.faltas.minF + l.faltas.minJ),
  };
  return { dias, semanas, linhas, totais };
}

/** Texto das faltas de uma pessoa, para o relatório exportado. */
export function descreverFaltas(linha) {
  return linha.dataFaltas
    .sort((a, b) => a.iso.localeCompare(b.iso))
    .map((f) => `${formatBr(f.iso).slice(0, 5)}${f.tipo === 'J' ? ' (just.)' : ''}`)
    .join(', ');
}
