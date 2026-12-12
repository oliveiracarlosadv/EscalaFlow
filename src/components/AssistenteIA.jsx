import { useEffect, useRef, useState } from 'react';
import { Icone } from './ui.jsx';
import { DIAS_SEMANA, MESES } from '../lib/dates.js';
import { AJUDA, ESQUEMA_ACOES, SUGESTOES, acoesDaIA, dataCurta, descreverCelula, dividirPedidos, executarAcoes, interpretar, mensagensIA, mensagensNuvem } from '../lib/conversa.js';
import { ehNuvem, useConfig } from '../lib/config.js';
import { validarEscala } from '../lib/validacao.js';

// O motor da IA avançada (WebLLM) só é baixado quando for usado.
const motorIA = () => import('../ia/motor.js');
const motorNuvem = () => import('../ia/nuvem.js');
const CHAVE_MODELO = 'escalaflow:ia-modelo';
const uidMsg = () => Math.random().toString(36).slice(2, 10);

function textoProgresso(t = '') {
  const mb = t.match(/(\d+)\s*MB (?:fetched|loaded)/i);
  if (/loading model from cache/i.test(t)) return 'Carregando a IA guardada no computador…';
  if (mb && /fetch/i.test(t)) return `Baixando: ${mb[1]} MB recebidos…`;
  if (mb) return `Carregando: ${mb[1]} MB…`;
  if (/shader|compil|gpu/i.test(t)) return 'Preparando a placa de vídeo…';
  if (/finish|ready/i.test(t)) return 'Pronto!';
  return 'Preparando…';
}

const nomeModelo = (m, id) => (id.startsWith('ollama:') ? `${id.slice(7)} (no computador)` : m.MODELOS.find((x) => x.id === id)?.nome || id);

/**
 * Caixa de conversa sobre a escala. Entende os pedidos comuns sem nenhuma instalação;
 * a IA avançada (opcional, roda no próprio computador) entende pedidos mais livres.
 * Toda alteração é mostrada antes e só entra na escala quando o usuário aplica.
 */
