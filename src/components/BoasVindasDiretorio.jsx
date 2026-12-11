// Primeiro uso: explica por que definir as pastas do Diretório e permite escolhê-las ali mesmo.
import { useEffect, useState } from 'react';
import { Icone, Modal } from './ui.jsx';
import { PASTAS, escolherPasta, lerPasta, suportado } from '../lib/diretorio.js';

export const CHAVE_BOAS_VINDAS = 'escalaflow:boas-vindas-diretorio';

const jaVisto = () => { try { return Boolean(localStorage.getItem(CHAVE_BOAS_VINDAS)); } catch { return true; } };
const marcarVisto = () => { try { localStorage.setItem(CHAVE_BOAS_VINDAS, new Date().toISOString()); } catch { /* sem armazenamento */ } };

export default function BoasVindasDiretorio({ bloqueado, aoMudar }) {
  const [aberto, setAberto] = useState(false);
  const [pastas, setPastas] = useState({});
  const [erro, setErro] = useState('');

  useEffect(() => { aoMudar?.(aberto); }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (bloqueado || aberto || jaVisto()) return;
    let vivo = true;
    // Quem já escolheu as pastas não precisa ver a explicação.
    Promise.all([lerPasta('documentos'), lerPasta('backups')]).then(([d, b]) => {
      if (!vivo) return;
      if (d && b) { marcarVisto(); return; }
      setPastas({ documentos: d, backups: b });
      setAberto(true);
    });
    return () => { vivo = false; };
  }, [bloqueado]); // eslint-disable-line react-hooks/exhaustive-deps

  const escolher = async (chave) => {
    setErro('');
    try {
      const h = await escolherPasta(chave);
      setPastas((p) => ({ ...p, [chave]: h }));
    } catch (e) {
      if (e?.name !== 'AbortError') setErro(`Não foi possível usar a pasta: ${e.message}`);
    }
  };
  const fechar = () => { marcarVisto(); setAberto(false); };
  const irParaDiretorio = () => { fechar(); window.location.hash = '#/diretorio'; };
  const prontas = pastas.documentos && pastas.backups;

  return (
    <Modal
      titulo="Antes de começar: defina as pastas"
      aberto={aberto}
      aoFechar={fechar}
      rodape={(
        <>
          <button className="btn btn-sec" onClick={fechar}>{prontas ? 'Fechar' : 'Agora não'}</button>
          {prontas
            ? <button className="btn btn-primario" onClick={fechar}><Icone nome="ok" tamanho={18} /> Concluir</button>
            : <button className="btn btn-primario" onClick={irParaDiretorio}><Icone nome="pasta" tamanho={18} /> Abrir o Diretório</button>}
        </>
      )}
    >
      <div className="boas-vindas-dir">
        <p><strong>Bem-vindo ao EscalaFlow.</strong> O primeiro passo é dizer em quais pastas do computador o sistema vai guardar os seus arquivos.</p>

        <h3>Por que isso é importante?</h3>
        <ul>
          <li><strong>Seus dados ficam só neste aparelho.</strong> O EscalaFlow não tem servidor: empresas, trabalhadores e escalas ficam guardados no navegador. Se o navegador for limpo, reinstalado ou o computador trocar, tudo se perde.</li>
          <li><strong>O backup semanal protege você.</strong> A cada 7 dias o sistema oferece um backup. Com a pasta definida, ele é gravado direto nela, sem procurar em downloads.</li>
          <li><strong>Documentos organizados sozinhos.</strong> PDFs, planilhas e relatórios são gravados em subpastas por <em>cliente → setor → ano → mês</em>, prontos para enviar ou fiscalizar.</li>
        </ul>
        <p className="dica-dir"><Icone nome="sobre" tamanho={18} /> Dica: escolha uma pasta sincronizada com a nuvem (Google Drive, OneDrive ou Dropbox). Assim os backups ficam também fora do computador.</p>

        {suportado ? (
          <div className="lista-pastas">
            {Object.entries(PASTAS).map(([chave, info]) => (
              <div key={chave} className="pasta-item">
                <Icone nome="pasta" />
                <div className="pasta-texto">
                  <strong>{info.rotulo}</strong>
                  <span className="sub">{pastas[chave] ? <>✓ {pastas[chave].name}</> : 'Ainda não escolhida'}</span>
                  <small className="sub">{info.dica}</small>
                </div>
                <button className={`btn ${pastas[chave] ? 'btn-sec' : 'btn-primario'} btn-peq`} onClick={() => escolher(chave)}>
                  {pastas[chave] ? 'Trocar' : 'Escolher pasta'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="nota" role="note">
            <Icone nome="sobre" />
            <p>Este navegador não permite escolher pastas (só o <strong>Google Chrome</strong> ou o <strong>Microsoft Edge</strong> do computador permitem). Aqui os arquivos vão para <strong>downloads</strong>, com a organização no nome do arquivo. Faça os backups com frequência e guarde-os em local seguro.</p>
          </div>
        )}
        {erro ? <p className="erro" role="alert">{erro}</p> : null}
        <p className="sub">Você pode mudar isso a qualquer momento no menu <strong>Diretório</strong>.</p>
      </div>
    </Modal>
  );
}
