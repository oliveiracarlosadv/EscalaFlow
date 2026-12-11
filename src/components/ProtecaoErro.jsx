// Proteção contra tela branca: se uma parte do app falhar, mostra uma mensagem
// com "Recarregar" em vez de apagar a tela inteira. Se a falha for porque o app
// foi atualizado enquanto estava aberto (arquivo da versão antiga não existe mais),
// recarrega sozinho uma vez, já na versão nova.
import { Component, lazy } from 'react';

const CHAVE = 'escalaflow:recarga-por-erro';

export function ehErroDeVersao(erro) {
  const m = String(erro?.message || erro || '');
  return /dynamically imported module|Importing a module script failed|error loading dynamically|Failed to fetch|ChunkLoadError|preload/i.test(m);
}

/** Recarrega a página uma vez por minuto, no máximo (evita laço). */
export function recarregarUmaVez() {
  try {
    const ultima = Number(sessionStorage.getItem(CHAVE) || 0);
    if (Date.now() - ultima < 60000) return false;
    sessionStorage.setItem(CHAVE, String(Date.now()));
  } catch { /* sem sessionStorage: recarrega mesmo assim */ }
  window.location.reload();
  return true;
}

/** lazy() que, se o arquivo não carregar (versão antiga), recarrega o app. */
export function lazyComRecarga(importar) {
  return lazy(() => importar().catch((e) => {
    if (ehErroDeVersao(e) && recarregarUmaVez()) return new Promise(() => {}); // aguarda a recarga
    throw e;
  }));
}

export default class ProtecaoErro extends Component {
  constructor(props) {
    super(props);
    this.state = { erro: null };
  }

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro) {
    if (ehErroDeVersao(erro)) recarregarUmaVez();
    console.error('[EscalaFlow]', erro); // eslint-disable-line no-console
  }

  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    const { compacto, aoFechar } = this.props;
    return (
      <div className={compacto ? 'nota nota-erro' : 'erro-tela'} role="alert">
        <div>
          <strong>{ehErroDeVersao(erro) ? 'O EscalaFlow foi atualizado.' : 'Algo deu errado nesta parte do app.'}</strong>
          <p>{ehErroDeVersao(erro) ? 'Recarregue para usar a versão nova. Seus dados continuam salvos.' : 'Seus dados continuam salvos neste aparelho. Recarregue para continuar.'}</p>
          <div className="acoes-form" style={{ justifyContent: 'flex-start', gap: 8 }}>
            <button className="btn btn-primario" onClick={() => window.location.reload()}>Recarregar</button>
            {aoFechar ? <button className="btn btn-sec" onClick={() => { this.setState({ erro: null }); aoFechar(); }}>Fechar</button> : null}
            {!compacto ? <a className="btn btn-sec" href="#/inicio" onClick={() => this.setState({ erro: null })}>Ir para o início</a> : null}
          </div>
          {!ehErroDeVersao(erro) ? <small className="sub">Detalhe: {String(erro.message || erro)}</small> : null}
        </div>
      </div>
    );
  }
}
