// Motor de diagramação: encaixa a escala em UMA única página paisagem (A4 ou A3),
// ajustando colunas e tipografia sem comprometer a legibilidade.
// Todas as medidas estão em pontos tipográficos (1 pt = 1/72 pol).
import { DIAS_SEMANA, diasDoMes, feriadosNacionais } from './dates.js';
import { TIPOS, horarioEmpilhado, horarioExtenso, horarioLinha } from './codes.js';
import { textoNota } from './notas.js';

export const FONTE_OBS = 7.5;

export const PAPEIS = {
  A4: { nome: 'A4', largura: 841.89, altura: 595.28 },
  A3: { nome: 'A3', largura: 1190.55, altura: 841.89 },
};

export const MARGEM = 20; // ~7 mm: margens reduzidas
export const ALTURA_CABECALHO = 64;
export const ALTURA_RODAPE = 74;
export const ESPACO = 6; // respiro entre blocos

// Limites de legibilidade: abaixo disso o documento não é considerado legível.
export const FONTE_PREFERIDA = 12;
export const FONTE_MIN_NOME = 7.5;
export const FONTE_MIN_CELULA = 6.5;
const FONTE_CONFORTAVEL = 9; // primeira passada tenta manter os nomes a partir deste tamanho

// Medição de texto com métricas da Arial (Helvetica no PDF é métrica-compatível).
let ctx;
export function larguraTexto(texto, tamanho, negrito = false) {
  if (!ctx) {
    if (typeof document === 'undefined') return texto.length * tamanho * 0.56;
    ctx = document.createElement('canvas').getContext('2d');
  }
  ctx.font = `${negrito ? 'bold ' : ''}${tamanho}px Arial, Helvetica, sans-serif`;
  return ctx.measureText(texto).width;
}

/** Quebra o texto em linhas que caibam na largura (por palavras). */
export function quebrarLinhas(texto, largura, tamanho, negrito = false) {
  const palavras = String(texto || '').split(/\s+/).filter(Boolean);
  const linhas = [];
  let atual = '';
  for (const p of palavras) {
    const teste = atual ? `${atual} ${p}` : p;
    if (!atual || larguraTexto(teste, tamanho, negrito) <= largura) atual = teste;
    else {
      linhas.push(atual);
      atual = p;
    }
  }
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [''];
}

/** Horário mais frequente do trabalhador no mês (usado no modo compacto). */
function horarioPredominante(linha, trab) {
  const conta = {};
  for (const cel of Object.values(linha || {})) {
    if (cel?.tipo === 'TRABALHO') {
      const k = `${cel.entrada}|${cel.saida}`;
      conta[k] = (conta[k] || 0) + 1;
    }
  }
  const melhor = Object.entries(conta).sort((a, b) => b[1] - a[1])[0];
  if (!melhor) return { entrada: trab.entrada, saida: trab.saida };
  const [entrada, saida] = melhor[0].split('|');
  return { entrada, saida };
}

/**
 * Níveis de compactação (aplicados em ordem):
 *  0 - horário em uma linha ("08-17h") e rótulos completos ("FOLGA");
 *  1 - horário em duas linhas ("08h / 17h") e rótulos completos;
 *  2 - coluna HORÁRIO com o turno predominante; dias com esse turno mostram "T",
 *      demais horários em duas linhas e rótulos abreviados ("F", "FER"...).
 */
function textoCelula(cel, nivel, padrao) {
  if (!cel) return [''];
  const tipo = TIPOS[cel.tipo] || TIPOS.FOLGA;
  if (cel.tipo === 'TRABALHO') {
    if (nivel === 0) return [horarioLinha(cel.entrada, cel.saida)];
    if (nivel === 2 && cel.entrada === padrao.entrada && cel.saida === padrao.saida) return ['T'];
    return horarioEmpilhado(cel.entrada, cel.saida);
  }
  return [nivel === 2 ? tipo.curto : tipo.rotulo];
}

/** Monta os dados de linhas (independente de medidas). */
function montarLinhas(escala, trabalhadores, setores, nivel, mostrarSetor) {
  const dias = diasDoMes(escala.ano, escala.mes);
  return trabalhadores.map((t) => {
    const linha = escala.celulas?.[t.id] || {};
    const padrao = horarioPredominante(linha, t);
    const setor = setores.find((s) => s.id === t.setorId)?.nome || '';
    return {
      id: t.id,
      nome: t.nome,
      funcao: t.funcao || '',
      setor: mostrarSetor ? setor : '',
      horario: horarioExtenso(padrao.entrada, padrao.saida),
      celulas: dias.map((d) => {
        const cel = linha[d.iso];
        return { tipo: cel?.tipo || null, linhas: textoCelula(cel, nivel, padrao) };
      }),
    };
  });
}

