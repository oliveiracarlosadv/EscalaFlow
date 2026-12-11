import { useEffect, useState } from 'react';
import { Icone, Modal } from './ui.jsx';
import { CHAVE_VERSAO_VISTA, NOVIDADES, novidadesDesde } from '../lib/novidades.js';
import { formatBr } from '../lib/dates.js';
import pacote from '../../package.json';

/**
 * Ao abrir o app depois de uma atualização, mostra o que mudou.
 * Quem abre pela primeira vez (sem dados) não vê a janela.
 */
export default function Novidades({ temDados, aoMudar }) {
  const [lista, setLista] = useState([]);
  useEffect(() => { aoMudar?.(lista.length > 0); }, [lista.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let vista = null;
    try { vista = localStorage.getItem(CHAVE_VERSAO_VISTA); } catch { /* sem armazenamento */ }
    if (!vista) {
      // Usuário que já tinha dados antes desta janela existir: mostra a versão atual.
      if (temDados) setLista(NOVIDADES.filter((n) => n.versao === pacote.version));
      else marcarVista();
      return;
    }
    setLista(novidadesDesde(vista));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const marcarVista = () => {
    try { localStorage.setItem(CHAVE_VERSAO_VISTA, pacote.version); } catch { /* sem armazenamento */ }
  };
  const fechar = () => {
    marcarVista();
    setLista([]);
  };

  return (
    <Modal
      titulo={`EscalaFlow atualizado: versão ${pacote.version}`}
      aberto={lista.length > 0}
      aoFechar={fechar}
      rodape={<button className="btn btn-primario" onClick={fechar}><Icone nome="ok" tamanho={18} /> Entendi</button>}
    >
      <p>O EscalaFlow foi atualizado automaticamente. Seus dados continuam no aparelho. Veja o que mudou:</p>
      {lista.map((n) => (
        <div key={n.versao} className="novidade">
          <h3>Versão {n.versao} <small>{formatBr(n.data)}</small></h3>
          <ul>{n.itens.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ))}
    </Modal>
  );
}

/** Lista completa de novidades (tela Sobre). */
export function HistoricoNovidades() {
  return NOVIDADES.map((n) => (
    <div key={n.versao} className="novidade">
      <h3>Versão {n.versao} <small>{formatBr(n.data)}</small></h3>
      <ul>{n.itens.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  ));
}
