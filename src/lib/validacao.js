// Validação trabalhista: alertas automáticos sobre a escala montada.
// Os alertas são auxiliares e não substituem análise jurídica do caso concreto.
import { diasDoMes, duracao, formatBr, minutos } from './dates.js';

const fmtH = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
};

/** Minutos efetivamente trabalhados no dia (duração menos intervalo). */
export function minutosTrabalhados(cel, trab) {
  if (cel?.tipo !== 'TRABALHO') return 0;
  const bruto = duracao(cel.entrada, cel.saida);
  return Math.max(0, bruto - (Number(trab.intervalo) || 0));
}

/**
 * Retorna lista de alertas: { trabalhadorId, nivel: 'erro'|'aviso', regra, mensagem, data? }.
 */
export function validarEscala(escala, trabalhadores) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const alertas = [];

  for (const t of trabalhadores) {
    const linha = escala.celulas?.[t.id] || {};
    const add = (nivel, regra, mensagem, data) =>
      alertas.push({ trabalhadorId: t.id, nome: t.nome, nivel, regra, mensagem, data });

    let consecutivos = 0;
    let inicioSequencia = null;
    let anterior = null; // { dia, cel }
    let semanaMin = 0;
    let inicioSemana = null;
    let domingosSeguidos = 0;
    const mulher = t.sexo === 'F';

    dias.forEach((dia, idx) => {
      const cel = linha[dia.iso];
      const trabalha = cel?.tipo === 'TRABALHO';
      const min = minutosTrabalhados(cel, t);

      // 1. Jornada diária máxima (art. 59 e 59-A da CLT).
      if (trabalha) {
        const limite = t.regime === '12x36' ? 12 * 60 : 10 * 60;
        if (min > limite) {
          add('erro', 'Jornada diária',
            `${formatBr(dia.iso)}: jornada de ${fmtH(min)} excede o limite de ${fmtH(limite)} ` +
            (t.regime === '12x36' ? '(art. 59-A da CLT).' : '(8h + 2h extras, art. 59 da CLT).'), dia.iso);
        }
      }

      // 2. Intervalo interjornada de 11h (art. 66 da CLT).
      if (trabalha && anterior?.cel?.tipo === 'TRABALHO') {
        const fimAnterior = minutos(anterior.cel.saida) +
          (minutos(anterior.cel.saida) <= minutos(anterior.cel.entrada) ? 24 * 60 : 0);
        const inicioHoje = 24 * 60 + minutos(cel.entrada);
        const descanso = inicioHoje - fimAnterior;
        if (descanso < 11 * 60) {
          add('erro', 'Interjornada',
            `${formatBr(dia.iso)}: apenas ${fmtH(Math.max(0, descanso))} de descanso entre jornadas (mínimo 11h, art. 66 da CLT).`, dia.iso);
        }
      }

      // 3. Descanso semanal: no máximo 6 dias consecutivos de trabalho
      //    (art. 67 da CLT; OJ 410 da SDI-1 do TST).
      if (trabalha) {
        if (consecutivos === 0) inicioSequencia = dia.iso;
        consecutivos += 1;
        if (consecutivos === 7) {
          add('erro', 'Descanso semanal',
            `${formatBr(inicioSequencia)} a ${formatBr(dia.iso)}: 7 dias consecutivos sem descanso (art. 67 da CLT; OJ 410 SDI-1/TST).`, dia.iso);
        }
      } else {
        consecutivos = 0;
      }

      // 4. Jornada semanal de 44h (art. 7º, XIII, CF), por semana de segunda a domingo.
      if (t.regime !== '12x36') {
        if (dia.semana === 1 || idx === 0) {
          semanaMin = 0;
          inicioSemana = dia.iso;
        }
        semanaMin += min;
        const fimSemana = dia.semana === 0 || idx === dias.length - 1;
        if (fimSemana && semanaMin > 44 * 60) {
          add('aviso', 'Jornada semanal',
            `Semana de ${formatBr(inicioSemana)} a ${formatBr(dia.iso)}: ${fmtH(semanaMin)} trabalhadas (limite de 44h, art. 7º, XIII, CF).`, dia.iso);
        }
      }

      // 5. Trabalho da mulher: revezamento quinzenal do domingo (art. 386 da CLT).
      if (dia.semana === 0) {
        domingosSeguidos = trabalha ? domingosSeguidos + 1 : 0;
        if (mulher && domingosSeguidos === 2) {
          add('aviso', 'Domingo (trabalho da mulher)',
            `${formatBr(dia.iso)}: segundo domingo seguido de trabalho. Para a mulher, a escala deve ter revezamento quinzenal que favoreça o repouso dominical (art. 386 da CLT).`, dia.iso);
        }
      }

      anterior = { dia, cel };
    });

    // 7. Ao menos um fim de semana completo (sábado e domingo) de folga no mês (regra da empresa).
    if (t.regime !== '12x36') {
      const fds = dias.filter((d, i) => d.semana === 6 && dias[i + 1]?.semana === 0);
      const livre = (iso) => linha[iso] && linha[iso].tipo !== 'TRABALHO';
      if (fds.length && !fds.some((d) => { const dom = dias[dias.indexOf(d) + 1]; return livre(d.iso) && livre(dom.iso); })) {
        add('aviso', 'Fim de semana', 'Nenhum fim de semana completo (sábado e domingo) de folga no mês. Previsto: ao menos um por mês.');
      }
    }

    // 6. Amamentação: dois descansos especiais de 30 min por jornada até o filho completar 6 meses (art. 396 da CLT).
    if (mulher && t.amamentacaoAte && t.amamentacaoAte >= dias[0].iso) {
      add('aviso', 'Amamentação',
        `Em período de amamentação até ${formatBr(t.amamentacaoAte)}: garanta 2 descansos especiais de 30 minutos por jornada, além do intervalo comum (art. 396 da CLT).`);
    }
  }
  alertas.push(...coberturaContinua(escala, trabalhadores, dias));
  return alertas;
}

