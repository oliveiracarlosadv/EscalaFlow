// Instalação das IAs gratuitas que rodam no computador (Qwen e Llama, via WebLLM).
// "Instalar" = baixar o modelo uma vez para o armazenamento do navegador.
import { useEffect, useState } from 'react';

const CHAVE_MODELO = 'escalaflow:ia-modelo'; // modelo que o assistente carrega sozinho

export default function InstalarIALocal({ aoInstalar }) {
  const [m, setM] = useState(null); // módulo motor.js
  const [suporte, setSuporte] = useState(null); // { ok, motivo }
  const [instalados, setInstalados] = useState({}); // id → true/false
  const [baixando, setBaixando] = useState(null); // { id, pct, texto }
  const [erro, setErro] = useState('');
  const [livre, setLivre] = useState(null); // MB livres
  const [ollama, setOllama] = useState(null);
  const [emUso, setEmUso] = useState(() => localStorage.getItem(CHAVE_MODELO));

  const conferir = async (mod) => {
    const r = {};
    for (const x of mod.MODELOS) r[x.id] = await mod.modeloBaixado(x.id);
    setInstalados(r);
    try {
      const est = await navigator.storage?.estimate?.();
      if (est?.quota) setLivre(Math.round((est.quota - est.usage) / 1e6));
    } catch { /* sem estimativa */ }
  };

  useEffect(() => {
    let vivo = true;
    let parar = null;
    (async () => {
      const mod = await import('../ia/motor.js');
      if (!vivo) return;
      setM(mod);
      parar = mod.ouvirProgresso((p) => vivo && setBaixando((b) => (b ? { ...b, pct: Math.round((p.progress || 0) * 100), texto: p.text } : b)));
      setSuporte(await mod.verificarSuporte());
      await conferir(mod);
      setOllama(await mod.detectarOllama());
    })();
    return () => { vivo = false; parar?.(); };
  }, []);

  const instalar = async (x) => {
    setErro('');
    setBaixando({ id: x.id, pct: 0, texto: 'Preparando…' });
    navigator.storage?.persist?.().catch(() => {});
    try {
      await m.carregar(x.id); // baixa (1ª vez) e deixa pronto
      localStorage.setItem(CHAVE_MODELO, x.id);
      setEmUso(x.id);
      await conferir(m);
      aoInstalar?.(x.familia === 'llama' ? 'llama' : 'local', `${x.nome} instalado. O assistente já vai usá-lo.`);
    } catch (e) {
      setErro(`Não foi possível instalar o ${x.nome}: ${String(e?.message || e)}`);
    } finally {
      setBaixando(null);
    }
  };

  const usar = (x) => {
    localStorage.setItem(CHAVE_MODELO, x.id);
    setEmUso(x.id);
    aoInstalar?.(x.familia === 'llama' ? 'llama' : 'local', `Assistente vai usar o ${x.nome}.`);
  };

  const remover = async (x) => {
    if (!window.confirm(`Remover o ${x.nome} deste computador? Libera ${x.download.replace('cerca de ', '')}. Para usar de novo, será preciso baixar outra vez.`)) return;
    try {
      await m.removerModelo(x.id);
      if (localStorage.getItem(CHAVE_MODELO) === x.id) { localStorage.removeItem(CHAVE_MODELO); setEmUso(null); }
      await conferir(m);
    } catch (e) {
      setErro(`Não foi possível remover: ${String(e?.message || e)}`);
    }
  };

  if (!m || !suporte) return <p className="sub">Verificando este computador…</p>;

  return (
    <div className="ia-local">
      {!suporte.ok && (
        <p className="config-erro">
          Este navegador não consegue rodar IA no computador ({suporte.motivo}). Use o Google Chrome ou o Microsoft Edge atualizados, em um computador (no celular não funciona).
        </p>
      )}
      {livre !== null && <p className="sub">Espaço disponível para o navegador: cerca de {livre >= 1000 ? `${(livre / 1000).toFixed(1).replace('.', ',')} GB` : `${livre} MB`}.</p>}

      <div className="ia-local-lista">
        {m.MODELOS.map((x) => {
          const ok = instalados[x.id];
          const esse = baixando?.id === x.id;
          const semEspaco = livre !== null && !ok && livre < x.mb * 1.1;
          return (
            <div key={x.id} className={`ia-local-item ${ok ? 'instalado' : ''}`}>
              <div>
                <strong>{x.nome}</strong> <span className="config-selo">{x.familia === 'llama' ? 'Meta' : 'Alibaba'}</span>
                {ok && <span className="config-selo verde">instalado</span>}
                {ok && emUso === x.id && <span className="config-selo verde">em uso</span>}
                <p className="sub">{x.rotulo === 'Recomendado' ? 'O melhor em português entre os gratuitos. ' : ''}Download {x.download}; precisa de {x.memoria}.</p>
                {esse && (
                  <>
                    <div className="barra-progresso"><span style={{ width: `${baixando.pct}%` }} /></div>
                    <p className="sub">{baixando.pct}% · pode continuar usando o EscalaFlow; não feche esta aba.</p>
                  </>
                )}
                {semEspaco && <p className="campo-dica">Pouco espaço livre para este modelo.</p>}
              </div>
              <div className="ia-local-botoes">
                {!ok && <button type="button" className="btn btn-primario" disabled={!suporte.ok || !!baixando} onClick={() => instalar(x)}>{esse ? 'Baixando…' : 'Instalar'}</button>}
                {ok && emUso !== x.id && <button type="button" className="btn btn-sec" onClick={() => usar(x)}>Usar este</button>}
                {ok && <button type="button" className="btn btn-sec" disabled={!!baixando} onClick={() => remover(x)}>Remover</button>}
              </div>
            </div>
          );
        })}
      </div>
      {erro && <p className="config-erro">{erro}</p>}
      <p className="sub">Os modelos ficam guardados no navegador deste computador e funcionam sem internet depois de instalados. Nada da escala é enviado. Prefira Wi-Fi para baixar.</p>
      {ollama?.estado === 'ok' && <p className="sub">✓ Ollama encontrado neste computador ({ollama.modelos.slice(0, 3).join(', ')}). O assistente também pode usá-lo.</p>}
    </div>
  );
}
