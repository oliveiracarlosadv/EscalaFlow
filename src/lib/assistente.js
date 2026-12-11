// Assistente de IA (Llama): monta o contexto da escala para o modelo e
// converte a resposta em alterações revisáveis. Funções puras, sem React.
import { DIAS_SEMANA_LONGO, MESES, diasDoMes, feriadosNacionais, formatBr } from './dates.js';
import { REGIMES } from './codes.js';
import { validarEscala } from './validacao.js';

// Código de uma letra usado na conversa com o modelo ↔ código do sistema.
export const LETRAS = { T: 'TRABALHO', F: 'FOLGA', C: 'COMP', H: 'FERIADO', V: 'FERIAS', A: 'AFAST' };
const LETRA_DO_TIPO = Object.fromEntries(Object.entries(LETRAS).map(([l, t]) => [t, l]));
const SINONIMOS = {
  TRABALHO: 'T', TRAB: 'T', FOLGA: 'F', COMP: 'C', 'COMP.': 'C', COMPENSACAO: 'C', FERIADO: 'H', FER: 'H',
  FERIAS: 'V', 'FÉRIAS': 'V', 'FÉR': 'V', AFAST: 'A', 'AFAST.': 'A', AFASTAMENTO: 'A', AF: 'A',
};

export const SUGESTOES = [
  'Faça um rodízio para que cada pessoa tenha ao menos uma folga no domingo no mês.',
  'Corrija os alertas trabalhistas mexendo o mínimo possível na escala.',
  'Garanta pelo menos 2 pessoas trabalhando em cada dia.',
  'Distribua as folgas para que não fiquem todos de folga no mesmo dia.',
];

const SISTEMA = `Você é o assistente de escalas de trabalho do EscalaFlow, usado por gestores e RH no Brasil.
Você recebe a escala de um mês e um pedido do gestor e propõe ALTERAÇÕES de dias.

Códigos de dia:
T = trabalho (no horário padrão do trabalhador)
F = folga
C = compensação
H = feriado
V = férias
A = afastamento

Regras da CLT que a escala deve respeitar:
- no máximo 6 dias seguidos de trabalho (descanso semanal);
- no máximo 44 horas de trabalho por semana (exceto 12x36);
- não altere dias com V (férias) ou A (afastamento), salvo pedido expresso;
- mude só o necessário; quando der uma folga extra a alguém, compense com trabalho em outro dia da mesma semana, para manter a carga.

Responda SOMENTE com um JSON neste formato:
{"explicacao": "frase curta em português explicando o que foi feito",
 "alteracoes": [{"t": "T1", "dia": 14, "codigo": "F"}]}
"t" é o código do trabalhador, "dia" é o número do dia no mês e "codigo" é uma das letras acima.
Se o pedido não exigir alterações, devolva "alteracoes": [].`;

function resumoTrabalhador(t, i, escala, dias) {
  const linha = escala.celulas?.[t.id] || {};
  const porCodigo = {};
  for (const d of dias) {
    const cel = linha[d.iso];
    const letra = LETRA_DO_TIPO[cel?.tipo] || 'T';
    if (letra !== 'T') (porCodigo[letra] ||= []).push(d.dia);
    else if (cel && (cel.entrada !== t.entrada || cel.saida !== t.saida)) (porCodigo.X ||= []).push(`${d.dia}(${cel.entrada}-${cel.saida})`);
  }
  const partes = Object.entries(porCodigo).map(([l, ds]) => (l === 'X' ? `T em horário diferente: ${ds.join(', ')}` : `${l}: ${ds.join(', ')}`));
  const regime = REGIMES[t.regime]?.nome || t.regime;
  return `T${i + 1} | ${t.nome} | ${t.funcao} | ${regime} | ${t.entrada}-${t.saida}\n   dias que não são T → ${partes.length ? partes.join(' | ') : 'nenhum (trabalha todos os dias)'}`;
}

/** Mensagens para o modelo (formato de chat OpenAI). */
export function montarMensagens(escala, trabalhadores, pedido) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const feriados = feriadosNacionais(escala.ano);
  const porSemana = (w) => dias.filter((d) => d.semana === w).map((d) => d.dia).join(', ');
  const feriadosMes = dias.filter((d) => feriados[d.iso]).map((d) => `${d.dia} (${feriados[d.iso]})`);
  const alertas = validarEscala(escala, trabalhadores);
  const codigo = Object.fromEntries(trabalhadores.map((t, i) => [t.id, `T${i + 1}`]));

  const contexto = [
    `Mês: ${MESES[escala.mes - 1]} de ${escala.ano}, ${dias.length} dias. O dia 1 é ${DIAS_SEMANA_LONGO[dias[0].semana].toLowerCase()}.`,
    `Domingos: ${porSemana(0)}. Sábados: ${porSemana(6)}.`,
    `Feriados nacionais: ${feriadosMes.length ? feriadosMes.join(', ') : 'nenhum'}.`,
    '',
    'Trabalhadores (código | nome | função | regime | horário padrão):',
    ...trabalhadores.map((t, i) => resumoTrabalhador(t, i, escala, dias)),
    '',
    alertas.length
      ? `Alertas trabalhistas atuais:\n${alertas.map((a) => `- ${codigo[a.trabalhadorId]}: ${a.mensagem}`).join('\n')}`
      : 'Alertas trabalhistas atuais: nenhum.',
    '',
    `Pedido do gestor: ${pedido.trim()}`,
  ].join('\n');

  return [
    { role: 'system', content: SISTEMA },
    { role: 'user', content: contexto },
  ];
}