/** Diurno: entrada entre 05:00 e 16:59; noturno: demais. */
const ehNoturno = (entrada) => { const h = Number(String(entrada || '').slice(0, 2)); return h >= 17 || h < 5; };

/**
 * Cobertura 12x36: num setor com trabalhadores 12x36 diurnos e noturnos (cobertura 24h),
 * avisa os turnos em que ninguém está escalado.
 */
export function coberturaContinua(escala, trabalhadores, dias = diasDoMes(escala.ano, escala.mes)) {
  const alertas = [];
  const grupos = {};
  trabalhadores.filter((t) => t.regime === '12x36' && t.ativo !== false).forEach((t) => { (grupos[t.setorId || 'sem'] ||= []).push(t); });
  for (const grupo of Object.values(grupos)) {
    const turnos = { diurno: grupo.filter((t) => !ehNoturno(t.entrada)), noturno: grupo.filter((t) => ehNoturno(t.entrada)) };
    if (grupo.length < 2 || !turnos.diurno.length || !turnos.noturno.length) continue;
    for (const [nome, membros] of Object.entries(turnos)) {
      const vazios = dias.filter((d) => !grupo.some((t) => {
        const c = escala.celulas?.[t.id]?.[d.iso];
        return c?.tipo === 'TRABALHO' && ehNoturno(c.entrada) === (nome === 'noturno');
      }));
      if (!vazios.length) continue;
      const ref = membros[0];
      const lista = vazios.slice(0, 6).map((d) => String(d.dia).padStart(2, '0')).join(', ') + (vazios.length > 6 ? '…' : '');
      alertas.push({
        trabalhadorId: ref.id, nome: ref.nome, nivel: 'aviso', regra: 'Cobertura 24h',
        mensagem: `Turno ${nome} sem ninguém em ${vazios.length} dia(s) (${lista}). No 12x36, a cobertura contínua (24h) exige 4 trabalhadores: 2 diurnos e 2 noturnos. Com ${grupo.length}, um turno a cada 2 dias fica descoberto.`,
      });
    }
  }
  return alertas;
}
