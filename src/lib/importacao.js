// Importação de trabalhadores por planilha (XLSX ou CSV): modelo, leitura e interpretação das linhas.
// Aceita o modelo do EscalaFlow e também planilhas próprias da empresa, reconhecendo os nomes de coluna mais comuns.
import { REGIMES } from './codes.js';

/** Colunas do modelo, na ordem. `aliases` são outros nomes aceitos no cabeçalho. */
export const COLUNAS = [
  { campo: 'nome', titulo: 'Nome completo *', largura: 34, aliases: ['nome', 'nome completo', 'funcionario', 'funcionaria', 'colaborador', 'colaboradora', 'trabalhador', 'trabalhadora', 'empregado', 'empregada', 'servidor', 'nome do funcionario', 'nome do colaborador'] },
  { campo: 'funcao', titulo: 'Função ou cargo *', largura: 24, aliases: ['funcao', 'cargo', 'funcao/cargo', 'cargo/funcao', 'ocupacao', 'cbo'] },
  { campo: 'setor', titulo: 'Setor', largura: 20, aliases: ['setor', 'departamento', 'depto', 'equipe', 'area', 'lotacao', 'unidade', 'centro de custo'] },
  { campo: 'regime', titulo: 'Regime (5x2, 6x1, 6h, 12x36, Personalizada)', largura: 20, aliases: ['regime', 'escala', 'jornada', 'regime de jornada', 'tipo de escala', 'turno'] },
  { campo: 'entrada', titulo: 'Entrada (hh:mm)', largura: 12, aliases: ['entrada', 'hora entrada', 'horario entrada', 'horario de entrada', 'inicio', 'hora inicio', 'inicio jornada'] },
  { campo: 'saida', titulo: 'Saída (hh:mm)', largura: 12, aliases: ['saida', 'hora saida', 'horario saida', 'horario de saida', 'fim', 'termino', 'hora fim', 'fim jornada'] },
  { campo: 'intervalo', titulo: 'Intervalo (minutos)', largura: 14, aliases: ['intervalo', 'intervalo (min)', 'almoco', 'refeicao', 'pausa', 'intervalo minutos'] },
  { campo: 'folgas', titulo: 'Dias de folga (ex.: SÁB, DOM) ou vazio = automática', largura: 26, aliases: ['folgas', 'folga', 'dias de folga', 'dia de folga', 'descanso', 'dsr', 'folga semanal'] },
  { campo: 'inicioCiclo', titulo: 'Início do ciclo 12x36 (dd/mm/aaaa)', largura: 18, aliases: ['inicio do ciclo', 'inicio ciclo', 'primeiro dia', 'inicio 12x36', 'ciclo'] },
  { campo: 'sexo', titulo: 'Sexo (F/M)', largura: 10, aliases: ['sexo', 'genero'] },
  { campo: 'situacao', titulo: 'Situação (Ativo/Inativo)', largura: 14, aliases: ['situacao', 'status', 'ativo'] },
];

const DIAS = { dom: 0, domingo: 0, seg: 1, segunda: 1, ter: 2, terca: 2, qua: 3, quarta: 3, qui: 4, quinta: 4, sex: 5, sexta: 5, sab: 6, sabado: 6 };