export default function AssistenteIA({ escala, trabalhadores, tipos, funcionamento, setores, aoAplicar, aoSalvarConversa, aoSalvarEscala, temRascunho, aoFechar }) {
  const [msgs, setMsgs] = useState(() => (escala.conversa || []).map((m) => ({ ...m, status: m.status === 'pendente' ? 'expirada' : m.status })));
  const [texto, setTexto] = useState('');
  const [pensando, setPensando] = useState(false);
  const [ia, setIa] = useState({ estado: 'verificando' }); // verificando | desligada | oferta | baixando | pronta | indisponivel | erro
  const propostas = useRef({}); // id da mensagem → proposta (não é salva)
  const aplicadas = useRef([]); // pilha para "Desfazer": { id, p }
  const opcoes = { funcionamento, setores };
  const fim = useRef(null);
  const entrada = useRef(null);
  const montado = useRef(true);
  const cfg = useConfig();
  const nuvem = ehNuvem(cfg.ia);
  const familia = cfg.ia === 'llama' ? 'llama' : 'qwen';
  const cancelar = useRef(null);

  useEffect(() => {
    montado.current = true;
    return () => { montado.current = false; };
  }, []);
  useEffect(() => { fim.current?.scrollIntoView({ block: 'end' }); }, [msgs, pensando]);
  useEffect(() => { entrada.current?.focus(); }, []);

  // Guarda a conversa na escala (sem as propostas, que dependem do momento).
  const salvar = (lista) => aoSalvarConversa(lista.slice(-40).map(({ id, de, texto: tx, t, status, tabela, botoes }) => ({ id, de, texto: tx, t, ...(status ? { status } : {}), ...(tabela ? { tabela } : {}), ...(botoes ? { botoes } : {}) })));
  const adicionar = (novas) => setMsgs((atual) => {
    const lista = [...atual, ...novas];
    salvar(lista);
    return lista;
  });
  const marcar = (id, status) => setMsgs((atual) => {
    const lista = atual.map((m) => (m.id === id ? { ...m, status } : m));
    salvar(lista);
    return lista;
  });

  // IA avançada: liga sozinha a que já estiver disponível (Ollama do computador ou a já baixada).
  useEffect(() => {
    let vivo = true;
    let parar = null;
    if (cfg.ia === 'regras') { setIa({ estado: 'regras' }); return undefined; }
    if (nuvem) {
      motorNuvem().then((n) => vivo && setIa({ estado: 'nuvem', nome: `${n.PROVEDORES[cfg.ia].curto}${cfg.modelos[cfg.ia] ? ` (${cfg.modelos[cfg.ia]})` : ''}`, semChave: !cfg.chaves[cfg.ia] }));
      return () => { vivo = false; };
    }
    (async () => {
      try {
        const m = await motorIA();
        parar = m.ouvirProgresso((p) => vivo && setIa((s) => (s.estado === 'baixando' ? { ...s, pct: Math.round((p.progress || 0) * 100), texto: textoProgresso(p.text) } : s)));
        const daFamilia = (id) => (familia === 'llama') === /llama/i.test(id);
        const carregado = m.modeloCarregado();
        if (carregado && daFamilia(carregado)) {
          setIa({ estado: 'baixando', pct: 100, texto: 'Carregando…' });
          await m.carregar(carregado);
          if (vivo) setIa({ estado: 'pronta', nome: nomeModelo(m, carregado) });
          return;
        }
        const det = await m.detectarOllama(familia);
        const doOllama = det.modelos.filter(daFamilia)[0] || (familia === 'qwen' ? det.modelos[0] : null);
        if (det.estado === 'ok' && doOllama) {
          const id = `ollama:${doOllama}`;
          await m.carregar(id);
          if (vivo) setIa({ estado: 'pronta', nome: nomeModelo(m, id) });
          return;
        }
        const salvo = localStorage.getItem(CHAVE_MODELO);
        if (salvo && daFamilia(salvo) && (await m.verificarSuporte()).ok && (await m.modeloBaixado(salvo))) {
          setIa({ estado: 'baixando', pct: 0, texto: 'Carregando a IA guardada no computador…' });
          await m.carregar(salvo);
          if (vivo) setIa({ estado: 'pronta', nome: nomeModelo(m, salvo) });
          return;
        }
        if (vivo) setIa({ estado: 'desligada' });
      } catch (e) {
        if (vivo) setIa({ estado: 'erro', motivo: String(e?.message || e) });
      }
    })();
    return () => { vivo = false; parar?.(); };
  }, [cfg.ia, cfg.modelos[cfg.ia], cfg.chaves[cfg.ia]]); // eslint-disable-line react-hooks/exhaustive-deps

  const oferecerIA = async () => {
    setIa({ estado: 'verificando' });
    const m = await motorIA();
    const suporte = await m.verificarSuporte();
    if (!suporte.ok) { setIa({ estado: 'indisponivel', motivo: suporte.motivo }); return; }
    let livre = null;
    try {
      const est = await navigator.storage?.estimate?.();
      if (est?.quota) livre = Math.round((est.quota - est.usage) / 1e6);
    } catch { /* sem estimativa */ }
    const lista = m.MODELOS.filter((x) => (x.familia || 'qwen') === familia);
    const modelo = livre === null || livre > lista[0].mb * 1.15 ? lista[0] : lista[1];
    setIa({ estado: 'oferta', modelo });
  };

  const baixarIA = async () => {
    const m = await motorIA();
    const { modelo } = ia;
    navigator.storage?.persist?.().catch(() => {});
    setIa({ estado: 'baixando', pct: 0, texto: 'Preparando…' });
    try {
      await m.carregar(modelo.id);
      localStorage.setItem(CHAVE_MODELO, modelo.id);
      if (montado.current) setIa({ estado: 'pronta', nome: modelo.nome });
    } catch (e) {
      if (montado.current) setIa({ estado: 'erro', motivo: String(e?.message || e) });
    }
  };

  // Resposta do assistente para um conjunto de ações.
  const responderAcoes = (acoes, introducao = '') => {
    const p = executarAcoes(acoes, escala, trabalhadores, opcoes);
    const id = uidMsg();
    const partes = [introducao, ...p.feitos, ...p.avisos].filter(Boolean);
    const extras = p.botoes?.length ? { botoes: p.botoes } : {};
    if (!p.mudancas.length && !p.notas.length) {
      return { id, de: 'ia', t: Date.now(), texto: partes.join('\n') || 'Nada a alterar.', ...extras };
    }
    if (!p.mudancas.length && p.notas.length) {
      aoAplicar(p); // só anotações: grava direto
      return { id, de: 'ia', t: Date.now(), texto: `${partes.join('\n')}\nAnotação gravada; ela aparece nas observações da escala.` };
    }
    propostas.current[id] = p;
    return { id, de: 'ia', t: Date.now(), texto: partes.join('\n'), status: 'pendente', ...extras };
  };

  const enviar = async (bruto) => {
    const pedido = (bruto ?? texto).trim();
    if (!pedido || pensando) return;
    setTexto('');
    const historico = msgs;
    adicionar([{ id: uidMsg(), de: 'usuario', texto: pedido, t: Date.now() }]);

    // IA pela internet (Claude, GPT, Gemini): ela entende tudo; só "desfazer" fica aqui.
    if (nuvem) {
      const r0 = interpretar(pedido, escala, trabalhadores, opcoes);
      if (r0 && r0.tipo === 'desfazer') { desfazer(); return; }
      setPensando(true);
      const ctrl = new AbortController();
      cancelar.current = ctrl;
      try {
        const n = await motorNuvem();
        const conta = { provedor: cfg.ia, chave: cfg.chaves[cfg.ia], modelo: cfg.modelos[cfg.ia] };
        const { sistema, mensagens } = mensagensNuvem(pedido, escala, trabalhadores, historico, opcoes);
        let saida = await n.perguntarNuvem(conta, sistema, mensagens, ctrl.signal);
        let { resposta, acoes, problemas } = acoesDaIA(saida, escala, trabalhadores);
        // Conferência: se a proposta cria alertas, a IA recebe os alertas e tenta uma vez de novo.
        if (acoes.length && montado.current) {
          const teste = executarAcoes(acoes, escala, trabalhadores, opcoes);
          if (teste.depois > teste.antes) {
            const novos = validarEscala({ ...escala, celulas: teste.celulas }, trabalhadores)
              .filter((x) => !validarEscala(escala, trabalhadores).some((y) => y.trabalhadorId === x.trabalhadorId && y.regra === x.regra && y.data === x.data))
              .map((x) => `${x.nome}: ${x.regra}: ${x.mensagem}`);
            const retorno = [...mensagens, { role: 'assistant', content: saida }, { role: 'user', content: `O EscalaFlow aplicou sua proposta num rascunho e ela criou ${teste.depois - teste.antes} alerta(s) novo(s):\n${novos.slice(0, 12).join('\n')}\nRefaça as ações para atender o pedido sem criar alertas (ou explique em "resposta" por que não é possível). Devolva o JSON completo.` }];
            const saida2 = await n.perguntarNuvem(conta, sistema, retorno, ctrl.signal);
            const r2 = acoesDaIA(saida2, escala, trabalhadores);
            if (r2.acoes.length && executarAcoes(r2.acoes, escala, trabalhadores, opcoes).depois < teste.depois) ({ resposta, acoes, problemas } = r2);
          }
        }
        if (!montado.current) return;
        if (acoes.length) adicionar([responderAcoes(acoes, [resposta, ...problemas].filter(Boolean).join('\n'))]);
        else adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: [resposta || saida.trim() || 'Sem resposta. Tente de novo.', ...problemas].join('\n') }]);
      } catch (e) {
        if (montado.current) adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: ctrl.signal.aborted ? 'Interrompido.' : String(e?.message || e) }]);
      } finally {
        cancelar.current = null;
        if (montado.current) setPensando(false);
      }
      return;
    }

    // Vários pedidos de uma vez ("folga para a Ana no dia 24; Bia de férias do 10 ao 20")
    const partes = dividirPedidos(pedido);
    if (partes.length > 1) {
      const rs = partes.map((p) => ({ p, r: interpretar(p, escala, trabalhadores, opcoes) }));
      const acoes = rs.filter((x) => x.r?.tipo === 'acoes').flatMap((x) => x.r.acoes);
      const outras = rs.filter((x) => x.r && x.r.tipo !== 'acoes' && x.r.tipo !== 'desfazer');
      const nao = rs.filter((x) => !x.r).map((x) => `Não entendi: "${x.p}".`);
      const novas = outras.map((x) => ({ id: uidMsg(), de: 'ia', t: Date.now(), texto: x.r.texto, ...(x.r.tabela ? { tabela: x.r.tabela } : {}), ...(x.r.botoes ? { botoes: x.r.botoes } : {}) }));
      if (acoes.length) novas.push(responderAcoes(acoes, nao.join('\n')));
      else if (nao.length) novas.push({ id: uidMsg(), de: 'ia', t: Date.now(), texto: nao.join('\n') });
      adicionar(novas);
      return;
    }

    const r = interpretar(pedido, escala, trabalhadores, opcoes);
    if (r && r.tipo === 'desfazer') { desfazer(); return; }
    if (r && r.tipo === 'acoes') { adicionar([responderAcoes(r.acoes)]); return; }
    if (r && !((r.semPessoa || r.semDia) && ia.estado === 'pronta')) {
      adicionar([{ id: uidMsg(), de: 'ia', texto: r.texto, t: Date.now(), ...(r.tabela ? { tabela: r.tabela } : {}), ...(r.botoes ? { botoes: r.botoes } : {}) }]);
      return;
    }

    // As regras não entenderam: a IA avançada traduz o pedido, se estiver ativa.
    if (ia.estado === 'pronta') {
      setPensando(true);
      try {
        const m = await motorIA();
        const saida = await m.perguntar(mensagensIA(pedido, escala, trabalhadores, historico), null, ESQUEMA_ACOES);
        const { resposta, acoes, problemas } = acoesDaIA(saida, escala, trabalhadores);
        if (!montado.current) return;
        if (acoes.length) adicionar([responderAcoes(acoes, [resposta, ...problemas, '⚠ Entendido pela IA avançada: confira os dias antes de aplicar.'].filter(Boolean).join('\n'))]);
        else adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: [resposta || 'Não consegui entender o pedido. Tente citar o nome e o dia (ex.: "folga para a Ana no dia 24").', ...problemas].join('\n') }]);
      } catch (e) {
        if (montado.current) adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: `A IA avançada falhou: ${String(e?.message || e)}` }]);
      } finally {
        if (montado.current) setPensando(false);
      }
      return;
    }
    adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: `Não entendi esse pedido. Tente citar o nome e o dia.\n${AJUDA.split('\n').slice(1, 6).join('\n')}`, guardar: pedido }]);
  };

  const interromper = async () => {
    if (cancelar.current) { cancelar.current.abort(); return; }
    (await motorIA()).interromper();
  };

  const aplicar = (id) => {
    const p = propostas.current[id];
    if (!p) return;
    aoAplicar(p);
    aplicadas.current.push({ id, p });
    propostas.current = {};
    // as outras propostas foram calculadas sobre a grade anterior: expiram
    setMsgs((atual) => {
      const lista = atual.map((m) => (m.id === id ? { ...m, status: 'aplicada' } : m.status === 'pendente' ? { ...m, status: 'expirada' } : m));
      salvar(lista);
      return lista;
    });
  };
  // Desfaz a última alteração aplicada pelo assistente (volta cada dia ao valor anterior).
  const desfazer = () => {
    const ult = aplicadas.current.pop();
    if (!ult) {
      adicionar([{ id: uidMsg(), de: 'ia', t: Date.now(), texto: 'Não há alteração do assistente para desfazer desde que a conversa foi aberta. Na grade, "Descartar" desfaz tudo o que não foi salvo.' }]);
      return;
    }
    const inversas = ult.p.mudancas.filter((mu) => mu.de).map((mu) => ({ ...mu, de: mu.para, para: mu.de }));
    aoAplicar({ mudancas: inversas, notas: [], ajustes: [] });
    setMsgs((atual) => {
      const lista = [...atual.map((m) => (m.id === ult.id ? { ...m, status: 'desfeita' } : m)), { id: uidMsg(), de: 'ia', t: Date.now(), texto: `Desfeito: ${inversas.length} dia(s) voltaram ao que eram.` }];
      salvar(lista);
      return lista;
    });
  };
  const descartar = (id) => { delete propostas.current[id]; marcar(id, 'descartada'); };
  const guardarComoNota = (id, tx) => {
    setMsgs((atual) => atual.map((m) => (m.id === id ? { ...m, guardar: null } : m)));
    adicionar([responderAcoes([{ acao: 'nota', pessoas: [], isos: [], texto: tx }])]);
  };
  const limpar = () => {
    if (!window.confirm('Apagar a conversa desta escala? A escala não muda.')) return;
    propostas.current = {};
    setMsgs([]);
    aoSalvarConversa([]);
  };

  return (
    <aside className="chat-painel" aria-label="Assistente da escala">
      <header className="chat-topo">
        <div>
          <strong><Icone nome="ia" tamanho={18} /> Assistente da escala</strong>
          <small>{MESES[escala.mes - 1]} de {escala.ano} · {trabalhadores.length} trabalhador(es)</small>
        </div>
        {msgs.length ? <button className="btn-icone" onClick={limpar} title="Apagar conversa" aria-label="Apagar conversa"><Icone nome="lixo" tamanho={18} /></button> : null}
        <button className="btn-icone" onClick={aoFechar} title="Fechar" aria-label="Fechar"><Icone nome="fechar" tamanho={20} /></button>
      </header>

      <EstadoIA ia={ia} familia={familia} oferecer={oferecerIA} baixar={baixarIA} fechar={() => setIa({ estado: 'desligada' })} />

      <div className="chat-mensagens" role="log" aria-live="polite">
        {!msgs.length && (
          <div className="chat-msg ia">
            <p>Olá! Eu altero, calculo e reviso a escala. Comece por "Revisar a escala" ou escreva do seu jeito: folgas, trocas, férias, atestados, horários, "otimizar", "horas extras", "cobertura por dia"…</p>
            <p className="sub">Eu mostro as alterações e você decide se aplica. {nuvem ? `Ao conversar, os dados desta escala são enviados ao ${ia.nome || 'provedor de IA'} escolhido em Configurações.` : 'Nada sai do seu computador.'}</p>
          </div>
        )}
        {msgs.map((m) => (
          <div key={m.id} className={`chat-msg ${m.de}${m.tabela ? ' larga' : ''}`}>
            {m.texto.split('\n').map((l, i) => <p key={i} className={/^\s{2,}•/.test(l) ? 'recuo' : undefined}>{l.trim()}</p>)}
            {m.tabela && <Tabela tabela={m.tabela} />}
            {m.botoes?.length ? <div className="chat-botoes">{m.botoes.map((b) => <button key={b} className="chip" disabled={pensando} onClick={() => enviar(b)}>{b}</button>)}</div> : null}
            {m.status === 'pendente' && propostas.current[m.id] && <Proposta p={propostas.current[m.id]} tipos={tipos} aplicar={() => aplicar(m.id)} descartar={() => descartar(m.id)} />}
            {m.status === 'pendente' && !propostas.current[m.id] && <p className="chat-status">Proposta expirada. Peça de novo, se quiser.</p>}
            {m.status === 'expirada' && <p className="chat-status">Proposta não aplicada.</p>}
            {m.status === 'descartada' && <p className="chat-status">Descartada.</p>}
            {m.status === 'desfeita' && <p className="chat-status">Desfeita.</p>}
            {m.status === 'aplicada' && (
              <p className="chat-status ok">
                ✓ Aplicada na grade.{temRascunho ? <> Confira e <button className="link" onClick={aoSalvarEscala}>salve a escala</button>.</> : null}
              </p>
            )}
            {m.guardar && <button className="chip" onClick={() => guardarComoNota(m.id, m.guardar)}>Guardar como anotação da escala</button>}
          </div>
        ))}
        {pensando && <div className="chat-msg ia"><p className="ia-pensando"><span className="ponto-pulsante" /> Pensando… <button className="link" onClick={interromper}>parar</button></p></div>}
        <div ref={fim} />
      </div>

      <div className="chat-sugestoes">
        {SUGESTOES.map((s) => <button key={s} className="chip" disabled={pensando} onClick={() => enviar(s)}>{s}</button>)}
      </div>
      <form className="chat-entrada" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <textarea ref={entrada} rows={2} maxLength={500} value={texto} placeholder="Escreva aqui… ex.: folga para a Ana no dia 24"
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }} />
        <button className="btn btn-primario" type="submit" disabled={!texto.trim() || pensando} aria-label="Enviar"><Icone nome="enviar" tamanho={18} /></button>
      </form>
    </aside>
  );
}

