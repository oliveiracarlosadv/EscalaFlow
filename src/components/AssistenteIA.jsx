import { useEffect, useRef, useState } from 'react';
import { Icone, Modal } from './ui.jsx';
import { DIAS_SEMANA } from '../lib/dates.js';
import { validarEscala } from '../lib/validacao.js';
import { SUGESTOES, aplicarMudancas, dataCurta, descreverCelula, interpretarResposta, montarMensagens } from '../lib/assistente.js';

// O motor (WebLLM, alguns MB) só é baixado quando o assistente é aberto.
const motorIA = () => import('../ia/motor.js');

// Traduz as mensagens de progresso da biblioteca (em inglês).
function textoProgresso(t = '') {
  const mb = t.match(/(\d+)\s*MB (?:fetched|loaded)/i);
  if (/cache\[/i.test(t) && /loading model from cache/i.test(t)) return 'Carregando o modelo guardado no aparelho…';
  if (mb && /fetch/i.test(t)) return `Baixando o modelo: ${mb[1]} MB recebidos…`;
  if (mb) return `Carregando o modelo: ${mb[1]} MB…`;
  if (/shader|compil|gpu/i.test(t)) return 'Preparando a placa de vídeo…';
  if (/finish|ready/i.test(t)) return 'Pronto!';
  return 'Preparando…';
}

/**
 * Assistente de IA (Llama no navegador) para organizar a escala.
 * A IA apenas sugere: o usuário revisa e decide se aplica.
 */
export default function AssistenteIA({ aberto, aoFechar, escala, trabalhadores, tipos, aoAplicar }) {
  const [fase, setFase] = useState('verificando'); // verificando | sem-suporte | escolher | carregando | pronto | pensando | proposta | erro
  const [motivo, setMotivo] = useState('');
  const [modelos, setModelos] = useState([]);
  const [modelo, setModelo] = useState('');
  const [progresso, setProgresso] = useState(null);
  const [pedido, setPedido] = useState('');
  const [parcial, setParcial] = useState('');
  const [proposta, setProposta] = useState(null);
  const [ollama, setOllama] = useState(null); // resultado de detectarOllama()
  const [espaco, setEspaco] = useState(null); // MB livres no armazenamento do navegador
  const [voltarPara, setVoltarPara] = useState('escolher'); // destino de "Tentar de novo"
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);

  // Ao abrir: confere suporte e se algum modelo já está baixado ou carregado.
  useEffect(() => {
    if (!aberto) return undefined;
    let vivo = true;
    (async () => {
      const m = await motorIA();
      if (m.modeloCarregado()) {
        setModelo(m.modeloCarregado());
        setModelos(m.MODELOS.map((x) => ({ ...x, baixado: true })));
        setProgresso(m.progressoAtual());
        try {
          setFase('carregando');
          await m.carregar(m.modeloCarregado());
          if (vivo) setFase((f) => (f === 'carregando' ? 'pronto' : f));
        } catch (e) {
          if (vivo) { setMotivo(String(e?.message || e)); setFase('erro'); }
        }
        return;
      }
      const [suporte, det] = await Promise.all([m.verificarSuporte(), m.detectarOllama()]);
      if (!vivo) return;
      setOllama(det);
      // Llama (ou outro modelo) já instalado no computador pelo Ollama: sem download.
      const locais = det.modelos.map((n) => ({
        id: `ollama:${n}`, nome: n, rotulo: /llama/i.test(n) ? 'Já instalado' : 'Outro modelo instalado',
        local: true, baixado: true, mb: 0, llama: /llama/i.test(n),
      }));
      if (!suporte.ok && !locais.length) { setMotivo(suporte.motivo); setFase('sem-suporte'); return; }
      const web = suporte.ok ? await Promise.all(m.MODELOS.map(async (x) => ({ ...x, baixado: await m.modeloBaixado(x.id) }))) : [];
      const lista = [...locais, ...web];
      let livre = null;
      try {
        const est = await navigator.storage?.estimate?.();
        if (est?.quota) livre = Math.round((est.quota - est.usage) / 1e6);
      } catch { /* sem estimativa */ }
      if (!vivo) return;
      setEspaco(livre);
      setModelos(lista);
      // Preferência: Llama já instalado → Llama já baixado no navegador → outro modelo
      // instalado → modelo do navegador que caiba no espaço livre.
      const cabe = (x) => livre === null || livre > x.mb * 1.1;
      const preferido = locais.find((x) => x.llama) || web.find((x) => x.baixado) || locais[0] || web.find(cabe) || web[web.length - 1];
      setModelo(preferido.id);
      setFase('escolher');
    })();
    return () => { vivo = false; };
  }, [aberto]);

  useEffect(() => {
    let parar = null;
    let ativo = true;
    motorIA().then((m) => {
      if (ativo) parar = m.ouvirProgresso((p) => setProgresso(p));
    });
    return () => {
      ativo = false;
      parar?.();
    };
  }, []);

  const ativar = async () => {
    const m = await motorIA();
    // Pede ao navegador para não apagar o modelo quando faltar espaço.
    navigator.storage?.persist?.().catch(() => {});
    setFase('carregando');
    setProgresso({ progress: 0, text: 'Preparando…' });
    try {
      await m.carregar(modelo);
      if (montado.current) setFase('pronto');
    } catch (e) {
      if (montado.current) {
        setMotivo(String(e?.message || e));
        setVoltarPara('escolher');
        setFase('erro');
      }
    }
  };

  const pedirSugestao = async () => {
    if (!pedido.trim()) return;
    const m = await motorIA();
    setFase('pensando');
    setParcial('');
    try {
      const texto = await m.perguntar(montarMensagens(escala, trabalhadores, pedido), (t) => montado.current && setParcial(t));
      const r = interpretarResposta(texto, escala, trabalhadores);
      const antes = validarEscala(escala, trabalhadores).length;
      const depois = validarEscala({ ...escala, celulas: aplicarMudancas(escala.celulas, r.mudancas) }, trabalhadores).length;
      if (montado.current) {
        setProposta({ ...r, antes, depois });
        setFase('proposta');
      }
    } catch (e) {
      if (montado.current) {
        setMotivo(String(e?.message || e));
        setVoltarPara('pronto');
        setFase('erro');
      }
    }
  };

  const cancelar = async () => {
    (await motorIA()).interromper();
  };

  const aplicar = () => {
    aoAplicar(proposta.mudancas, proposta.explicacao);
    setProposta(null);
    setPedido('');
    setFase('pronto');
    aoFechar();
  };


  const pct = Math.round((progresso?.progress || 0) * 100);
  const escolhido = modelos.find((x) => x.id === modelo);

  let rodape = null;
  if (fase === 'escolher') {
    rodape = <><button className="btn btn-sec" onClick={aoFechar}>Agora não</button><button className="btn btn-primario" onClick={ativar} disabled={!modelo}><Icone nome="ia" tamanho={18} /> {escolhido?.baixado ? 'Ativar IA' : 'Baixar e ativar IA'}</button></>;
  } else if (fase === 'pronto') {
    rodape = <><button className="btn btn-sec" onClick={aoFechar}>Fechar</button><button className="btn btn-primario" onClick={pedirSugestao} disabled={!pedido.trim()}><Icone nome="ia" tamanho={18} /> Pedir sugestão</button></>;
  } else if (fase === 'pensando') {
    rodape = <button className="btn btn-sec" onClick={cancelar}>Interromper</button>;
  } else if (fase === 'proposta') {
    rodape = (
      <>
        <button className="btn btn-sec" onClick={() => { setProposta(null); setFase('pronto'); }}>Descartar</button>
        <button className="btn btn-primario" onClick={aplicar} disabled={!proposta?.mudancas.length}><Icone nome="ok" tamanho={18} /> Aplicar {proposta?.mudancas.length || ''} alteraç{proposta?.mudancas.length === 1 ? 'ão' : 'ões'}</button>
      </>
    );
  } else if (fase === 'erro') {
    rodape = <><button className="btn btn-sec" onClick={aoFechar}>Fechar</button>{modelos.length ? <button className="btn btn-primario" onClick={() => setFase(voltarPara)}>Tentar de novo</button> : null}</>;
  } else if (fase === 'sem-suporte') {
    rodape = <button className="btn btn-sec" onClick={aoFechar}>Fechar</button>;
  }

  return (
    <Modal titulo="Assistente de IA (Llama)" aberto={aberto} aoFechar={aoFechar} rodape={rodape}>
      <div className="assistente">
        {fase === 'verificando' && <p className="sub">Verificando o navegador…</p>}

        {fase === 'sem-suporte' && (
          <div className="ia-aviso">
            <p><strong>A IA não pode rodar neste navegador.</strong> {motivo}</p>
            <p>Ela usa a placa de vídeo do aparelho (WebGPU). Use o <strong>Google Chrome</strong> ou o <strong>Microsoft Edge</strong> atualizados no computador, ou instale o Llama no computador pelo <a href="https://ollama.com" target="_blank" rel="noreferrer">Ollama</a>. O restante do EscalaFlow funciona normalmente.</p>
          </div>
        )}
        {fase === 'sem-suporte' && <AjudaOllama det={ollama} />}

        {fase === 'escolher' && (
          <>
            <p>O assistente usa o <strong>Llama</strong>, uma IA gratuita da Meta, que roda <strong>no seu computador</strong>. Os dados da escala <strong>não são enviados</strong> a nenhum servidor.</p>
            {modelos.some((x) => x.local && x.llama)
              ? <p className="ia-ok">✓ Encontramos o Llama já instalado neste computador (Ollama). Não é preciso baixar nada.</p>
              : <p className="sub">Se o Llama já estiver instalado no computador pelo Ollama, o EscalaFlow usa ele, sem baixar outro. Senão, o modelo é baixado uma vez e fica guardado no navegador (prefira Wi-Fi).</p>}
            <div className="ia-modelos" role="radiogroup" aria-label="Modelo de IA">
              {modelos.map((x) => (
                <label key={x.id} className={`ia-modelo ${modelo === x.id ? 'ativo' : ''}`}>
                  <input type="radio" name="modelo" checked={modelo === x.id} onChange={() => setModelo(x.id)} />
                  <span>
                    <strong>{x.nome}</strong> <span className="selo">{x.rotulo}</span>
                    <small>{x.local ? 'Instalado no computador (Ollama) · sem download' : `${x.baixado ? 'Já baixado neste navegador' : `Download de ${x.download}`} · requer ${x.memoria}`}</small>
                  </span>
                </label>
              ))}
            </div>
            <AjudaOllama det={ollama} />
            {espaco !== null && escolhido && !escolhido.baixado && espaco < escolhido.mb * 1.1 && (
              <p className="ia-aviso" style={{ marginTop: 10 }}>
                O navegador tem cerca de <strong>{(espaco / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB</strong> livres para guardar arquivos deste site, e este modelo precisa de {escolhido.download}. Ele funcionará, mas poderá ser baixado de novo a cada uso. {escolhido.id === modelos[modelos.length - 1]?.id ? 'Libere espaço no computador para guardá-lo.' : <>Prefira o modelo <strong>Leve</strong> ou libere espaço no computador.</>}
              </p>
            )}
          </>
        )}

        {fase === 'carregando' && (
          <div className="ia-progresso">
            <p><strong>Preparando o Llama…</strong> {pct}%</p>
            <div className="barra-progresso" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${pct}%` }} /></div>
            <p className="sub">{textoProgresso(progresso?.text)}</p>
            <p className="sub">Pode fechar esta janela e continuar usando o app; o download segue em segundo plano.</p>
          </div>
        )}

        {(fase === 'pronto' || fase === 'pensando') && (
          <>
            <label className="campo">
              <span className="campo-rotulo">O que você quer ajustar na escala?</span>
              <textarea rows={3} maxLength={500} value={pedido} disabled={fase === 'pensando'}
                placeholder="Ex.: Dê folga à Ana no dia 24 e coloque a Beatriz para trabalhar no lugar dela."
                onChange={(e) => setPedido(e.target.value)} />
            </label>
            <div className="ia-sugestoes">
              {SUGESTOES.map((s) => (
                <button key={s} className="chip" disabled={fase === 'pensando'} onClick={() => setPedido(s)}>{s}</button>
              ))}
            </div>
            {fase === 'pensando' && (
              <p className="ia-pensando"><span className="ponto-pulsante" /> O Llama está analisando a escala… {parcial ? `(${parcial.length} caracteres)` : ''}</p>
            )}
            <p className="sub">A IA pode errar. Você revisa cada alteração antes de aplicar, e o EscalaFlow confere as regras trabalhistas.</p>
          </>
        )}

        {fase === 'proposta' && proposta && (
          <>
            {proposta.explicacao && <p className="ia-explicacao">{proposta.explicacao}</p>}
            {proposta.mudancas.length ? (
              <>
                <p className={`ia-impacto ${proposta.depois > proposta.antes ? 'pior' : proposta.depois < proposta.antes ? 'melhor' : ''}`}>
                  Alertas trabalhistas: <strong>{proposta.antes}</strong> agora → <strong>{proposta.depois}</strong> depois das alterações
                </p>
                <ul className="ia-mudancas">
                  {proposta.mudancas.map((mu) => (
                    <li key={`${mu.trabalhadorId}|${mu.iso}`}>
                      <span className="ia-dia">{dataCurta(mu.iso)} {DIAS_SEMANA[mu.semana]}</span>
                      <span className="ia-nome">{mu.nome}</span>
                      <span className="ia-de-para">
                        <span className="ia-cel" style={{ background: tipos[mu.de?.tipo]?.cor, color: tipos[mu.de?.tipo]?.texto }}>{descreverCelula(mu.de, tipos)}</span>
                        →
                        <span className="ia-cel" style={{ background: tipos[mu.para.tipo]?.cor, color: tipos[mu.para.tipo]?.texto }}>{descreverCelula(mu.para, tipos)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="ia-aviso">{proposta.ok ? 'A IA não propôs nenhuma alteração. Tente descrever o pedido com mais detalhes (nomes e dias).' : 'Não foi possível entender a resposta da IA. Tente de novo ou reformule o pedido.'}</p>
            )}
            {proposta.ignoradas.length > 0 && (
              <details className="sub"><summary>{proposta.ignoradas.length} sugestão(ões) inválida(s) descartada(s)</summary><ul>{proposta.ignoradas.map((t, i) => <li key={i}>{t}</li>)}</ul></details>
            )}
          </>
        )}

        {fase === 'erro' && (
          <div className="ia-aviso">
            <p><strong>Não foi possível usar a IA.</strong></p>
            <p className="sub">{motivo}</p>
            <p>Se o erro mencionar memória, escolha o modelo <strong>Leve</strong> ou feche outras abas e tente de novo.</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

/** Orientação quando o Ollama existe mas não está pronto para o EscalaFlow. */
function AjudaOllama({ det }) {
  if (!det || det.estado === 'ok' || det.estado === 'ausente') return null;
  const origem = window.location.origin;
  if (det.estado === 'sem-modelo') {
    return (
      <div className="ia-aviso" style={{ marginTop: 10 }}>
        <p><strong>O Ollama está instalado, mas sem o Llama.</strong> Para usá-lo sem baixar pelo navegador, rode no Terminal:</p>
        <code className="ia-cmd">ollama pull llama3.2</code>
      </div>
    );
  }
  return (
    <details className="ia-aviso" style={{ marginTop: 10 }}>
      <summary><strong>O Ollama está rodando neste computador, mas não autorizou o EscalaFlow.</strong> Clique para ver como liberar.</summary>
      <p>Por segurança, o Ollama só atende endereços autorizados. Autorize uma vez e depois feche e abra o Ollama:</p>
      <p className="sub">Mac (Terminal):</p>
      <code className="ia-cmd">launchctl setenv OLLAMA_ORIGINS "{origem}"</code>
      <p className="sub">Windows (Prompt de Comando):</p>
      <code className="ia-cmd">setx OLLAMA_ORIGINS "{origem}"</code>
      <p className="sub">Depois, feche e abra esta janela do assistente.</p>
    </details>
  );
}