function extrairJson(texto) {
  const limpo = String(texto || '').replace(/```(?:json)?/gi, '');
  const ini = limpo.indexOf('{');
  const fim = limpo.lastIndexOf('}');
  if (ini < 0 || fim <= ini) return null;
  try {
    return JSON.parse(limpo.slice(ini, fim + 1));
  } catch {
    return null;
  }
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Converte a resposta do modelo em alterações válidas.
 * @returns {{ ok: boolean, explicacao: string, mudancas: object[], ignoradas: string[] }}
 */
export function interpretarResposta(texto, escala, trabalhadores) {
  const json = extrairJson(texto);
  if (!json) return { ok: false, explicacao: '', mudancas: [], ignoradas: ['A IA não devolveu uma resposta no formato esperado.'] };

  const dias = diasDoMes(escala.ano, escala.mes);
  const lista = Array.isArray(json.alteracoes) ? json.alteracoes : Array.isArray(json.alterações) ? json.alterações : [];
  const ignoradas = [];
  const finais = new Map(); // última alteração vale para cada célula

  for (const alt of lista) {
    const ref = String(alt?.t ?? alt?.trabalhador ?? '').trim();
    let t = null;
    const m = ref.match(/^T?(\d+)$/i);
    if (m) t = trabalhadores[Number(m[1]) - 1];
    if (!t && ref) t = trabalhadores.find((x) => x.nome.toLowerCase() === ref.toLowerCase());
    const dia = dias.find((d) => d.dia === Number(alt?.dia));
    const bruto = String(alt?.codigo ?? alt?.código ?? '').trim().toUpperCase();
    const letra = LETRAS[bruto] ? bruto : SINONIMOS[bruto];

    if (!t) { ignoradas.push(`Trabalhador "${ref || '?'}" não existe nesta escala.`); continue; }
    if (!dia) { ignoradas.push(`Dia ${alt?.dia} não existe neste mês.`); continue; }
    if (!letra) { ignoradas.push(`Código "${bruto || '?'}" desconhecido.`); continue; }

    const para = letra === 'T'
      ? { tipo: 'TRABALHO', entrada: HORA.test(alt?.entrada) ? alt.entrada : t.entrada, saida: HORA.test(alt?.saida) ? alt.saida : t.saida }
      : { tipo: LETRAS[letra] };
    finais.set(`${t.id}|${dia.iso}`, { trabalhadorId: t.id, nome: t.nome, iso: dia.iso, dia: dia.dia, semana: dia.semana, para });
  }

  const mudancas = [];
  for (const mu of finais.values()) {
    const de = escala.celulas?.[mu.trabalhadorId]?.[mu.iso] || null;
    const igual = de && de.tipo === mu.para.tipo && (de.tipo !== 'TRABALHO' || (de.entrada === mu.para.entrada && de.saida === mu.para.saida));
    if (!igual) mudancas.push({ ...mu, de });
  }
  mudancas.sort((a, b) => a.iso.localeCompare(b.iso) || a.nome.localeCompare(b.nome));

  const explicacao = typeof json.explicacao === 'string' ? json.explicacao : typeof json.explicação === 'string' ? json.explicação : '';
  return { ok: true, explicacao: explicacao.slice(0, 600), mudancas, ignoradas };
}

/** Novas células com as alterações aplicadas (não modifica o original). */
export function aplicarMudancas(celulas, mudancas) {
  const novas = { ...celulas };
  for (const mu of mudancas) {
    novas[mu.trabalhadorId] = { ...(novas[mu.trabalhadorId] || {}), [mu.iso]: mu.para };
  }
  return novas;
}

/** Texto curto de uma célula para a lista de revisão. */
export function descreverCelula(cel, rotulos) {
  if (!cel) return '—';
  if (cel.tipo === 'TRABALHO') return `Trabalho ${cel.entrada}–${cel.saida}`;
  return rotulos[cel.tipo]?.rotulo || cel.tipo;
}

export const dataCurta = (iso) => formatBr(iso).slice(0, 5);
