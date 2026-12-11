// Modelo comum para as exportações em planilha (XLSX e ODS):
// mesma estrutura visual do PDF, expressa como linhas e células.
import { ORDEM_TIPOS, TIPOS, tiposDoEsquema } from '../lib/codes.js';
import { MESES, formatBr } from '../lib/dates.js';
import { textoNota } from '../lib/notas.js';

/** 1 unidade de largura de coluna do Excel ~ 5,6 pt (Arial 10). */
export const PT_POR_CARACTERE = 5.6;

/**
 * Converte a diagramação em uma grade genérica:
 * { colunas: [larguraPt], linhas: [{ altura, celulas: [{ texto, estilo, span }] }], linhaTabela, ... }
 */
export function montarPlanilha({ empresa, setorNome, escala, resultado, emissao, notas }) {
  const marcas = notas || { lista: [], porDia: {}, porCelula: {} };
  const sufixo = (n) => (n ? ` (${n})` : '');
  const { layout } = resultado;
  const { colunas, linhas, fontes, nivel, feriados } = layout;
  const n = colunas.length;
  const referencia = `${MESES[escala.mes - 1]} de ${escala.ano}`.toUpperCase();
  const ciencia = colunas.some((c) => c.chave === 'ciencia');
  const offset = nivel === 2 ? 3 : 2;
  const meio = Math.max(2, Math.floor(n * 0.62));

  const out = [];
  const vazio = (k) => Array.from({ length: k }, () => ({ texto: '' }));

  // Cabeçalho (logo ocupa a coluna A nas três primeiras linhas, quando existir).
  const iniEmpresa = empresa.logo ? 1 : 0;
  const cab = (texto, estilo, textoDir, estiloDir) => ({
    altura: 18,
    celulas: [
      ...(empresa.logo ? [{ texto: '' }] : []),
      { texto, estilo, span: meio - iniEmpresa },
      { texto: textoDir || '', estilo: estiloDir, span: n - meio },
    ],
  });
  out.push({ ...cab(empresa.nomeFantasia || 'Empresa', 'fantasia', 'ESCALA DE TRABALHO', 'titulo'), altura: 22 });
  out.push(cab(empresa.razaoSocial || '', 'info', referencia, 'referencia'));
  out.push(cab(empresa.cnpj ? `CNPJ: ${empresa.cnpj}` : '', 'info', `Emissão: ${formatBr(emissao)}`, 'infoDir'));
  out.push(cab(`Setor / equipe: ${setorNome}`, 'info', `Nº ${escala.numero}`, 'infoDir'));
  out.push({ altura: 6, celulas: vazio(n) });

  // Cabeçalho da tabela.
  const linhaTabela = out.length;
  out.push({
    altura: 30,
    celulas: colunas.map((c) => ({
      texto: c.subtitulo ? `${c.titulo}\n${c.subtitulo}${sufixo(marcas.porDia[c.dia.iso])}` : c.titulo,
      estilo: c.dia && (c.dia.semana === 0 || c.dia.semana === 6 || feriados[c.dia.iso]) ? 'thDestaque' : 'th',
      alinhar: c.dia ? 'center' : 'left',
    })),
  });

  for (const l of linhas) {
    out.push({
      altura: Math.max(l.altura, 18),
      celulas: colunas.map((c, i) => {
        if (c.chave === 'nome') return { texto: l.nome, estilo: 'nome' };
        if (c.chave === 'funcao') return { texto: l.setor ? `${l.funcao}\n${l.setor}` : l.funcao, estilo: 'funcao' };
        if (c.chave === 'horario') return { texto: l.horario.replace(' às ', ' '), estilo: 'td' };
        if (c.chave === 'ciencia') return { texto: '', estilo: 'td' };
        const cel = l.celulas[i - offset];
        const fimDeSemana = c.dia.semana === 0 || c.dia.semana === 6 || feriados[c.dia.iso];
        const tipo = cel?.tipo || null;
        return {
          texto: (cel ? cel.linhas.join('\n') : '') + sufixo(marcas.porCelula[`${l.id}|${c.chave}`]),
          nota: marcas.lista.find((n) => n.n === marcas.porCelula[`${l.id}|${c.chave}`])?.texto,
          estilo: tipo && tipo !== 'TRABALHO' ? `tipo_${tipo}` : fimDeSemana ? 'tdDestaque' : 'td',
        };
      }),
    });
  }
  const fimTabela = out.length - 1;

  // Observações (anotações do calendário).
  if (marcas.lista.length) {
    out.push({ altura: 6, celulas: vazio(n) });
    out.push({ altura: 13, celulas: [{ texto: 'OBSERVAÇÕES', estilo: 'obsTitulo', span: n }] });
    for (const nota of marcas.lista) out.push({ altura: 12, celulas: [{ texto: textoNota(nota), estilo: 'obs', span: n }] });
  }

  // Rodapé: legenda e assinaturas.
  out.push({ altura: 8, celulas: vazio(n) });
  const legenda = ORDEM_TIPOS.map((k) => (nivel === 2 ? `${TIPOS[k].curto} = ${TIPOS[k].rotulo}` : TIPOS[k].rotulo) +
    (k === 'TRABALHO' ? (nivel === 2 ? ' (horário da coluna HORÁRIO)' : ' (entrada-saída)') : ` (${TIPOS[k].descricao.toLowerCase()})`));
  out.push({ altura: 16, celulas: [{ texto: `LEGENDA: ${legenda.join('   ·   ')}`, estilo: 'legenda', span: n }] });
  out.push({ altura: 26, celulas: vazio(n) });
  const metadeAssin = Math.max(2, Math.floor(n / 2));
  out.push({
    altura: 14,
    celulas: [
      { texto: escala.responsavel || '', estilo: 'assinatura', span: metadeAssin },
      { texto: `Data de emissão: ${formatBr(emissao)}  ·  Escala nº ${escala.numero}`, estilo: 'infoDir', span: n - metadeAssin },
    ],
  });
  out.push({
    altura: 14,
    celulas: [
      { texto: 'Responsável pela elaboração (assinatura)', estilo: 'info', span: metadeAssin },
      { texto: ciencia ? 'Ciência dos trabalhadores: assinatura na coluna CIÊNCIA' : 'Gerado pelo EscalaFlow', estilo: 'infoDir', span: n - metadeAssin },
    ],
  });

  return {
    colunas: colunas.map((c) => c.largura),
    linhas: out,
    linhaTabela,
    fimTabela,
    fontes,
    esquema: escala.esquema || 'suave',
    papel: layout.pagina.nome,
  };
}

