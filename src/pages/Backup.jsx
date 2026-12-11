// Backup e restauração dos dados (arquivo JSON).
import { useRef, useState } from 'react';
import { exportarBackup, validarEstado } from '../lib/store.js';
import { hojeIso } from '../lib/dates.js';
import { Icone, baixar } from '../components/ui.jsx';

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

      <div className="bloco">
        <h2>Gerar backup</h2>
        <p>Baixa um arquivo <code>.json</code> com empresas, setores, trabalhadores e escalas.</p>
        <button className="btn btn-primario" onClick={() => { baixar(exportarBackup(estado), `EscalaFlow_backup_${hojeIso()}.json`); setAviso('Backup gerado.'); }}>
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
