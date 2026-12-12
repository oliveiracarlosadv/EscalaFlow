// IAs pela internet (Claude, GPT, Gemini), com a chave de API do próprio usuário.
// A chamada sai direto do navegador para o provedor escolhido; o EscalaFlow não tem
// servidor. Usado só quando o usuário escolhe essa opção em Configurações.
import Anthropic from '@anthropic-ai/sdk';

export const PROVEDORES = {
  claude: {
    nome: 'Claude (Anthropic)',
    curto: 'Claude',
    site: 'https://platform.claude.com/settings/keys',
    siteNome: 'platform.claude.com',
    formato: /^sk-ant-/,
    modelos: [
      { id: 'claude-opus-5-5', nome: 'Claude Opus 5.5 (o mais capaz, recomendado)' },
      { id: 'claude-sonnet-5-5', nome: 'Claude Sonnet 5.5 (rápido, custa metade)' },
      { id: 'claude-haiku-5-5', nome: 'Claude Haiku 5.5 (o mais barato)' },
    ],
  },
  openai: {
    nome: 'GPT (OpenAI, o mesmo do ChatGPT e do Copilot)',
    curto: 'GPT',
    site: 'https://platform.openai.com/api-keys',
    siteNome: 'platform.openai.com',
    formato: /^sk-/,
    modelos: null, // lidos da conta
  },
  gemini: {
    nome: 'Gemini (Google)',
    curto: 'Gemini',
    site: 'https://aistudio.google.com/apikey',
    siteNome: 'aistudio.google.com',
    formato: /^AI/,
    modelos: null,
  },
};

const OPENAI = 'https://api.openai.com/v1';
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';

function erroLegivel(prov, status, detalhe = '') {
  if (status === 401 || status === 403) return `A chave de API do ${PROVEDORES[prov].curto} foi recusada. Confira a chave em Configurações.`;
  if (status === 429) return `O ${PROVEDORES[prov].curto} recusou por limite de uso ou falta de crédito na conta. Tente em instantes ou confira o saldo no site do provedor.`;
  if (status === 404) return `O modelo escolhido não está disponível nesta conta do ${PROVEDORES[prov].curto}. Escolha outro em Configurações.`;
  if (status >= 500) return `O ${PROVEDORES[prov].curto} está instável no momento (erro ${status}). Tente de novo.`;
  return `Falha no ${PROVEDORES[prov].curto}${status ? ` (erro ${status})` : ''}${detalhe ? `: ${detalhe}` : ''}.`;
}

async function jsonOuErro(prov, r) {
  if (r.ok) return r.json();
  let detalhe = '';
  try { detalhe = (await r.json())?.error?.message || ''; } catch { /* sem corpo */ }
  throw new Error(erroLegivel(prov, r.status, detalhe));
}

const ordenarDesc = (a, b) => b.localeCompare(a, 'en', { numeric: true });

/** Confere a chave e devolve os modelos disponíveis [{ id, nome }]. */
export async function listarModelos(prov, chave) {
  if (prov === 'claude') {
    const c = new Anthropic({ apiKey: chave, dangerouslyAllowBrowser: true, maxRetries: 0 });
    try {
      await c.models.retrieve('claude-opus-5-5');
    } catch (e) {
      if (e instanceof Anthropic.NotFoundError) return PROVEDORES.claude.modelos.slice(1);
      throw new Error(erroLegivel('claude', e?.status || 0, e?.message));
    }
    return PROVEDORES.claude.modelos;
  }
  if (prov === 'openai') {
    const j = await jsonOuErro('openai', await fetch(`${OPENAI}/models`, { headers: { Authorization: `Bearer ${chave}` } }));
    const ids = (j.data || []).map((m) => m.id)
      .filter((id) => /^(gpt-|o\d)/.test(id) && !/(audio|realtime|tts|transcribe|image|search|instruct|embedding|codex|\d{4}-\d{2}-\d{2})/.test(id));
    return ids.sort(ordenarDesc).map((id) => ({ id, nome: id }));
  }
  if (prov === 'gemini') {
    const j = await jsonOuErro('gemini', await fetch(`${GEMINI}/models?pageSize=200`, { headers: { 'x-goog-api-key': chave } }));
    const ms = (j.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini/.test(m.name) && !/(image|tts|audio|embedding|live|vision)/.test(m.name))
      .map((m) => ({ id: m.name.replace(/^models\//, ''), nome: m.displayName || m.name }));
    return ms.sort((a, b) => ordenarDesc(a.id, b.id));
  }
  throw new Error('Provedor desconhecido.');
}

/** Modelo padrão da lista: o mais novo "pro"/principal, evitando versões de teste. */
export function modeloSugerido(prov, lista) {
  if (!lista?.length) return '';
  if (prov === 'claude') return lista[0].id;
  const estavel = lista.filter((m) => !/(preview|exp|nano|lite)/.test(m.id));
  const base = estavel.length ? estavel : lista;
  const pro = prov === 'gemini' ? base.find((m) => /pro/.test(m.id)) : base.find((m) => /^gpt-\d+(\.\d+)?$/.test(m.id));
  return (pro || base[0]).id;
}

/**
 * Envia a conversa ao provedor e devolve o texto da resposta.
 * mensagens: [{ role: 'user' | 'assistant', content: string }] (começa e termina em 'user').
 */
export async function perguntarNuvem({ provedor, chave, modelo }, sistema, mensagens, sinal) {
  if (!chave) throw new Error(`Falta a chave de API do ${PROVEDORES[provedor]?.curto || 'provedor'}. Informe em Configurações.`);
  if (provedor === 'claude') {
    const c = new Anthropic({ apiKey: chave, dangerouslyAllowBrowser: true });
    try {
      const r = await c.messages.create({
        model: modelo || 'claude-opus-5-5',
        max_tokens: 16000,
        system: sistema,
        messages: mensagens,
        output_config: { effort: 'medium' },
      }, { signal: sinal });
      if (r.stop_reason === 'refusal') throw new Error('O Claude não quis responder a este pedido. Reformule, por favor.');
      return r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    } catch (e) {
      if (e instanceof Anthropic.APIError) throw new Error(erroLegivel('claude', e.status || 0, e.message));
      throw e;
    }
  }
  if (provedor === 'openai') {
    const j = await jsonOuErro('openai', await fetch(`${OPENAI}/chat/completions`, {
      method: 'POST',
      signal: sinal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
      body: JSON.stringify({ model: modelo, messages: [{ role: 'system', content: sistema }, ...mensagens], response_format: { type: 'json_object' } }),
    }));
    return j.choices?.[0]?.message?.content || '';
  }
  if (provedor === 'gemini') {
    const j = await jsonOuErro('gemini', await fetch(`${GEMINI}/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      signal: sinal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistema }] },
        contents: mensagens.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }));
    return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
  }
  throw new Error('Provedor desconhecido.');
}