export const normalizar = (v) => String(v ?? '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[*:]/g, '').replace(/\s+/g, ' ').trim();

/** Texto de uma célula (ExcelJS devolve objetos para fórmulas, links e texto rico). */
export function textoCelula(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v;
  if (typeof v === 'object') {
    if ('result' in v) return textoCelula(v.result);
    if ('text' in v) return String(v.text);
    if (Array.isArray(v.richText)) return v.richText.map((r) => r.text).join('');
    return '';
  }
  return v;
}

/** Acha a linha de cabeçalho (até a 15ª) e a coluna de cada campo. */
export function mapearCabecalho(linhas) {
  for (let i = 0; i < Math.min(linhas.length, 15); i++) {
    const cab = linhas[i].map((c) => normalizar(c instanceof Date ? '' : c));
    const colunas = {};
    cab.forEach((t, j) => {
      if (!t) return;
      const col = COLUNAS.find((c) => normalizar(c.titulo) === t || c.aliases.includes(t) || c.aliases.some((a) => t.startsWith(`${a} `) || t.startsWith(`${a}(`)));
      if (col && colunas[col.campo] === undefined) colunas[col.campo] = j;
    });
    if (colunas.nome !== undefined) return { linhaCabecalho: i, colunas };
  }
  return null;
}

const dois = (n) => String(n).padStart(2, '0');

/** Hora em 'hh:mm' a partir de '8', '08h', '8:30', '08h30', fração do Excel ou Date. */
export function lerHora(v) {
  if (v === '' || v === null || v === undefined) return '';
  if (v instanceof Date) return `${dois(v.getUTCHours())}:${dois(v.getUTCMinutes())}`;
  if (typeof v === 'number') {
    if (v >= 0 && v < 1) { const min = Math.round(v * 1440); return `${dois(Math.floor(min / 60) % 24)}:${dois(min % 60)}`; }
    if (v >= 0 && v <= 24) return `${dois(Math.floor(v))}:${dois(Math.round((v % 1) * 60))}`;
    return null;
  }
  const m = String(v).trim().toLowerCase().match(/^(\d{1,2})\s*(?:[:hH.]\s*(\d{2})?)?\s*(?:h|hs|min)?$/);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2] || 0);
  if (h > 24 || mi > 59) return null;
  return `${dois(h % 24)}:${dois(mi)}`;
}

