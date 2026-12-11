// Motor de IA do EscalaFlow: Llama rodando no próprio navegador (WebLLM + WebGPU).
// Nada é enviado a servidores; só o modelo é baixado uma vez e fica guardado.
import { CreateWebWorkerMLCEngine, hasModelInCache } from '@mlc-ai/web-llm';

export const MODELOS = [
  { id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', nome: 'Llama 3.2 3B', rotulo: 'Recomendado', mb: 1800, download: 'cerca de 1,8 GB', memoria: '2,3 GB de memória de vídeo' },
  { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', nome: 'Llama 3.2 1B', rotulo: 'Leve', mb: 700, download: 'cerca de 0,7 GB', memoria: '0,9 GB de memória de vídeo' },
];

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
  const avisar = (p) => {
    ultimoProgresso = p;
    ouvintes.forEach((fn) => fn(p));
  };
  const anterior = motor;
  modeloAtual = id;
  motor = (async () => {
    if (anterior) {
      const m = await anterior.catch(() => null);
      if (m) {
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
export async function perguntar(mensagens, aoReceber) {
  if (!motor) throw new Error('O modelo de IA ainda não foi carregado.');
  const m = await motor;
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
  if (motor) (await motor.catch(() => null))?.interruptGenerate();
}
