// Exportação ODS (LibreOffice Calc), gerada diretamente no formato OpenDocument 1.2.
import JSZip from 'jszip';
import { estilos, montarPlanilha } from './planilha.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pt = (n) => `${n.toFixed(2)}pt`;

const NS = [
  'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"',
  'xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"',
  'xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"',
  'xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"',
  'xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"',
  'xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"',
  'xmlns:xlink="http://www.w3.org/1999/xlink"',
  'xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"',
  'xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"',
  'xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"',
].join(' ');

function estiloCelula(nome, e) {
  const borda = e.borda ? ' fo:border="0.5pt solid #9AA5B1"' : '';
  const bordaSup = e.bordaSuperior ? ' fo:border-top="0.75pt solid #1F2933"' : '';
  const fundo = e.fundo ? ` fo:background-color="#${e.fundo}"` : '';
  const alinhar = { left: 'start', center: 'center', right: 'end' }[e.alinhar] || 'start';
  return `<style:style style:name="${nome}" style:family="table-cell">
  <style:table-cell-properties style:vertical-align="middle" fo:wrap-option="wrap" fo:padding="1.5pt"${borda}${bordaSup}${fundo}/>
  <style:paragraph-properties fo:text-align="${alinhar}"/>
  <style:text-properties style:font-name="Arial" fo:font-family="Arial" fo:font-size="${e.tamanho}pt" fo:color="#${e.cor}" fo:font-weight="${e.negrito ? 'bold' : 'normal'}"/>
</style:style>`;
}

export async function gerarOds(dados) {
  const p = montarPlanilha(dados);
  const est = estilos(p.fontes, p.esquema);
  const { empresa } = dados;
  const papel = p.papel === 'A3' ? { w: 420, h: 297 } : { w: 297, h: 210 };

  // Variações de alinhamento (cabeçalho de dias centralizado).
  const nomesEstilo = {};
  const automaticos = [];
  const estiloDe = (chave, alinhar) => {
    const k = `${chave}|${alinhar || ''}`;
    if (!nomesEstilo[k]) {
      const nome = `ce${Object.keys(nomesEstilo).length + 1}`;
      nomesEstilo[k] = nome;
      automaticos.push(estiloCelula(nome, { ...est[chave], ...(alinhar ? { alinhar } : {}) }));
    }
    return nomesEstilo[k];
  };

  const colunasXml = p.colunas.map((w, i) => {
    automaticos.push(`<style:style style:name="co${i}" style:family="table-column"><style:table-column-properties style:column-width="${pt(w)}"/></style:style>`);
    return `<table:table-column table:style-name="co${i}"/>`;
  }).join('');

  const linhasXml = p.linhas.map((linha, r) => {
    automaticos.push(`<style:style style:name="ro${r}" style:family="table-row"><style:table-row-properties style:row-height="${pt(linha.altura)}" style:use-optimal-row-height="false"/></style:style>`);
    let celulas = '';
    linha.celulas.forEach((cel, idx) => {
      const span = cel.span || 1;
      const estilo = cel.estilo ? ` table:style-name="${estiloDe(cel.estilo, cel.alinhar)}"` : '';
      const spanAttr = span > 1 ? ` table:number-columns-spanned="${span}" table:number-rows-spanned="1"` : '';
      const paragrafos = cel.texto ? String(cel.texto).split('\n').map((t) => `<text:p>${esc(t)}</text:p>`).join('') : '';
      const tipo = cel.texto ? ' office:value-type="string"' : '';
      let logo = '';
      if (r === 0 && idx === 0 && empresa.logo) {
        const prop = (empresa.logoLargura || 1) / (empresa.logoAltura || 1);
        const alt = 52;
        const larg = Math.min(p.colunas[0] * 0.95, alt * prop);
        logo = `<draw:frame draw:name="Logomarca" draw:z-index="0" svg:x="2pt" svg:y="2pt" svg:width="${pt(larg)}" svg:height="${pt(larg / prop)}"><draw:image xlink:href="Pictures/logo.${extLogo(empresa.logo)}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame>`;
      }
      celulas += `<table:table-cell${estilo}${spanAttr}${tipo}>${logo}${paragrafos}</table:table-cell>`;
      if (span > 1) celulas += '<table:covered-table-cell/>'.repeat(span - 1);
    });
    return `<table:table-row table:style-name="ro${r}">${celulas}</table:table-row>`;
  }).join('\n');

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content ${NS} office:version="1.2">
<office:font-face-decls><style:font-face style:name="Arial" svg:font-family="Arial" style:font-family-generic="swiss"/></office:font-face-decls>
<office:automatic-styles>
<style:style style:name="ta1" style:family="table" style:master-page-name="Escala"><style:table-properties table:display="true"/></style:style>
${automaticos.join('\n')}
</office:automatic-styles>
<office:body><office:spreadsheet>
<table:table table:name="Escala" table:style-name="ta1" table:print-ranges="Escala.A1:Escala.${colLetra(p.colunas.length)}${p.linhas.length}">
${colunasXml}
${linhasXml}
</table:table>
</office:spreadsheet></office:body>
</office:document-content>`;

  const styles = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles ${NS} office:version="1.2">
<office:font-face-decls><style:font-face style:name="Arial" svg:font-family="Arial" style:font-family-generic="swiss"/></office:font-face-decls>
<office:styles><style:default-style style:family="table-cell"><style:text-properties style:font-name="Arial" fo:font-size="10pt"/></style:default-style></office:styles>
<office:automatic-styles>
<style:page-layout style:name="pm1">
  <style:page-layout-properties fo:page-width="${papel.w}mm" fo:page-height="${papel.h}mm" style:print-orientation="landscape" fo:margin-top="7mm" fo:margin-bottom="7mm" fo:margin-left="7mm" fo:margin-right="7mm" style:scale-to-X="1" style:scale-to-Y="1" style:table-centering="horizontal" style:print="objects charts drawings"/>
  <style:header-style/><style:footer-style/>
</style:page-layout>
</office:automatic-styles>
<office:master-styles>
<style:master-page style:name="Escala" style:page-layout-name="pm1"><style:header style:display="false"/><style:footer style:display="false"/></style:master-page>
</office:master-styles>
</office:document-styles>`;

  const meta = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta ${NS} office:version="1.2"><office:meta><meta:generator>EscalaFlow</meta:generator></office:meta></office:document-meta>`;

  const zip = new JSZip();
  zip.file('mimetype', 'application/vnd.oasis.opendocument.spreadsheet', { compression: 'STORE' });
  zip.file('content.xml', content);
  zip.file('styles.xml', styles);
  zip.file('meta.xml', meta);
  let manifestLogo = '';
  if (empresa.logo) {
    const ext = extLogo(empresa.logo);
    zip.file(`Pictures/logo.${ext}`, empresa.logo.split(',')[1], { base64: true });
    manifestLogo = `<manifest:file-entry manifest:full-path="Pictures/logo.${ext}" manifest:media-type="image/${ext === 'png' ? 'png' : 'jpeg'}"/>`;
  }
  zip.file('META-INF/manifest.xml', `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
<manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="application/vnd.oasis.opendocument.spreadsheet"/>
<manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
<manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
${manifestLogo}
</manifest:manifest>`);

  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.oasis.opendocument.spreadsheet' });
}

function extLogo(dataUrl) {
  return dataUrl.startsWith('data:image/png') ? 'png' : 'jpg';
}

function colLetra(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
