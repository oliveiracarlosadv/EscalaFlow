// Navegação por hash (#/pagina/id/sub), compatível com hospedagem estática e modo offline.
export function ir(caminho) {
  window.location.hash = `#/${caminho}`;
}
