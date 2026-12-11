// Códigos padronizados de células da escala (Módulo de Apresentação, item 3).

export const TIPOS = {
  TRABALHO: { codigo: 'TRABALHO', rotulo: 'TRABALHO', curto: 'T', descricao: 'Horário de entrada e saída', cor: '#FFFFFF', texto: '#1F2933' },
  FOLGA: { codigo: 'FOLGA', rotulo: 'FOLGA', curto: 'F', descricao: 'Descanso programado', cor: '#E3F1E6', texto: '#1E5631' },
  COMP: { codigo: 'COMP', rotulo: 'COMP.', curto: 'C', descricao: 'Compensação', cor: '#E1ECF8', texto: '#1D4E89' },
  FERIADO: { codigo: 'FERIADO', rotulo: 'FERIADO', curto: 'FER', descricao: 'Feriado', cor: '#FCEFD9', texto: '#7A4B00' },
  FERIAS: { codigo: 'FERIAS', rotulo: 'FÉRIAS', curto: 'FÉR', descricao: 'Férias', cor: '#EEE6F6', texto: '#4B2C7F' },
  AFAST: { codigo: 'AFAST', rotulo: 'AFAST.', curto: 'AF', descricao: 'Afastamento', cor: '#F6E3E3', texto: '#7F1D1D' },
};

export const ORDEM_TIPOS = ['TRABALHO', 'FOLGA', 'COMP', 'FERIADO', 'FERIAS', 'AFAST'];

export const REGIMES = {
  '5x2': { nome: '5x2', descricao: '5 dias de trabalho e 2 folgas semanais', folgasPadrao: [0, 6], entrada: '08:00', saida: '17:00', intervalo: 60 },
  '6x1': { nome: '6x1', descricao: '6 dias de trabalho e 1 folga semanal', folgasPadrao: [0], entrada: '08:00', saida: '16:20', intervalo: 60 },
  '6h': { nome: 'Jornada de 6 horas', descricao: '6 horas diárias, 6 dias por semana (36h semanais)', folgasPadrao: [0], entrada: '08:00', saida: '14:15', intervalo: 15 },
  '12x36': { nome: '12x36', descricao: '12 horas de trabalho por 36 horas de descanso', folgasPadrao: [], entrada: '07:00', saida: '19:00', intervalo: 60 },
  personalizada: { nome: 'Personalizada', descricao: 'Dias de folga e horários definidos livremente', folgasPadrao: [0], entrada: '08:00', saida: '17:00', intervalo: 60 },
};

const hora = (hhmm) => {
  const [h, m] = hhmm.split(':');
  return { h, m, redonda: m === '00' };
};

/** Texto de horário em uma linha: '08-17h' ou '08:30-17:30'. */
export function horarioLinha(entrada, saida) {
  const e = hora(entrada);
  const s = hora(saida);
  if (e.redonda && s.redonda) return `${e.h}-${s.h}h`;
  return `${entrada}-${saida}`;
}

/** Texto de horário em duas linhas: ['08h', '17h'] ou ['08:30', '17:30']. */
export function horarioEmpilhado(entrada, saida) {
  const e = hora(entrada);
  const s = hora(saida);
  if (e.redonda && s.redonda) return [`${e.h}h`, `${s.h}h`];
  return [entrada, saida];
}

/** Horário por extenso para a coluna HORÁRIO: '08:00 às 17:00'. */
export function horarioExtenso(entrada, saida) {
  return `${entrada} às ${saida}`;
}

/**
 * Esquemas de cores das células (editor e documentos).
 * Cada esquema redefine fundo (cor) e texto de cada tipo; os rótulos não mudam.
 */
export const ESQUEMAS = {
  suave: {
    nome: 'Suave (padrão)',
    descricao: 'Cores discretas, ideal para impressão colorida.',
    cores: {},
  },
  destaque: {
    nome: 'Folgas em destaque',
    descricao: 'Folgas e ausências em cores fortes com texto branco.',
    cores: {
      FOLGA: ['#2E7D32', '#FFFFFF'],
      COMP: ['#1565C0', '#FFFFFF'],
      FERIADO: ['#F59E0B', '#3B2600'],
      FERIAS: ['#7E57C2', '#FFFFFF'],
      AFAST: ['#C62828', '#FFFFFF'],
    },
  },
  acessivel: {
    nome: 'Acessível (daltonismo)',
    descricao: 'Paleta Okabe-Ito, distinguível por pessoas com daltonismo.',
    cores: {
      FOLGA: ['#56B4E9', '#002B45'],
      COMP: ['#F0E442', '#3D3800'],
      FERIADO: ['#E69F00', '#2E1F00'],
      FERIAS: ['#CC79A7', '#3A0F2A'],
      AFAST: ['#D55E00', '#FFFFFF'],
    },
  },
  cinza: {
    nome: 'Preto e branco',
    descricao: 'Tons de cinza para impressoras sem cor.',
    cores: {
      FOLGA: ['#BDBDBD', '#000000'],
      COMP: ['#E3E3E3', '#000000'],
      FERIADO: ['#9E9E9E', '#000000'],
      FERIAS: ['#D4D4D4', '#000000'],
      AFAST: ['#6E6E6E', '#FFFFFF'],
    },
  },
};

/** Tipos com as cores do esquema escolhido. */
export function tiposDoEsquema(esquema = 'suave') {
  const cores = (ESQUEMAS[esquema] || ESQUEMAS.suave).cores;
  const out = {};
  for (const [k, t] of Object.entries(TIPOS)) {
    out[k] = cores[k] ? { ...t, cor: cores[k][0], texto: cores[k][1] } : t;
  }
  return out;
}
