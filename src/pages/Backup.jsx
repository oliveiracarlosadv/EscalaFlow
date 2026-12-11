// Backup e restauração dos dados (arquivo JSON).
import { useRef, useState } from 'react';
import { exportarBackup, validarEstado } from '../lib/store.js';
import { Icone } from '../components/ui.jsx';
import { fazerBackup } from '../lib/diretorio.js';

export default function Backup({ estado, substituir, setAviso }) {
  const entrada = useRef(null);
  const [erro, setErro] = useState('');

  const restaurar = async (arquivo) => {
    setErro('');
    try {
      const dados = validarEstado(JSON.parse(await arquivo.text()));
      const resumo = `${dados.empresas.length} empresa(s), ${dados.trabalhadores.length} trabalhador(es) e ${dados.escalas.length} escala(s)`;
      if (!window.confirm(`Restaurar o backup com ${resumo}? Os dados atuais deste aparelho serão substituídos.`)) return;
      if (!dados.empresaAtivaId && dados.empresas[0]) dados.empresaAtivaId = dados.empresas[0].id;
      substituir(dados);
      setAviso('Backup restaurado.');
    } catch (e) {
      setErro(`Não foi possível restaurar: ${e.message}`);
    } finally {
      if (entrada.current) entrada.current.value = '';
    }
  };

  return (
    <section>
      <h1>Backup e restauração</h1>
      <p className="sub">Os dados do EscalaFlow ficam salvos somente neste navegador/aparelho. Gere backups com frequência e guarde-os em local seguro.</p>

      <div className="bloco aviso-aparelhos">
        <h2><Icone nome="aparelhos" /> Computador e celular com os mesmos dados</h2>
        <p>O EscalaFlow guarda os dados <strong>em cada aparelho</strong>. Para que o celular fique idêntico ao computador (ou o contrário):</p>
        <ol>
          <li>No aparelho onde estão as alterações mais recentes, toque em <strong>Baixar backup</strong>.</li>
          <li>Envie o arquivo para o outro aparelho (e-mail, WhatsApp, Google Drive, cabo…).</li>
          <li>No outro aparelho, abra o EscalaFlow › <strong>Backup</strong> › <strong>Restaurar backup</strong> e escolha o arquivo.</li>
        </ol>
        <p className="sub">Vale nos dois sentidos: do PC para o celular e do celular para o PC. A restauração substitui os dados do aparelho; faça sempre a partir do mais atualizado.</p>
      </div>

      <div className="bloco">
        <h2>Gerar backup</h2>
        <p>Grava na pasta dos backups escolhida em <a href="#/diretorio">Diretório</a> (ou baixa) um arquivo <code>.json</code> com o Perfil do Gestor, empresas, setores, trabalhadores e escalas.</p>
        <button className="btn btn-primario" onClick={async () => { const r = await fazerBackup(estado, exportarBackup); setAviso(`Backup salvo em ${r.local}.`); }}>
          <Icone nome="backup" /> Baixar backup
        </button>
      </div>

      <div className="bloco">
        <h2>Restaurar backup</h2>
        <p>Selecione um arquivo de backup gerado pelo EscalaFlow. Os dados atuais serão substituídos.</p>
        <input ref={entrada} type="file" accept="application/json,.json" onChange={(e) => e.target.files?.[0] && restaurar(e.target.files[0])} />
        {erro ? <p className="nota nota-erro">{erro}</p> : null}
      </div>
    </section>
  );
}