/** Menor largura em que todos os textos cabem em até 2 linhas. */
function larguraDuasLinhas(textos, tamanho, negrito, maxima) {
  let w = Math.max(...textos.map((t) => Math.max(...String(t || '').split(/\s+/).map((p) => larguraTexto(p, tamanho, negrito)))), 10);
  while (w < maxima && textos.some((t) => quebrarLinhas(t, w, tamanho, negrito).length > 2)) w += 2;
  return Math.min(w, maxima);
}

function tentar({ papel, nivel, fonte, fonteCelula, quebrar, dias, linhasBase, ciencia, mostrarSetor, reserva = 0 }) {
  const pag = PAPEIS[papel];
  const W = pag.largura - 2 * MARGEM;
  const H = pag.altura - 2 * MARGEM - ALTURA_CABECALHO - ALTURA_RODAPE - 2 * ESPACO - reserva;
  const PAD = 3; // padding horizontal das colunas de texto
  const PAD_DIA = 1.5; // padding horizontal das colunas de dias
  const LH = 1.18; // altura de linha

  const fNome = fonte;
  const fFuncao = Math.max(fonte - 1, FONTE_MIN_NOME);
  const fCelula = fonteCelula;
  const fCabecalho = Math.max(Math.min(fonteCelula, 10), FONTE_MIN_CELULA);

  // Colunas de texto: largura de uma linha (ideal) ou de duas linhas (quando o espaço aperta).
  const nomes = linhasBase.map((l) => l.nome);
  const funcoes = linhasBase.map((l) => l.funcao);
  const umaLinhaNome = Math.max(...nomes.map((t) => larguraTexto(t, fNome, true)), larguraTexto('TRABALHADOR', fCabecalho, true));
  const umaLinhaFuncao = Math.max(
    ...linhasBase.map((l) => Math.max(larguraTexto(l.funcao, fFuncao), mostrarSetor ? larguraTexto(l.setor, fFuncao - 1) : 0)),
    larguraTexto(mostrarSetor ? 'FUNÇÃO / SETOR' : 'FUNÇÃO', fCabecalho, true),
  );
  const wNome = (quebrar ? Math.max(larguraDuasLinhas(nomes, fNome, true, W * 0.26), larguraTexto('TRABALHADOR', fCabecalho, true)) : Math.min(umaLinhaNome, W * 0.26)) + 2 * PAD + 1;
  const wFuncao = (quebrar ? Math.max(larguraDuasLinhas(funcoes, fFuncao, false, W * 0.17), larguraTexto('FUNÇÃO', fCabecalho, true), mostrarSetor ? Math.max(...linhasBase.map((l) => larguraTexto(l.setor, fFuncao - 1))) : 0) : Math.min(umaLinhaFuncao, W * 0.17)) + 2 * PAD + 1;
  const wHorario = nivel === 2
    ? Math.max(...linhasBase.map((l) => larguraTexto(l.horario.replace(' às ', ' '), fCelula)), larguraTexto('HORÁRIO', fCabecalho, true)) + 2 * PAD + 3
    : 0;
  const wCiencia = ciencia ? Math.max(56, larguraTexto('CIÊNCIA', fCabecalho, true) + 2 * PAD) : 0;

  // Largura mínima de cada coluna de dia.
  // Cabeçalho: o nome mais largo entre os 7 dias (DOM e QUA são mais largos que SÁB).
  const larguraNomesDias = (f) => Math.max(...DIAS_SEMANA.map((n) => larguraTexto(n, f, true)), larguraTexto('31', f, true));
  let precisaDia = larguraNomesDias(FONTE_MIN_CELULA) + 1;
  for (const l of linhasBase) for (const c of l.celulas) for (const t of c.linhas) {
    precisaDia = Math.max(precisaDia, larguraTexto(t, fCelula, c.tipo !== 'TRABALHO'));
  }
  precisaDia += 2 * PAD_DIA;

  const restante = W - wNome - wFuncao - wHorario - wCiencia;
  const wDia = restante / dias.length;
  if (wDia < precisaDia) return null;
  // Fonte do cabeçalho dos dias: a maior que cabe com folga dentro da coluna (centralizada, sem encostar nas linhas).
  let fCabDia = fCabecalho;
  while (fCabDia > FONTE_MIN_CELULA && larguraNomesDias(fCabDia) + 2 * PAD_DIA + 1.5 > wDia) fCabDia -= 0.25;

  // Alturas de linha.
  let excedeu = false;
  const linhas = linhasBase.map((l) => {
    const nomeLinhas = quebrarLinhas(l.nome, wNome - 2 * PAD - 1, fNome, true);
    const funcaoLinhas = quebrarLinhas(l.funcao, wFuncao - 2 * PAD - 1, fFuncao);
    if (nomeLinhas.length > 2 || funcaoLinhas.length > 2) excedeu = true;
    const altTexto = Math.max(
      nomeLinhas.length * fNome * LH,
      funcaoLinhas.length * fFuncao * LH + (l.setor ? (fFuncao - 1) * LH : 0),
      Math.max(...l.celulas.map((c) => c.linhas.length)) * fCelula * LH,
      ciencia ? 16 : 0,
    );
    return { ...l, nomeLinhas, funcaoLinhas, altura: altTexto + 4 };
  });
  if (excedeu) return null; // nomes e funções completos em no máximo 2 linhas

  const altCabecalhoTabela = 2 * fCabecalho * LH + 4;
  const altTotal = altCabecalhoTabela + linhas.reduce((s, l) => s + l.altura, 0);
  if (altTotal > H) return null;

  // Sobra de altura: distribui um pouco para dar respiro, sem esticar demais.
  const extra = Math.min((H - altTotal) / Math.max(linhas.length, 1), fNome * 0.8);
  for (const l of linhas) l.altura += extra;

  const colunas = [
    { chave: 'nome', titulo: 'TRABALHADOR', largura: wNome },
    { chave: 'funcao', titulo: mostrarSetor ? 'FUNÇÃO / SETOR' : 'FUNÇÃO', largura: wFuncao },
  ];
  if (nivel === 2) colunas.push({ chave: 'horario', titulo: 'HORÁRIO', largura: wHorario });
  dias.forEach((d) => colunas.push({ chave: d.iso, titulo: DIAS_SEMANA[d.semana], subtitulo: String(d.dia).padStart(2, '0'), largura: wDia, dia: d }));
  if (ciencia) colunas.push({ chave: 'ciencia', titulo: 'CIÊNCIA', largura: wCiencia });

  return {
    papel, nivel, fontes: { nome: fNome, funcao: fFuncao, celula: fCelula, cabecalho: fCabecalho, cabecalhoDia: fCabDia },
    pagina: pag, colunas, linhas, altCabecalhoTabela, larguraUtil: W, alturaUtil: H,
  };
}