function Tabela({ tabela }) {
  return (
    <div className="chat-tabela">
      <table>
        <thead><tr>{tabela.colunas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{tabela.linhas.map((l, i) => <tr key={i} className={l[0] === 'Total' ? 'total' : undefined}>{l.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function EstadoIA({ ia, oferecer, baixar, fechar, familia }) {
  if (ia.estado === 'verificando') return null;
  if (ia.estado === 'regras') return <p className="chat-ia">Modo rápido, sem IA. Para uma IA (Claude, GPT, Gemini ou no computador), vá em <a href="#/configuracoes">Configurações</a>.</p>;
  if (ia.estado === 'nuvem') {
    return ia.semChave
      ? <p className="chat-ia">Falta a chave de API do {ia.nome}. Informe em <a href="#/configuracoes">Configurações</a>.</p>
      : <p className="chat-ia ok">✓ {ia.nome} ativo. Os dados desta escala são enviados ao provedor ao conversar. <a href="#/configuracoes">Configurações</a></p>;
  }
  if (ia.estado === 'pronta') return <p className="chat-ia ok">✓ IA avançada ativa: {ia.nome}. Entende pedidos mais livres.</p>;
  if (ia.estado === 'baixando') {
    return (
      <div className="chat-ia">
        <p><strong>Preparando a IA avançada…</strong> {ia.pct || 0}%</p>
        <div className="barra-progresso"><span style={{ width: `${ia.pct || 0}%` }} /></div>
        <p className="sub">{ia.texto} Você pode continuar usando o assistente enquanto isso.</p>
      </div>
    );
  }
  if (ia.estado === 'oferta') {
    return (
      <div className="chat-ia">
        <p><strong>IA avançada ({ia.modelo.nome})</strong>: download único de {ia.modelo.download}, guardado no navegador. Roda no seu computador, sem enviar dados a ninguém. Prefira Wi-Fi.</p>
        <div className="chat-ia-acoes">
          <button className="btn btn-sec" onClick={fechar}>Agora não</button>
          <button className="btn btn-primario" onClick={baixar}>Baixar e ativar</button>
        </div>
      </div>
    );
  }
  if (ia.estado === 'indisponivel') return <p className="chat-ia">A IA avançada precisa do Google Chrome ou do Microsoft Edge atualizados ({ia.motivo}). O assistente continua funcionando normalmente.</p>;
  if (ia.estado === 'erro') return <p className="chat-ia">A IA avançada não pôde ser ativada ({ia.motivo}). O assistente continua funcionando. <button className="link" onClick={oferecer}>Tentar de novo</button></p>;
  return <p className="chat-ia">Modo rápido, sem IA. <button className="link" onClick={oferecer}>{familia === 'llama' ? 'Ativar o Llama no computador' : 'Ativar IA no computador'}</button> ou use Claude, GPT ou Gemini em <a href="#/configuracoes">Configurações</a>.</p>;
}

function Proposta({ p, tipos, aplicar, descartar }) {
  const MAX = 14;
  return (
    <div className="chat-proposta">
      {p.mudancas.length ? (
        <>
          <p className={`ia-impacto ${p.depois > p.antes ? 'pior' : p.depois < p.antes ? 'melhor' : ''}`}>
            {p.mudancas.length} alteraç{p.mudancas.length === 1 ? 'ão' : 'ões'} · alertas: <strong>{p.antes}</strong> → <strong>{p.depois}</strong>
          </p>
          <ul className="ia-mudancas">
            {p.mudancas.slice(0, MAX).map((mu) => (
              <li key={`${mu.trabalhadorId}|${mu.iso}`}>
                <span className="ia-dia">{dataCurta(mu.iso)} {DIAS_SEMANA[mu.semana]}</span>
                <span className="ia-nome">{mu.nome}</span>
                <span className="ia-de-para">
                  <span className="ia-cel" style={{ background: tipos[mu.de?.tipo]?.cor, color: tipos[mu.de?.tipo]?.texto }}>{descreverCelula(mu.de, tipos)}</span>→
                  <span className="ia-cel" style={{ background: tipos[mu.para.tipo]?.cor, color: tipos[mu.para.tipo]?.texto }}>{descreverCelula(mu.para, tipos)}</span>
                </span>
              </li>
            ))}
          </ul>
          {p.mudancas.length > MAX ? <p className="sub">… e mais {p.mudancas.length - MAX}.</p> : null}
        </>
      ) : null}
      {p.notas.length ? <p className="sub">{p.notas.length} anotação(ões) para as observações.</p> : null}
      <div className="chat-ia-acoes">
        <button className="btn btn-sec" onClick={descartar}>Descartar</button>
        <button className="btn btn-primario" onClick={aplicar}><Icone nome="ok" tamanho={18} /> Aplicar</button>
      </div>
    </div>
  );
}
