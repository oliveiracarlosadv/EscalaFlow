// Motor de IA do EscalaFlow: usa o Llama já instalado no computador (Ollama), quando
// existir, ou roda o Llama no próprio navegador (WebLLM + WebGPU). Em ambos os casos
// nada sai do computador; no navegador, o modelo é baixado uma vez e fica guardado.
import { CreateWebWorkerMLCEngine, hasModelInCache } from '@mlc-ai/web-llm';

export const MODELOS = [
  { id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', nome: 'Llama 3.2 3B', rotulo: 'Recomendado', mb: 1800, download: 'cerca de 1,8 GB', memoria: '2,3 GB de memória de vídeo' },
  { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', nome: 'Llama 3.2 1B', rotulo: 'Leve', mb: 700, download: 'cerca de 0,7 GB', memoria: '0,9 GB de memória de vídeo' },
];

// Ollama: programa que roda modelos de IA no computador (http://localhost:11434).
export const OLLAMA = 'http://localhost:11434';
const tempo = (ms) => {
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
};

/**
 * Procura o Llama já instalado no computador pelo Ollama.
 * estado: 'ok' (modelos disponíveis) | 'bloqueado' (Ollama rodando, mas não autoriza este site)
 *         | 'sem-modelo' (Ollama sem modelo de conversa) | 'ausente'.
 */
export async function detectarOllama() {
  try {
    const r = await fetch(`${OLLAMA}/api/tags`, { signal: tempo(1500) });
    if (!r.ok) throw new Error(String(r.status));
    const { models = [] } = await r.json();
    const nomes = models.map((m) => m.name).filter((n) => !/embed/i.test(n));
    // Llama primeiro; outros modelos instalados ficam como alternativa.
    nomes.sort((a, b) => Number(/llama/i.test(b)) - Number(/llama/i.test(a)));
    return { estado: nomes.length ? 'ok' : 'sem-modelo', modelos: nomes };
  } catch {
    try {
      // Resposta "opaca" = o Ollama está rodando, mas bloqueia este endereço (CORS).
      await fetch(`${OLLAMA}/api/tags`, { mode: 'no-cors', signal: tempo(1500) });
      return { estado: 'bloqueado', modelos: [] };
    } catch {
      return { estado: 'ausente', modelos: [] };
    }
  }
}

let motor = null; // Promise<engine>
let modeloAtual = null;
const ouvintes = new Set();
let ultimoProgresso = null;

export async function verificarSuporte() {
  if (!('gpu' in navigator)) return { ok: false, motivo: 'Este navegador não tem WebGPU.' };
  try {
    const adaptador = await navigator.gpu.requestAdapter();
    if (!adaptador) return { ok: false, motivo: 'Não foi encontrada uma placa de vídeo compatível com WebGPU.' };
    return { ok: true };
  } catch {
    return { ok: false, motivo: 'O WebGPU está desativado neste navegador.' };
  }
}

export const modeloBaixado = (id) => hasModelInCache(id).catch(() => false);
export const modeloCarregado = () => modeloAtual;
export const progressoAtual = () => ultimoProgresso;

export function ouvirProgresso(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

/** Carrega (baixando na 1ª vez) o modelo escolhido. Chamadas repetidas reaproveitam o mesmo carregamento. */
export function carregar(id) {
  if (motor && modeloAtual === id) return motor;
  if (id.startsWith('ollama:')) {
    // Llama do computador: nada a baixar nem carregar no navegador.
    const anteriorWeb = motor;
    modeloAtual = id;
    motor = Promise.resolve({ tipo: 'ollama', nome: id.slice(7), anteriorWeb });
    return motor;
  }
  const avisar = (p) => {
    ultimoProgresso = p;
    ouvintes.forEach((fn) => fn(p));
  };
  const anterior = motor;
  modeloAtual = id;
  motor = (async () => {
    if (anterior) {
      let m = await anterior.catch(() => null);
      if (m?.tipo === 'ollama') m = await m.anteriorWeb?.catch(() => null);
      if (m?.reload) {
        m.setInitProgressCallback(avisar);
        await m.reload(id);
        return m;
      }
    }
    const worker = new Worker(new URL('./llm.worker.js', import.meta.url), { type: 'module' });
    return CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: avisar });
  })();
  motor.catch(() => {
    motor = null;
    modeloAtual = null;
  });
  return motor;
}

/**
 * Envia as mensagens e devolve o texto completo.
 * aoReceber(textoParcial) é chamado durante a geração.
 */
// Esquema da resposta: obriga o modelo a devolver JSON neste formato
// (a biblioteca exige o esquema como texto).
const ESQUEMA = JSON.stringify({
  type: 'object',
  properties: {
    explicacao: { type: 'string' },
    alteracoes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          t: { type: 'string' },
          dia: { type: 'integer' },
          codigo: { type: 'string', enum: ['T', 'F', 'C', 'H', 'V', 'A'] },
        },
        required: ['t', 'dia', 'codigo'],
      },
    },
  },
  required: ['explicacao', 'alteracoes'],
});

/**
 * Envia as mensagens e devolve o texto completo.
 * aoReceber(textoParcial) é chamado durante a geração.
 */
let abortarOllama = null;

async function perguntarOllama(nome, mensagens, aoReceber) {
  const ctrl = new AbortController();
  abortarOllama = () => ctrl.abort();
  const r = await fetch(`${OLLAMA}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: ctrl.signal,
    body: JSON.stringify({ model: nome, messages: mensagens, stream: true, format: JSON.parse(ESQUEMA), options: { temperature: 0.2, num_ctx: 8192 } }),
  });
  if (!r.ok) throw new Error(`O Ollama respondeu com erro ${r.status}.`);
  const leitor = r.body.getReader();
  const dec = new TextDecoder();
  let resto = '';
  let texto = '';
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      resto += dec.decode(value, { stream: true });
      const linhas = resto.split('\n');
      resto = linhas.pop();
      for (const l of linhas) {
        if (!l.trim()) continue;
        const j = JSON.parse(l);
        if (j.error) throw new Error(j.error);
        texto += j.message?.content || '';
        aoReceber?.(texto);
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError') throw e;
  } finally {
    abortarOllama = null;
  }
  return texto;
}

export async function perguntar(mensagens, aoReceber) {
  if (!motor) throw new Error('O modelo de IA ainda não foi carregado.');
  const m = await motor;
  if (m.tipo === 'ollama') return perguntarOllama(m.nome, mensagens, aoReceber);
  const gerar = async (estruturado) => {
    const fluxo = await m.chat.completions.create({
      messages: mensagens,
      temperature: 0.2,
      max_tokens: 1200,
      stream: true,
      ...(estruturado ? { response_format: { type: 'json_object', schema: ESQUEMA } } : {}),
    });
    let texto = '';
    for await (const parte of fluxo) {
      texto += parte.choices[0]?.delta?.content || '';
      aoReceber?.(texto);
    }
    return texto;
  };
  try {
    return await gerar(true);
  } catch (e) {
    // Se a saída estruturada falhar, tenta em texto livre (o app extrai o JSON da resposta).
    if (/grammar|response_format|json/i.test(String(e?.message || e))) return gerar(false);
    throw e;
  }
}

export async function interromper() {
  if (abortarOllama) return abortarOllama();
  if (motor) (await motor.catch(() => null))?.interruptGenerate?.();
}