/** Intervalo em minutos: 60, '60', '1h', '01:00', '1:30', fração do Excel. */
export function lerIntervalo(v) {
  if (v === '' || v === null || v === undefined) return null;
  if (v instanceof Date) return v.getUTCHours() * 60 + v.getUTCMinutes();
  if (typeof v === 'number') return v < 1 ? Math.round(v * 1440) : Math.round(v);
  const s = String(v).trim().toLowerCase();
  let m = s.match(/^(\d{1,2})[:h](\d{2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  m = s.match(/^(\d+)\s*h$/);
  if (m) return Number(m[1]) * 60;
  m = s.match(/^(\d+)\s*(min|m|minutos)?$/);
  if (m) return Number(m[1]);
  return null;
}

export function lerRegime(v) {
  const s = normalizar(v).replace(/\s/g, '');
  if (!s) return null;
  if (s.includes('12x36') || s.includes('12por36') || s.includes('12/36')) return '12x36';
  if (s.includes('5x2') || s.includes('5por2')) return '5x2';
  if (s.includes('6x1') || s.includes('6por1')) return '6x1';
  if (s === '6h' || s.includes('6horas') || s.includes('36h') || s.includes('seishoras')) return '6h';
  if (s.startsWith('person') || s.includes('livre')) return 'personalizada';
  return undefined; // não reconhecido
}

/** Dias de folga: 'SÁB, DOM', 'sabado e domingo', 'seg/qua'. Vazio ou 'automática' = []. */
export function lerFolgas(v) {
  const s = normalizar(v);
  if (!s || s.startsWith('auto') || s === '-' || s === 'nao') return { folgas: [] };
  const partes = s.replace(/\s+e\s+/g, ',').split(/[\s,;/+]+/).map((p) => p.replace(/[^a-z]/g, '')).filter(Boolean);
  const folgas = [];
  const invalidas = [];
  for (const p of partes) {
    const d = DIAS[p] ?? DIAS[p.slice(0, 3)];
    if (d === undefined) invalidas.push(p); else if (!folgas.includes(d)) folgas.push(d);
  }
  return { folgas, invalidas };
}

export function lerData(v) {
  if (v === '' || v === null || v === undefined) return '';
  if (v instanceof Date) return `${v.getUTCFullYear()}-${dois(v.getUTCMonth() + 1)}-${dois(v.getUTCDate())}`;
  if (typeof v === 'number' && v > 20000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return lerData(d); }
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) { const a = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${a}-${dois(m[2])}-${dois(m[1])}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return null;
}

const lerSexo = (v) => { const s = normalizar(v); return s.startsWith('f') ? 'F' : s.startsWith('m') ? 'M' : ''; };
const lerAtivo = (v) => { const s = normalizar(v); return !(s.startsWith('inativ') || s.startsWith('deslig') || ['nao', 'n', '0', 'false'].includes(s)); };

const nomeProprio = (s) => String(s).trim().replace(/\s+/g, ' ');

/**
 * Interpreta as linhas lidas da planilha.
 * Devolve { erro } ou { itens, setoresNovos }, em que cada item tem:
 *   linha (nº na planilha), dados (trabalhador sem id), erros[], avisos[], existente (trabalhador já cadastrado com o mesmo nome).
 */
export function interpretarPlanilha(linhas, { setores = [], existentes = [], hoje }) {
  const cab = mapearCabecalho(linhas);
  if (!cab) return { erro: 'Não encontrei a coluna de nome. A primeira linha da tabela deve ter os títulos (por exemplo "Nome completo", "Função", "Setor").' };
  const { linhaCabecalho, colunas } = cab;
  const val = (linha, campo) => (colunas[campo] === undefined ? '' : textoCelula(linha[colunas[campo]]));
  const setorPorNome = new Map(setores.map((s) => [normalizar(s.nome), s]));
  const existentePorNome = new Map(existentes.map((t) => [normalizar(t.nome), t]));
  const setoresNovos = [];
  const vistos = new Set();
  const itens = [];

  for (let i = linhaCabecalho + 1; i < linhas.length; i++) {
    const linha = linhas[i];
    const nome = nomeProprio(val(linha, 'nome'));
    if (!nome || linha.every((c) => textoCelula(c) === '')) continue;
    const erros = [];
    const avisos = [];

    if (nome.split(' ').length < 2) erros.push('nome incompleto (informe nome e sobrenome)');
    const chave = normalizar(nome);
    if (vistos.has(chave)) erros.push('nome repetido na planilha');
    vistos.add(chave);

    let funcao = nomeProprio(val(linha, 'funcao'));
    if (!funcao) { funcao = 'Não informada'; avisos.push('sem função: ficou "Não informada"'); }

    let regime = lerRegime(val(linha, 'regime'));
    if (regime === undefined) { avisos.push(`regime "${val(linha, 'regime')}" não reconhecido: usado 5x2`); regime = '5x2'; }
    if (!regime) regime = '5x2';
    const r = REGIMES[regime];

    let entrada = lerHora(val(linha, 'entrada'));
    let saida = lerHora(val(linha, 'saida'));
    if (entrada === null) { erros.push(`entrada "${val(linha, 'entrada')}" inválida`); entrada = r.entrada; }
    if (saida === null) { erros.push(`saída "${val(linha, 'saida')}" inválida`); saida = r.saida; }
    if (!entrada) entrada = r.entrada;
    if (!saida) saida = r.saida;

    let intervalo = lerIntervalo(val(linha, 'intervalo'));
    if (intervalo === null) intervalo = r.intervalo;

    const { folgas, invalidas } = regime === '12x36' ? { folgas: [] } : lerFolgas(val(linha, 'folgas'));
    if (invalidas?.length) avisos.push(`dias de folga não reconhecidos: ${invalidas.join(', ')}`);

    let inicioCiclo = lerData(val(linha, 'inicioCiclo'));
    if (inicioCiclo === null) { avisos.push('início do ciclo inválido: usado hoje'); inicioCiclo = ''; }
    if (!inicioCiclo) inicioCiclo = hoje;

    let setorId = null;
    let setorNome = nomeProprio(val(linha, 'setor'));
    if (setorNome) {
      const s = setorPorNome.get(normalizar(setorNome));
      if (s) { setorId = s.id; setorNome = s.nome; } else {
        const novo = setoresNovos.find((x) => normalizar(x) === normalizar(setorNome));
        if (!novo) setoresNovos.push(setorNome);
        setorId = `novo:${normalizar(setorNome)}`;
      }
    }

    const situacao = val(linha, 'situacao');
    itens.push({
      linha: i + 1,
      erros,
      avisos,
      existente: existentePorNome.get(chave) || null,
      setorNome,
      dados: {
        nome, funcao, setorId, regime, entrada, saida, intervalo, folgas, inicioCiclo,
        sexo: lerSexo(val(linha, 'sexo')),
        ativo: situacao === '' ? true : lerAtivo(situacao),
      },
    });
  }
  if (!itens.length) return { erro: 'A planilha não tem trabalhadores abaixo da linha de títulos.' };
  return { itens, setoresNovos, colunasReconhecidas: Object.keys(colunas) };
}

/** Divide um CSV (separador ; , ou tab), respeitando aspas. */
export function lerCsv(texto) {
  const t = texto.replace(/^﻿/, '');
  const primeira = t.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].map((s) => [s, primeira.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const linhas = [];
  let linha = [];
  let campo = '';
  let aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === sep) { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      linha.push(campo); linhas.push(linha); linha = []; campo = '';
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

/** Lê o arquivo escolhido e devolve as linhas da primeira aba com dados. */
export async function lerArquivoPlanilha(arquivo) {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith('.csv') || nome.endsWith('.txt')) return lerCsv(await arquivo.text());
  if (nome.endsWith('.xls')) throw new Error('Arquivo .xls (Excel antigo) não é aceito. No Excel, use "Salvar como" › Pasta de Trabalho do Excel (.xlsx) ou CSV.');
  if (nome.endsWith('.ods')) throw new Error('Arquivo .ods não é aceito. No LibreOffice, use "Salvar como" › Excel 2007-365 (.xlsx) ou CSV.');
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await arquivo.arrayBuffer());
  // Prefere a aba "Trabalhadores"; senão, a primeira aba que tenha cabeçalho de nome.
  const abas = [...wb.worksheets].sort((a, b) => (normalizar(b.name) === 'trabalhadores') - (normalizar(a.name) === 'trabalhadores'));
  for (const ws of abas) {
    const linhas = [];
    ws.eachRow({ includeEmpty: true }, (row, n) => {
      const vals = [];
      for (let c = 1; c <= ws.columnCount; c++) vals.push(textoCelula(row.getCell(c).value));
      linhas[n - 1] = vals;
    });
    const densas = Array.from(linhas, (l) => l || []);
    if (mapearCabecalho(densas)) return densas;
  }
  throw new Error('Nenhuma aba da planilha tem a coluna de nome do trabalhador.');
}

/** Gera o modelo XLSX (aba Trabalhadores com listas de opções e aba Instruções). */
export async function gerarModeloXlsx({ empresa, setores = [] }) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'EscalaFlow';
  const ws = wb.addWorksheet('Trabalhadores', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = COLUNAS.map((c) => ({ header: c.titulo, key: c.campo, width: c.largura }));
  const cab = ws.getRow(1);
  cab.height = 42;
  cab.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });
  // Listas de opções (validação de dados) nas primeiras 1000 linhas.
  const lista = (col, opcoes) => {
    for (let r = 2; r <= 1000; r++) {
      ws.getCell(r, col).dataValidation = { type: 'list', allowBlank: true, showErrorMessage: false, formulae: [`"${opcoes.join(',')}"`] };
    }
  };
  const idx = (campo) => COLUNAS.findIndex((c) => c.campo === campo) + 1;
  lista(idx('regime'), ['5x2', '6x1', '6h', '12x36', 'Personalizada']);
  lista(idx('sexo'), ['F', 'M']);
  lista(idx('situacao'), ['Ativo', 'Inativo']);
  if (setores.length && setores.map((s) => s.nome).join(',').length < 250) lista(idx('setor'), setores.map((s) => s.nome.replace(/[",]/g, ' ')));
  for (const campo of ['entrada', 'saida', 'inicioCiclo']) ws.getColumn(idx(campo)).numFmt = '@';

  const inst = wb.addWorksheet('Instruções');
  inst.columns = [{ width: 34 }, { width: 90 }];
  const linhasInst = [
    ['MODELO DE IMPORTAÇÃO DE TRABALHADORES — EscalaFlow', ''],
    [empresa ? `Empresa: ${empresa.nomeFantasia || empresa.razaoSocial}` : '', ''],
    ['', ''],
    ['Como usar', 'Preencha a aba "Trabalhadores", uma pessoa por linha, a partir da linha 2. Não mude a linha de títulos. Salve e, no EscalaFlow, abra a empresa › Importar planilha.'],
    ['Já tem uma planilha?', 'Pode importar a sua própria: o EscalaFlow reconhece colunas como Nome, Funcionário, Colaborador, Cargo, Função, Setor, Departamento, Entrada, Saída, Intervalo e Escala. Basta ter a coluna de nome.'],
    ['', ''],
    ['Coluna', 'Como preencher'],
    ['Nome completo *', 'Obrigatório. Nome e sobrenome. Se já existir um trabalhador com o mesmo nome na empresa, ele é atualizado.'],
    ['Função ou cargo *', 'Ex.: Atendente, Enfermeira, Vigia. Se ficar vazio, entra como "Não informada".'],
    ['Setor', 'Nome do setor. Setores que não existirem são criados na importação.'],
    ['Regime', '5x2, 6x1, 6h (36h semanais), 12x36 ou Personalizada. Vazio = 5x2.'],
    ['Entrada / Saída', 'Horários no formato 08:00 e 17:00 (também aceita 8h, 08h30). Vazio = horário padrão do regime.'],
    ['Intervalo (minutos)', 'Ex.: 60. Também aceita 1h ou 01:00. Vazio = padrão do regime.'],
    ['Dias de folga', 'Dias fixos, ex.: SÁB, DOM ou SEG. Deixe vazio (ou escreva "Automática") para o sistema escolher as folgas ao gerar a escala. Ignorado no 12x36.'],
    ['Início do ciclo 12x36', 'Só para 12x36: primeiro dia de trabalho do ciclo (dd/mm/aaaa). Vazio = data da importação.'],
    ['Sexo (F/M)', 'Opcional. F aplica as regras do trabalho da mulher (CLT).'],
    ['Situação', 'Ativo ou Inativo. Vazio = Ativo.'],
    ['', ''],
    ['Exemplos (não copie para a outra aba se não quiser importá-los)', ''],
    ['Maria Aparecida Souza', 'Atendente · Atendimento · 6x1 · 08:00 · 16:20 · 60 · DOM · · F · Ativo'],
    ['João Carlos Lima', 'Vigia · Portaria · 12x36 · 19:00 · 07:00 · 60 · · 01/01/2027 · M · Ativo'],
    ['Ana Paula Reis', 'Auxiliar Administrativo · Administrativo · 5x2 · 08:00 · 17:00 · 60 · (vazio = automática) · · F · Ativo'],
  ];
  linhasInst.forEach((l) => inst.addRow(l));
  inst.getRow(1).font = { bold: true, size: 14, color: { argb: 'FF0F766E' } };
  [4, 5, 7].forEach((r) => { inst.getRow(r).font = { bold: true }; });
  inst.getColumn(2).alignment = { wrapText: true, vertical: 'top' };
  inst.getColumn(1).alignment = { vertical: 'top', wrapText: true };

  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
