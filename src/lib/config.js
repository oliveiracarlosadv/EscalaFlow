// Configurações do aparelho (escolha da IA e chaves). Ficam fora dos dados da escala
// (chave própria no localStorage) e por isso NÃO entram no backup nem saem do aparelho,
// a não ser para o provedor de IA escolhido pelo usuário.
import { useEffect, useState } from 'react';

const CHAVE = 'escalaflow:config';
const PADRAO = {
  ia: 'local', // regras | local | claude | openai | gemini
  chaves: {}, // provedor → chave de API
  modelos: {}, // provedor → modelo escolhido
};

export function lerConfig() {
  try {
    const c = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    return { ...PADRAO, ...c, chaves: { ...(c.chaves || {}) }, modelos: { ...(c.modelos || {}) } };
  } catch {
    return { ...PADRAO };
  }
}

export function salvarConfig(c) {
  localStorage.setItem(CHAVE, JSON.stringify(c));
  window.dispatchEvent(new Event('escalaflow:config'));
}

/** Configuração atual, atualizada quando mudada em outra tela. */
export function useConfig() {
  const [c, setC] = useState(lerConfig);
  useEffect(() => {
    const f = () => setC(lerConfig());
    window.addEventListener('escalaflow:config', f);
    window.addEventListener('storage', f);
    return () => { window.removeEventListener('escalaflow:config', f); window.removeEventListener('storage', f); };
  }, []);
  return c;
}

export const ehNuvem = (ia) => ['claude', 'openai', 'gemini'].includes(ia);
