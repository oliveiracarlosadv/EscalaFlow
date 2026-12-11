// Exportação XLSX (Excel) com ExcelJS: estilos, logomarca e impressão em página única.
import ExcelJS from 'exceljs';
import { PT_POR_CARACTERE, estilos, montarPlanilha } from './planilha.js';

const argb = (hex) => `FF${hex}`;
const fina = { style: 'thin', color: { argb: 'FF9AA5B1' } };

export async function gerarXlsx(dados) {
  const p = montarPlanilha(dados);
  const est = estilos(p.fontes, p.esquema);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'EscalaFlow';
  wb.created = new Date();

  const ws = wb.addWorksheet('Escala', {
    pageSetup: {
      paperSize: p.papel === 'A3' ? 8 : 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 1,
      horizontalCentered: true,
      margins: { left: 0.28, right: 0.28, top: 0.28, bottom: 0.28, header: 0, footer: 0 },
    },
    views: [{ showGridLines: false }],
  });

  ws.columns = p.colunas.map((w) => ({ width: Math.max(2.5, w / PT_POR_CARACTERE) }));

  p.linhas.forEach((linha, r) => {
    const row = ws.getRow(r + 1);
    row.height = linha.altura;
    let c = 1;
    for (const cel of linha.celulas) {
      const span = cel.span || 1;
      const cell = row.getCell(c);
      cell.value = cel.texto;
      if (cel.nota) cell.note = cel.nota;
      const e = est[cel.estilo];
      if (e) {
        cell.font = { name: 'Arial', size: e.tamanho, bold: e.negrito, color: { argb: argb(e.cor) } };
        cell.alignment = { vertical: 'middle', horizontal: cel.alinhar || e.alinhar, wrapText: true };
        if (e.fundo) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(e.fundo) } };
        if (e.borda) cell.border = { top: fina, left: fina, bottom: fina, right: fina };
        if (e.bordaSuperior) cell.border = { top: { style: 'thin', color: { argb: 'FF1F2933' } } };
      }
      if (span > 1) {
        ws.mergeCells(r + 1, c, r + 1, c + span - 1);
        if (e?.bordaSuperior) {
          for (let k = c; k < c + span; k++) row.getCell(k).border = { top: { style: 'thin', color: { argb: 'FF1F2933' } } };
        }
      }
      c += span;
    }
  });

  // Linha separadora abaixo do cabeçalho.
  const linhaSep = 4;
  for (let k = 1; k <= p.colunas.length; k++) {
    const cell = ws.getRow(linhaSep).getCell(k);
    cell.border = { ...(cell.border || {}), bottom: { style: 'medium', color: { argb: 'FF1F2933' } } };
  }

  // Logomarca.
  const { empresa } = dados;
  if (empresa.logo) {
    const ext = empresa.logo.startsWith('data:image/png') ? 'png' : 'jpeg';
    const id = wb.addImage({ base64: empresa.logo, extension: ext });
    const alt = 52;
    const larg = Math.min(p.colunas[0] * 0.95, alt * ((empresa.logoLargura || 1) / (empresa.logoAltura || 1)));
    ws.addImage(id, { tl: { col: 0.05, row: 0.15 }, ext: { width: larg * (96 / 72), height: Math.min(alt, larg / ((empresa.logoLargura || 1) / (empresa.logoAltura || 1))) * (96 / 72) } });
  }

  ws.pageSetup.printArea = `A1:${ws.getColumn(p.colunas.length).letter}${p.linhas.length}`;

  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
