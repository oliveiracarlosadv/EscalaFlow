// Utilitários de datas e calendário (fuso local, sem dependências).

export const DIAS_SEMANA = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
export const DIAS_SEMANA_LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const pad = (n) => String(n).padStart(2, '0');

/** Data local -> 'AAAA-MM-DD'. */
export function iso(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 'AAAA-MM-DD' -> Date local (meio-dia, evita problemas de horário de verão). */
export function parseIso(s) {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}

/** 'AAAA-MM-DD' -> 'DD/MM/AAAA'. */
export function formatBr(s) {
  const [a, m, d] = s.split('-');
  return `${d}/${m}/${a}`;
}

export function hojeIso() {
  return iso(new Date());
}

/** Lista de dias do mês (mes: 1-12). */
export function diasDoMes(ano, mes) {
  const total = new Date(ano, mes, 0).getDate();
  const dias = [];
  for (let d = 1; d <= total; d++) {
    const data = new Date(ano, mes - 1, d, 12);
    dias.push({ iso: iso(data), dia: d, semana: data.getDay() });
  }
  return dias;
}

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher). */
function pascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia, 12);
}

/**
 * Feriados nacionais (Lei 662/1949, Lei 6.802/1980, Lei 14.759/2023).
 * Pontos facultativos (Carnaval, Corpus Christi) não são incluídos.
 * Retorna um mapa 'AAAA-MM-DD' -> nome.
 */
export function feriadosNacionais(ano) {
  const f = {
    [`${ano}-01-01`]: 'Confraternização Universal',
    [`${ano}-04-21`]: 'Tiradentes',
    [`${ano}-05-01`]: 'Dia do Trabalho',
    [`${ano}-09-07`]: 'Independência do Brasil',
    [`${ano}-10-12`]: 'Nossa Senhora Aparecida',
    [`${ano}-11-02`]: 'Finados',
    [`${ano}-11-15`]: 'Proclamação da República',
    [`${ano}-11-20`]: 'Dia Nacional de Zumbi e da Consciência Negra',
    [`${ano}-12-25`]: 'Natal',
  };
  const sextaSanta = pascoa(ano);
  sextaSanta.setDate(sextaSanta.getDate() - 2);
  f[iso(sextaSanta)] = 'Sexta-feira Santa';
  return f;
}

/** 'HH:MM' -> minutos. */
export function minutos(hhmm) {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Duração em minutos entre entrada e saída (considera virada de dia). */
export function duracao(entrada, saida) {
  const e = minutos(entrada);
  let s = minutos(saida);
  if (e == null || s == null) return 0;
  if (s <= e) s += 24 * 60;
  return s - e;
}
