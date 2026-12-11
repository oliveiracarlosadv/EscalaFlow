// Pop-up semanal: a cada 7 dias, ao abrir o app, pergunta se o usuário quer fazer backup.
import { useEffect, useState } from 'react';
import { Icone, Modal } from './ui.jsx';
import { exportarBackup } from '../lib/store.js';
import { INTERVALO_BACKUP_DIAS, adiarBackup, backupPendente, fazerBackup, ultimoBackup } from '../lib/diretorio.js';

export default function LembreteBackup({ estado, setAviso, bloqueado }) {
  const [aberto, setAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const temDados = estado.empresas.length > 0 || estado.trabalhadores.length > 0;

  useEffect(() => {
    if (temDados && backupPendente()) setAberto(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const depois = () => { adiarBackup(); setAberto(false); };
  const sim = async () => {
    setSalvando(true);
    setErro('');
    try {
      const r = await fazerBackup(estado, exportarBackup);
      setAberto(false);
      setAviso(`Backup salvo em ${r.local}.`);
    } catch (e) {
      setErro(`Não foi possível salvar: ${e.message}`);
    } finally {
      setSalvando(false);
    }
  };

  const ultimo = ultimoBackup();
  const dias = ultimo ? Math.floor((Date.now() - new Date(ultimo)) / 864e5) : null;

  return (
    <Modal
      titulo="Hora do backup semanal"
      aberto={aberto && !bloqueado}
      aoFechar={depois}
      rodape={<>
        <button className="btn btn-sec" onClick={depois} disabled={salvando}>Lembrar amanhã</button>
        <button className="btn btn-primario" onClick={sim} disabled={salvando}><Icone nome="backup" tamanho={18} /> {salvando ? 'Salvando…' : 'Sim, fazer backup'}</button>
      </>}
    >
      <p><strong>Deseja fazer o backup dos seus dados agora?</strong></p>
      <p>{dias !== null ? `O último backup foi há ${dias} dia(s).` : ''} O EscalaFlow lembra a cada {INTERVALO_BACKUP_DIAS} dias. O backup guarda empresas, trabalhadores, escalas e o Perfil do Gestor, e é gravado na pasta escolhida em <a href="#/diretorio" onClick={depois}>Diretório</a> (ou na pasta de downloads).</p>
      {erro ? <p className="nota nota-erro">{erro}</p> : null}
    </Modal>
  );
}
