// Pastas do computador onde o EscalaFlow grava PDFs, planilhas e backups.
// Usa a File System Access API (Chrome e Edge no computador). Onde ela não existe
// (celular, Safari, Firefox), os arquivos vão para a pasta de downloads, com o
// caminho embutido no nome do arquivo.
import { baixar } from '../components/ui.jsx';
import { MESES } from './dates.js';

export const suportado = typeof window !== 'undefined' && 'showDirectoryPicker' in window;

export const PASTAS = {
  documentos: { rotulo: 'Pasta dos documentos', dica: 'PDFs e planilhas das escalas.' },
  backups: { rotulo: 'Pasta dos backups', dica: 'Backups semanais e manuais (.json).' },
};

/** Níveis de subpastas, na ordem em que são criados. */
export const NIVEIS = [
  { id: 'cliente', rotulo: 'Por cliente', exemplo: 'Mercado Bom Preço', dica: 'Empresa da escala.' },
  { id: 'rotina', rotulo: 'Por rotina', exemplo: 'Padaria', dica: 'Setor da escala (ou "Todos os setores").' },
  { id: 'ano', rotulo: 'Por ano', exemplo: '2026', dica: 'Ano da escala.' },
  { id: 'mes', rotulo: 'Por mês', exemplo: '12 - Dezembro', dica: 'Mês da escala.' },
  { id: 'semana', rotulo: 'Por semana', exemplo: 'Semana 50 (07-12 a 13-12)', dica: 'Semana em que o arquivo foi gerado.' },
];
export const NIVEIS_PADRAO = ['cliente', 'rotina', 'ano', 'mes'];

export const INTERVALO_BACKUP_DIAS = 7;
const CHAVE_ULTIMO = 'escalaflow:ultimo-backup';
const CHAVE_ADIADO = 'escalaflow:backup-adiado';

// ---------- IndexedDB (as pastas escolhidas não cabem no localStorage) ----------
function bd() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('escalaflow-pastas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pastas');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function bdOp(modo, fn) {
  const db = await bd();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('pastas', modo);
    const req = fn(tx.objectStore('pastas'));
    tx.oncomplete = () => { db.close(); resolve(req?.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
export const lerPasta = (chave) => bdOp('readonly', (s) => s.get(chave)).catch(() => null);
const gravarPasta = (chave, h) => bdOp('readwrite', (s) => s.put(h, chave));
export const esquecerPasta = (chave) => bdOp('readwrite', (s) => s.delete(chave));

/** Abre o seletor de pasta do sistema e guarda a escolha. */
export async function escolherPasta(chave) {
  const h = await window.showDirectoryPicker({ id: `escalaflow-${chave}`, mode: 'readwrite', startIn: 'documents' });
  await gravarPasta(chave, h);
  return h;
}

/** Devolve a pasta com permissão de escrita (pede ao usuário se preciso), ou null. */
export async function pastaComPermissao(chave, pedir = true) {
  const h = await lerPasta(chave);
  if (!h?.queryPermission) return null;
  const opc = { mode: 'readwrite' };
  if ((await h.queryPermission(opc)) === 'granted') return h;
  if (pedir && (await h.requestPermission(opc)) === 'granted') return h;
  return null;
}

const limparNome = (t) => String(t || '').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Sem nome';

function semanaDoAno(d) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dia = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - dia);
  const inicioAno = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  return Math.ceil(((x - inicioAno) / 864e5 + 1) / 7);
}
function rotuloSemana(d = new Date()) {
  const seg = new Date(d); seg.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const dom = new Date(seg); dom.setDate(seg.getDate() + 6);
  const f = (x) => `${String(x.getDate()).padStart(2, '0')}-${String(x.getMonth() + 1).padStart(2, '0')}`;
  return `Semana ${String(semanaDoAno(d)).padStart(2, '0')} (${f(seg)} a ${f(dom)})`;
}

/** Subpastas de um documento de escala, conforme os níveis escolhidos. */
export function caminhoEscala(niveis, { cliente, rotina, ano, mes }, agora = new Date()) {
  const valores = {
    cliente: limparNome(cliente),
    rotina: limparNome(rotina || 'Todos os setores'),
    ano: String(ano),
    mes: `${String(mes).padStart(2, '0')} - ${MESES[mes - 1]}`,
    semana: rotuloSemana(agora),
  };
  return NIVEIS.filter((n) => niveis.includes(n.id)).map((n) => valores[n.id]);
}

export function caminhoBackup(agora = new Date()) {
  return [String(agora.getFullYear())];
}

/**
 * Grava o arquivo na pasta escolhida (criando as subpastas) ou, sem pasta, baixa.
 * Devolve { gravado: bool, local: texto para mostrar ao usuário }.
 */
export async function salvarArquivo(chave, subpastas, nome, blob) {
  let pasta = null;
  try { pasta = await pastaComPermissao(chave, true); } catch { pasta = null; }
  if (!pasta) {
    const prefixo = subpastas.length ? `${subpastas.join('_')}_` : '';
    baixar(blob, `${prefixo}${nome}`.replace(/\s+/g, '_'));
    return { gravado: false, local: 'pasta de downloads' };
  }
  let atual = pasta;
  for (const p of subpastas) atual = await atual.getDirectoryHandle(p, { create: true });
  const arq = await atual.getFileHandle(nome, { create: true });
  const w = await arq.createWritable();
  await w.write(blob);
  await w.close();
  return { gravado: true, local: [pasta.name, ...subpastas].join(' › ') };
}

// ---------- Lembrete semanal de backup ----------
const lerData = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravarData = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };

export const ultimoBackup = () => lerData(CHAVE_ULTIMO);
export const registrarBackup = (agora = new Date()) => { gravarData(CHAVE_ULTIMO, agora.toISOString()); try { localStorage.removeItem(CHAVE_ADIADO); } catch { /* */ } };
export const adiarBackup = (agora = new Date()) => gravarData(CHAVE_ADIADO, new Date(agora.getTime() + 864e5).toISOString());

/** Verdadeiro quando já passaram 7 dias do último backup (e o lembrete não foi adiado). */
export function backupPendente(agora = new Date()) {
  const adiado = lerData(CHAVE_ADIADO);
  if (adiado && new Date(adiado) > agora) return false;
  const ultimo = lerData(CHAVE_ULTIMO);
  if (!ultimo) {
    // Primeiro uso: começa a contar agora; o primeiro lembrete vem em 7 dias.
    gravarData(CHAVE_ULTIMO, agora.toISOString());
    return false;
  }
  return (agora - new Date(ultimo)) / 864e5 >= INTERVALO_BACKUP_DIAS;
}

/** Gera o backup completo e grava na pasta dos backups (ou baixa). */
export async function fazerBackup(estado, exportarBackup, agora = new Date()) {
  const d = agora.toISOString().slice(0, 10);
  const r = await salvarArquivo('backups', caminhoBackup(agora), `EscalaFlow_backup_${d}.json`, exportarBackup(estado));
  registrarBackup(agora);
  return r;
}
