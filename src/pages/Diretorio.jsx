// Diretório: pastas onde os PDFs, planilhas e backups são gravados.
import { useEffect, useState } from 'react';
import { exportarBackup } from '../lib/store.js';
import { Icone } from '../components/ui.jsx';
import {
  INTERVALO_BACKUP_DIAS, NIVEIS, NIVEIS_PADRAO, PASTAS, caminhoBackup, caminhoEscala,
  escolherPasta, esquecerPasta, fazerBackup, lerPasta, suportado, ultimoBackup,
} from '../lib/diretorio.js';

const dataHora = (s) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca');

export default function Diretorio({ estado, atualizar, empresa, setAviso }) {
  const [pastas, setPastas] = useState({ documentos: null, backups: null });
  const [ultimo, setUltimo] = useState(ultimoBackup());
  const [erro, setErro] = useState('');
  const niveis = estado.diretorio?.niveis || NIVEIS_PADRAO;

  useEffect(() => {
    (async () => setPastas({ documentos: await lerPasta('documentos'), backups: await lerPasta('backups') }))();
  }, []);

  const escolher = async (chave) => {
    setErro('');
    try {
      const h = await escolherPasta(chave);
      setPastas((p) => ({ ...p, [chave]: h }));
      setAviso(`${PASTAS[chave].rotulo}: ${h.name}`);
    } catch (e) {
      if (e.name !== 'AbortError') setErro(`Não foi possível usar a pasta: ${e.message}`);
    }
  };
  const remover = async (chave) => {
    await esquecerPasta(chave);
    setPastas((p) => ({ ...p, [chave]: null }));
  };
  const alternar = (id) => {
    const novo = niveis.includes(id) ? niveis.filter((n) => n !== id) : [...niveis, id];
    atualizar(() => ({ diretorio: { ...(estado.diretorio || {}), niveis: NIVEIS.map((n) => n.id).filter((n) => novo.includes(n)) } }));
  };
  const backupAgora = async () => {
    setErro('');
    try {
      const r = await fazerBackup(estado, exportarBackup);
      setUltimo(ultimoBackup());
      setAviso(`Backup salvo em ${r.local}.`);
    } catch (e) {
      setErro(`Falha no backup: ${e.message}`);
    }
  };

  const exemplo = caminhoEscala(niveis, {
    cliente: empresa?.nomeFantasia || 'Cliente', rotina: estado.setores.find((s) => s.empresaId === empresa?.id)?.nome || 'Todos os setores',
    ano: new Date().getFullYear(), mes: new Date().getMonth() + 1,
  });
  const proximo = ultimo ? new Date(new Date(ultimo).getTime() + INTERVALO_BACKUP_DIAS * 864e5) : null;

  return (
    <section>
      <h1>Diretório</h1>
      <p className="sub">Escolha as pastas do computador onde o EscalaFlow grava os documentos das escalas e os backups, e como eles são organizados.</p>

      {!suportado ? (
        <div className="nota" role="note">
          <Icone nome="sobre" />
          <p>Este navegador não permite escolher pastas (isso só funciona no <strong>Google Chrome</strong> ou no <strong>Microsoft Edge</strong> do computador). Aqui, os arquivos vão para a pasta de <strong>downloads</strong>, com a organização escolhida abaixo no nome do arquivo.</p>
        </div>
      ) : null}

      <div className="bloco">
        <h2>Pastas</h2>
        <div className="lista-pastas">
          {Object.entries(PASTAS).map(([chave, info]) => (
            <div key={chave} className="pasta-item">
              <Icone nome="pasta" />
              <div className="pasta-texto">
                <strong>{info.rotulo}</strong>
                <span className="sub">{pastas[chave] ? <>📁 {pastas[chave].name}</> : suportado ? 'Não escolhida: os arquivos vão para downloads.' : 'Downloads do navegador'}</span>
                <small className="sub">{info.dica}</small>
              </div>
              {suportado ? (
                <div className="pasta-acoes">
                  <button className="btn btn-sec" onClick={() => escolher(chave)}>{pastas[chave] ? 'Trocar' : 'Escolher pasta'}</button>
                  {pastas[chave] ? <button className="btn-icone" aria-label={`Remover ${info.rotulo}`} onClick={() => remover(chave)}><Icone nome="fechar" /></button> : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <p className="sub" style={{ marginTop: 10 }}>A escolha fica guardada neste aparelho. Por segurança, o navegador pode pedir para confirmar o acesso à pasta na primeira gravação de cada sessão.</p>
      </div>

      <div className="bloco">
        <h2>Organização dos documentos</h2>
        <p>Marque como os PDFs e planilhas serão separados em subpastas:</p>
        <div className="niveis">
          {NIVEIS.map((n) => (
            <label key={n.id} className={`nivel ${niveis.includes(n.id) ? 'ativo' : ''}`}>
              <input type="checkbox" checked={niveis.includes(n.id)} onChange={() => alternar(n.id)} />
              <span><strong>{n.rotulo}</strong><small>{n.dica}</small></span>
            </label>
          ))}
        </div>
        <p className="caminho-exemplo"><span className="sub">Exemplo:</span> <code>{[pastas.documentos?.name || 'Pasta dos documentos', ...exemplo].join(' / ')} / Escala_EF-….pdf</code></p>
      </div>

      <div className="bloco">
        <h2>Backup automático semanal</h2>
        <p>A cada {INTERVALO_BACKUP_DIAS} dias, ao abrir o EscalaFlow, aparece uma janela perguntando se você deseja fazer o backup. Ele é gravado em <code>{[pastas.backups?.name || 'Pasta dos backups', ...caminhoBackup()].join(' / ')}</code>.</p>
        <p className="sub">Último backup neste aparelho: <strong>{dataHora(ultimo)}</strong>{proximo ? <> · próximo lembrete: <strong>{proximo.toLocaleDateString('pt-BR')}</strong></> : null}</p>
        <button className="btn btn-primario" onClick={backupAgora}><Icone nome="backup" /> Fazer backup agora</button>
      </div>

      {erro ? <p className="nota nota-erro">{erro}</p> : null}
    </section>
  );
}
