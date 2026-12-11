// Atualização automática: sempre que o app é aberto (ou volta a ficar visível,
// como ao reabrir o app instalado no celular), confere se há versão publicada
// mais nova e, se houver, recarrega. A janela de novidades mostra o que mudou.
/* global __BUILD__ */
const ATUAL = typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'dev';
const CHAVE = 'escalaflow:recarregado-para';

export async function buscarVersaoPublicada() {
  const r = await fetch(`./versao.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

let verificando = false;
export async function verificarAtualizacao() {
  if (ATUAL === 'dev' || verificando || !navigator.onLine) return false;
  verificando = true;
  try {
    const { build } = await buscarVersaoPublicada();
    if (!build || build === ATUAL) return false;
    // Evita recarregar em laço se, por algum motivo, a versão nova não chegar.
    if (sessionStorage.getItem(CHAVE) === build) return false;
    // Não interrompe quem está no meio de um formulário: tenta de novo na próxima abertura.
    if (document.querySelector('.modal')) return false;
    sessionStorage.setItem(CHAVE, build);
    const reg = await navigator.serviceWorker?.getRegistration?.();
    await reg?.update?.().catch(() => {});
    window.location.reload();
    return true;
  } catch {
    return false; // sem internet: segue com a versão guardada no aparelho
  } finally {
    verificando = false;
  }
}

/** Liga a verificação na abertura e toda vez que o app volta a ficar visível. */
export function iniciarAtualizacaoAutomatica() {
  verificarAtualizacao();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') verificarAtualizacao();
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) verificarAtualizacao(); });
  window.addEventListener('online', () => verificarAtualizacao());
}
