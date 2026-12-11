// Anotações livres da escala: por dia (coluna) ou por trabalhador em um dia (célula).
// escala.notasDia  = { 'AAAA-MM-DD': 'texto' }
// escala.notasCel  = { trabalhadorId: { 'AAAA-MM-DD': 'texto' } }
import { formatBr } from './dates.js';

/**
 * Lista numerada das anotações, em ordem de data (anotação do dia antes das individuais).
 * Retorna { lista: [{ n, iso, trabalhadorId, nome, texto }], porDia: {iso: n}, porCelula: {'id|iso': n} }.
 */
export function listarNotas(escala, trabalhadores) {
  const itens = [];
  for (const [iso, texto] of Object.entries(escala.notasDia || {})) {
    if (texto?.trim()) itens.push({ iso, trabalhadorId: null, nome: null, texto: texto.trim(), ordem: -1 });
  }
  trabalhadores.forEach((t, idx) => {
    for (const [iso, texto] of Object.entries(escala.notasCel?.[t.id] || {})) {
      if (texto?.trim()) itens.push({ iso, trabalhadorId: t.id, nome: t.nome, texto: texto.trim(), ordem: idx });
    }
  });
  itens.sort((a, b) => a.iso.localeCompare(b.iso) || a.ordem - b.ordem);
  const porDia = {};
  const porCelula = {};
  const lista = itens.map((it, i) => {
    const n = i + 1;
    if (it.trabalhadorId) porCelula[`${it.trabalhadorId}|${it.iso}`] = n;
    else porDia[it.iso] = n;
    return { n, iso: it.iso, trabalhadorId: it.trabalhadorId, nome: it.nome, texto: it.texto };
  });
  return { lista, porDia, porCelula };
}

/** Texto de uma anotação para o documento: "(1) 05/12 – João Carlos da Silva: texto". */
export function textoNota(nota) {
  const data = formatBr(nota.iso).slice(0, 5);
  return `(${nota.n}) ${data}${nota.nome ? ` – ${nota.nome}` : ' – Todos'}: ${nota.texto}`;
}
