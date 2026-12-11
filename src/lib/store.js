// Armazenamento local (localStorage) e operações sobre os dados.
import { useCallback, useEffect, useState } from 'react';

export const CHAVE_STORAGE = 'escalaflow:v1';
export const VERSAO_DADOS = 1;

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

export function estadoInicial() {
  return {
    versao: VERSAO_DADOS,
    empresaAtivaId: null,
    empresas: [],
    setores: [],
    trabalhadores: [],
    escalas: [],
  };
}

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (!bruto) return estadoInicial();
    return validarEstado(JSON.parse(bruto));
  } catch {
    return estadoInicial();
  }
}

/** Confere a estrutura mínima de um estado (usado também na restauração de backup). */
export function validarEstado(dados) {
  if (!dados || typeof dados !== 'object') throw new Error('Arquivo inválido.');
  const base = estadoInicial();
  for (const k of ['empresas', 'setores', 'trabalhadores', 'escalas']) {
    if (dados[k] !== undefined && !Array.isArray(dados[k])) throw new Error(`Campo "${k}" inválido.`);
  }
  return { ...base, ...dados, versao: VERSAO_DADOS };
}

/** Hook com o estado global persistido no navegador. */
export function useStore() {
  const [estado, setEstado] = useState(carregar);
  const [erroGravacao, setErroGravacao] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
      setErroGravacao(null);
    } catch (e) {
      setErroGravacao('Não foi possível gravar os dados no navegador (espaço insuficiente). Faça um backup e reduza a logomarca.');
    }
  }, [estado]);

  const atualizar = useCallback((fn) => setEstado((s) => ({ ...s, ...fn(s) })), []);

  return { estado, atualizar, substituir: setEstado, erroGravacao };
}

/** Próximo número de identificação da escala: EF-AAAAMM-001. */
export function proximoNumeroEscala(escalas, empresaId, ano, mes) {
  const prefixo = `EF-${ano}${String(mes).padStart(2, '0')}-`;
  const usados = escalas
    .filter((e) => e.empresaId === empresaId && e.numero?.startsWith(prefixo))
    .map((e) => Number(e.numero.slice(prefixo.length)) || 0);
  const seq = (usados.length ? Math.max(...usados) : 0) + 1;
  return `${prefixo}${String(seq).padStart(3, '0')}`;
}

/** Gera o arquivo de backup (JSON) para download. */
export function exportarBackup(estado) {
  return new Blob(
    [JSON.stringify({ aplicacao: 'EscalaFlow', geradoEm: new Date().toISOString(), ...estado }, null, 2)],
    { type: 'application/json' },
  );
}