/**
 * Calcula a diagramação. papel: 'A4' | 'A3'.
 * Retorna { layout, cabe, sugestaoA3, aviso }.
 */
export function diagramar({ escala, trabalhadores, setores, papel = 'A4', ciencia = false, notas = [] }) {
  const dias = diasDoMes(escala.ano, escala.mes);
  const feriados = feriadosNacionais(escala.ano);
  const mostrarSetor = !escala.setorId && new Set(trabalhadores.map((t) => t.setorId)).size > 1;
  const base = (nivel) => montarLinhas(escala, trabalhadores, setores, nivel, mostrarSetor);

  // Observações (anotações) ocupam um bloco próprio acima do rodapé, dentro da mesma folha.
  const observacoes = (p) => {
    if (!notas.length) return { linhas: [], altura: 0 };
    const W = PAPEIS[p].largura - 2 * MARGEM;
    const linhas = notas.flatMap((n) => quebrarLinhas(textoNota(n), W - 4, FONTE_OBS));
    return { linhas, altura: (linhas.length + 1) * FONTE_OBS * 1.25 + ESPACO + 4 };
  };

  const procurar = (p) => {
    const reserva = observacoes(p).altura;
    // 1ª passada: fontes confortáveis (12 -> 9), do nível menos ao mais compacto.
    // 2ª passada: fontes mínimas legíveis (8,5 -> 7,5).
    const passadas = [[FONTE_PREFERIDA, FONTE_CONFORTAVEL], [FONTE_CONFORTAVEL - 0.5, FONTE_MIN_NOME]];
    for (const [de, ate] of passadas) {
      for (let nivel = 0; nivel <= 2; nivel++) {
        const linhasBase = base(nivel);
        for (let f = de; f >= ate; f -= 0.5) {
          // Células podem ficar até 3 pt menores que os nomes (prioridade de leitura: nome e função).
          const maxCel = Math.min(f - 1, 11);
          for (let fc = maxCel; fc >= Math.max(FONTE_MIN_CELULA, f - 3); fc -= 0.5) {
            for (const quebrar of [false, true]) {
              const r = tentar({ papel: p, nivel, fonte: f, fonteCelula: fc, quebrar, dias, linhasBase, ciencia, mostrarSetor, reserva });
              if (r) return r;
            }
          }
        }
      }
    }
    return null;
  };

  const extras = (p) => ({ dias, feriados, mostrarSetor, observacoes: observacoes(p) });
  const layout = procurar(papel);
  if (layout) return { layout: { ...layout, ...extras(papel) }, cabe: true };

  if (papel === 'A4') {
    const a3 = procurar('A3');
    return {
      layout: { ...forcar('A4'), ...extras('A4') },
      cabe: false,
      sugestaoA3: Boolean(a3),
      aviso: a3
        ? 'Não é possível manter todos os dados legíveis em uma única folha A4. Recomenda-se utilizar papel A3 em paisagem.'
        : 'Os dados não cabem de forma legível em uma única folha, nem mesmo em A3. Divida a escala por setor ou equipe.',
    };
  }
  return {
    layout: { ...forcar('A3'), ...extras('A3') },
    cabe: false,
    aviso: 'Os dados não cabem de forma legível em uma única folha A3. Divida a escala por setor ou equipe.',
  };

  // Último recurso: fontes mínimas no nível mais compacto, ignorando os limites (apenas para pré-visualização).
  function forcar(p) {
    const linhasBase = base(2);
    const pag = PAPEIS[p];
    const H = pag.altura - 2 * MARGEM - ALTURA_CABECALHO - ALTURA_RODAPE - 2 * ESPACO - observacoes(p).altura;
    const W = pag.largura - 2 * MARGEM;
    const f = FONTE_MIN_NOME;
    const fc = FONTE_MIN_CELULA;
    const wNome = W * 0.2;
    const wFuncao = W * 0.12;
    const wHorario = W * 0.07;
    const wCiencia = ciencia ? 60 : 0;
    const wDia = (W - wNome - wFuncao - wHorario - wCiencia) / dias.length;
    // Nomes dos dias centralizados e com folga: reduz a fonte do cabeçalho se preciso.
    let fcDia = fc;
    const largDias = (t) => Math.max(...DIAS_SEMANA.map((n) => larguraTexto(n, t, true)));
    while (fcDia > 5 && largDias(fcDia) + 4.5 > wDia) fcDia -= 0.25;
    const alt = Math.max((H - 2 * fc * 1.18 - 4) / Math.max(linhasBase.length, 1), 6);
    const linhas = linhasBase.map((l) => ({
      ...l,
      nomeLinhas: quebrarLinhas(l.nome, wNome - 6, f, true).slice(0, 2),
      funcaoLinhas: quebrarLinhas(l.funcao, wFuncao - 6, f).slice(0, 2),
      altura: alt,
    }));
    const colunas = [
      { chave: 'nome', titulo: 'TRABALHADOR', largura: wNome },
      { chave: 'funcao', titulo: mostrarSetor ? 'FUNÇÃO / SETOR' : 'FUNÇÃO', largura: wFuncao },
      { chave: 'horario', titulo: 'HORÁRIO', largura: wHorario },
      ...dias.map((d) => ({ chave: d.iso, titulo: DIAS_SEMANA[d.semana], subtitulo: String(d.dia).padStart(2, '0'), largura: wDia, dia: d })),
    ];
    if (ciencia) colunas.push({ chave: 'ciencia', titulo: 'CIÊNCIA', largura: wCiencia });
    return {
      papel: p, nivel: 2, fontes: { nome: f, funcao: f, celula: fc, cabecalho: fc, cabecalhoDia: fcDia },
      pagina: pag, colunas, linhas, altCabecalhoTabela: 2 * fc * 1.18 + 4, larguraUtil: W, alturaUtil: H,
    };
  }
}