/** Estilos comuns (cores em RRGGBB). */
export function estilos(fontes, esquema) {
  const tipos = tiposDoEsquema(esquema);
  const base = { fonte: 'Arial', tamanho: fontes.celula, cor: '1F2933', borda: false, negrito: false, alinhar: 'left', fundo: null };
  const tabela = { ...base, borda: true, alinhar: 'center' };
  const e = {
    fantasia: { ...base, tamanho: 14, negrito: true },
    titulo: { ...base, tamanho: 15, negrito: true, alinhar: 'right' },
    referencia: { ...base, tamanho: 11, negrito: true, alinhar: 'right' },
    info: { ...base, tamanho: 9, cor: '52606D' },
    infoDir: { ...base, tamanho: 9, cor: '52606D', alinhar: 'right' },
    th: { ...tabela, tamanho: fontes.cabecalho, negrito: true, fundo: 'E4E7EB' },
    thDestaque: { ...tabela, tamanho: fontes.cabecalho, negrito: true, fundo: 'D5DAE0' },
    nome: { ...tabela, tamanho: fontes.nome, negrito: true, alinhar: 'left' },
    funcao: { ...tabela, tamanho: fontes.funcao, alinhar: 'left' },
    td: { ...tabela },
    tdDestaque: { ...tabela, fundo: 'F1F3F5' },
    legenda: { ...base, tamanho: 8 },
    obsTitulo: { ...base, tamanho: 7.5, negrito: true },
    obs: { ...base, tamanho: 7.5 },
    assinatura: { ...base, tamanho: 9, negrito: true, bordaSuperior: true },
  };
  for (const k of ORDEM_TIPOS) {
    if (k === 'TRABALHO') continue;
    e[`tipo_${k}`] = { ...tabela, negrito: true, fundo: tipos[k].cor.slice(1), cor: tipos[k].texto.slice(1) };
  }
  return e;
}
