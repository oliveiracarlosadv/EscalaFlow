// Exporta o relatório de horas em XLSX: resumo por trabalhador e lista de faltas.
import ExcelJS from 'exceljs';
import { MESES, formatBr } from '../lib/dates.js';
import { TIPOS_FALTA } from '../lib/relatorio.js';

const borda = { style: 'thin', color: { argb: 'FF9AA5B1' } };
const bordas = { top: borda, left: borda, bottom: borda, right: borda };
const CAB = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6EEF2' } };
const FMT_H = '[h]:mm'; // horas em formato de duração

const comoDuracao = (min) => min / (24 * 60); // valor de tempo do Excel

export async function gerarRelatorioXlsx({ rel, empresa, escala, setor, emissao }) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'EscalaFlow';
  wb.created = new Date();
  const { semanas, linhas, totais } = rel;

  // ---------- Aba 1: horas ----------
  const ws = wb.addWorksheet('Horas', {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0, footer: 0 } },
    views: [{ state: 'frozen', ySplit: 6, xSplit: 2 }],
  });
  const nCols = 2 + semanas.length + 5;
  ws.mergeCells(1, 1, 1, nCols);
  ws.getCell(1, 1).value = 'RELATÓRIO DE HORAS DA ESCALA';
  ws.getCell(1, 1).font = { bold: true, size: 14 };
  ws.mergeCells(2, 1, 2, nCols);
  ws.getCell(2, 1).value = `${empresa.razaoSocial || empresa.nomeFantasia}${empresa.cnpj ? ` · CNPJ ${empresa.cnpj}` : ''}`;
  ws.mergeCells(3, 1, 3, nCols);
  ws.getCell(3, 1).value = `${MESES[escala.mes - 1]} de ${escala.ano} · ${setor} · Escala nº ${escala.numero} · Emissão ${formatBr(emissao)}`;
  ws.getCell(3, 1).font = { color: { argb: 'FF52606D' } };

  const cab = ['Trabalhador', 'Função', ...semanas.map((s) => `${s.rotulo} (${s.periodo})`), 'Total escalado', 'Dias de trabalho', 'Faltas', 'Faltas justificadas', 'Horas trabalhadas'];
  const rCab = ws.getRow(5);
  cab.forEach((t, i) => {
    const c = rCab.getCell(i + 1);
    c.value = t;
    c.font = { bold: true };
    c.fill = CAB;
    c.border = bordas;
    c.alignment = { horizontal: i < 2 ? 'left' : 'center', vertical: 'middle', wrapText: true };
  });
  rCab.height = 32;

  let r = 6;
  for (const l of linhas) {
    const row = ws.getRow(r++);
    const valores = [
      l.trabalhador.nome, l.trabalhador.funcao || '',
      ...l.previstoSemana.map(comoDuracao), comoDuracao(l.previstoMes), l.diasTrabalho, l.faltas.F, l.faltas.J, comoDuracao(l.realizadoMes),
    ];
    valores.forEach((v, i) => {
      const c = row.getCell(i + 1);
      c.value = v;
      c.border = bordas;
      const ehHora = (i >= 2 && i < 2 + semanas.length) || i === 2 + semanas.length || i === valores.length - 1;
      if (ehHora) c.numFmt = FMT_H;
      c.alignment = { horizontal: i < 2 ? 'left' : 'center' };
      if (i >= 2 && i < 2 + semanas.length && l.previstoSemana[i - 2] > 44 * 60) c.font = { color: { argb: 'FFC0392B' }, bold: true };
    });
  }
  const tot = ws.getRow(r);
  ['TOTAL', `${linhas.length} trabalhador(es)`, ...totais.previstoSemana.map(comoDuracao), comoDuracao(totais.previstoMes), totais.diasTrabalho, totais.faltasF, totais.faltasJ, comoDuracao(totais.realizadoMes)]
    .forEach((v, i) => {
      const c = tot.getCell(i + 1);
      c.value = v;
      c.font = { bold: true };
      c.fill = CAB;
      c.border = bordas;
      if (i >= 2 && (i < 3 + semanas.length || i === nCols - 1)) c.numFmt = FMT_H;
      c.alignment = { horizontal: i < 2 ? 'left' : 'center' };
    });
  ws.getRow(r + 2).getCell(1).value = 'Horas descontado o intervalo. Semanas de segunda a domingo, dentro do mês. Horas trabalhadas = escalado − faltas (justificadas ou não).';
  ws.getRow(r + 2).getCell(1).font = { italic: true, size: 9, color: { argb: 'FF52606D' } };

  ws.columns.forEach((col, i) => { col.width = i === 0 ? 34 : i === 1 ? 22 : 14; });

  // ---------- Aba 2: faltas ----------
  const wf = wb.addWorksheet('Faltas');
  const cabF = ['Trabalhador', 'Data', 'Dia', 'Tipo', 'Horas não trabalhadas'];
  cabF.forEach((t, i) => {
    const c = wf.getRow(1).getCell(i + 1);
    c.value = t;
    c.font = { bold: true };
    c.fill = CAB;
    c.border = bordas;
  });
  let rf = 2;
  const dias = Object.fromEntries(rel.dias.map((d) => [d.iso, d]));
  const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  for (const l of linhas) {
    for (const f of [...l.dataFaltas].sort((a, b) => a.iso.localeCompare(b.iso))) {
      const cel = escala.celulas?.[l.trabalhador.id]?.[f.iso];
      const ini = cel?.entrada?.split(':').map(Number) || [0, 0];
      const fim = cel?.saida?.split(':').map(Number) || [0, 0];
      let min = fim[0] * 60 + fim[1] - (ini[0] * 60 + ini[1]);
      if (min <= 0) min += 24 * 60;
      min = Math.max(0, min - (Number(l.trabalhador.intervalo) || 0));
      const row = wf.getRow(rf++);
      [l.trabalhador.nome, formatBr(f.iso), DIAS[dias[f.iso]?.semana ?? 0], TIPOS_FALTA[f.tipo].rotulo, comoDuracao(min)].forEach((v, i) => {
        const c = row.getCell(i + 1);
        c.value = v;
        c.border = bordas;
        if (i === 4) c.numFmt = FMT_H;
      });
    }
  }
  if (rf === 2) wf.getRow(2).getCell(1).value = 'Nenhuma falta marcada no mês.';
  wf.columns = [{ width: 34 }, { width: 12 }, { width: 12 }, { width: 20 }, { width: 22 }];

  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
