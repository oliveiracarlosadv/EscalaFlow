// Editor da escala: grade trabalhadores x dias, pincel de códigos e alertas trabalhistas.
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import ProtecaoErro, { lazyComRecarga } from '../components/ProtecaoErro.jsx';
import { ESQUEMAS, ORDEM_TIPOS, horarioEmpilhado, tiposDoEsquema } from '../lib/codes.js';
import { DIAS_SEMANA, MESES, diasDoMes, feriadosNacionais } from '../lib/dates.js';
import { gerarEscala } from '../lib/motor.js';
import { validarEscala } from '../lib/validacao.js';
import { Campo, Icone, Modal, Vazio } from '../components/ui.jsx';
import { ORDENACOES, aplicarAjustesCiclo, nomeSetor, setoresDaEscala, textoAjustesCiclo, trabalhadoresDaEscala } from './Escalas.jsx';
import { listarNotas, textoNota } from '../lib/notas.js';

const AssistenteIA = lazyComRecarga(() => import('../components/AssistenteIA.jsx'));

export default function EditorEscala({ estado, atualizar, escalaId, setAviso }) {
  const escalaSalva = estado.escalas.find((e) => e.id === escalaId);
  // Rascunho: mudanças feitas na grade (toques e arrastes) ficam aqui até o gestor tocar em "Salvar escala".
  const [rascunho, setRascunho] = useState(null);
  const escala = escalaSalva && rascunho ? { ...escalaSalva, celulas: rascunho } : escalaSalva;
  const [pincel, setPincel] = useState('FOLGA');
  const [origemMover, setOrigemMover] = useState(null); // { tid, iso } no modo MOVER (toque)
  const [arraste, setArraste] = useState(null); // { tid, iso, alvo, x, y, rotulo }
  const arrasteRef = useRef(null);
  const ignorarClique = useRef(false);

  // Ao sair do editor com alterações pendentes, elas são salvas para não se perderem.
  const pendenteRef = useRef(null);
  pendenteRef.current = rascunho && escalaSalva ? { id: escalaSalva.id, celulas: rascunho } : null;
  useEffect(() => () => {
    const p = pendenteRef.current;
    if (p) atualizar((st) => ({ escalas: st.escalas.map((e) => (e.id === p.id ? { ...e, celulas: p.celulas } : e)) }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!rascunho) return undefined;
    const aviso = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', aviso);
    return () => window.removeEventListener('beforeunload', aviso);
  }, [rascunho]);
  const [horario, setHorario] = useState({ usarPadrao: true, entrada: '08:00', saida: '17:00' });
  const [gerar, setGerar] = useState(null);
  const [incluir, setIncluir] = useState(false);
  const [verAlertas, setVerAlertas] = useState(false);
  const [nota, setNota] = useState(null); // { iso, trabalhadorId|null, nome|null, texto }
  const [ia, setIa] = useState(false);

  const [filtroSetor, setFiltroSetor] = useState('');
  const [mesInteiro, setMesInteiroEstado] = useState(() => {
    try { const v = localStorage.getItem('escalaflow:grade-mes-inteiro'); return v === null ? window.innerWidth >= 900 : v === '1'; } catch { return true; }
  });
  const setMesInteiro = (v) => { setMesInteiroEstado(v); try { localStorage.setItem('escalaflow:grade-mes-inteiro', v ? '1' : '0'); } catch { /* */ } };
  const gradeRef = useRef(null);
  const rolar = (sentido) => { const g = gradeRef.current; if (g) g.scrollBy({ left: sentido * (g.clientWidth - 200), behavior: 'smooth' }); };

  const todosDaEscala = escala ? trabalhadoresDaEscala(estado, escala) : [];
  const trabalhadores = todosDaEscala;
  const setoresEscala = escala ? setoresDaEscala(estado, escala) : [];
  const visiveis = filtroSetor ? trabalhadoresDaEscala(estado, escala, { setorId: filtroSetor }) : trabalhadores;
  const alertas = useMemo(() => (escala ? validarEscala(escala, trabalhadores) : []), [escala, trabalhadores]);

  if (!escala) return <Vazio titulo="Escala não encontrada" texto="Ela pode ter sido excluída." acao={<a className="btn btn-primario" href="#/escalas">Voltar às escalas</a>} />;

  const TIPOS = tiposDoEsquema(escala.esquema);
  const dias = diasDoMes(escala.ano, escala.mes);
  const feriados = feriadosNacionais(escala.ano);
  const alertasPorTrab = alertas.reduce((m, a) => ({ ...m, [a.trabalhadorId]: [...(m[a.trabalhadorId] || []), a] }), {});
  const alertasPorCelula = new Set(alertas.filter((a) => a.data).map((a) => `${a.trabalhadorId}|${a.data}`));

  const notas = listarNotas(escala, trabalhadores);

  const abrirNota = (iso, t) => {
    const texto = t ? escala.notasCel?.[t.id]?.[iso] || '' : escala.notasDia?.[iso] || '';
    setNota({ iso, trabalhadorId: t?.id || null, nome: t?.nome || null, texto });
  };
  const salvarNota = (texto) => {
    const limpo = texto.trim();
    if (nota.trabalhadorId) {
      const linha = { ...(escala.notasCel?.[nota.trabalhadorId] || {}) };
      if (limpo) linha[nota.iso] = limpo; else delete linha[nota.iso];
      salvarEscala({ notasCel: { ...(escala.notasCel || {}), [nota.trabalhadorId]: linha } });
    } else {
      const dia = { ...(escala.notasDia || {}) };
      if (limpo) dia[nota.iso] = limpo; else delete dia[nota.iso];
      salvarEscala({ notasDia: dia });
    }
    setNota(null);
  };

  const salvarEscala = (mudancas) => {
    if (mudancas.celulas) setRascunho(null);
    atualizar((s) => ({ escalas: s.escalas.map((e) => (e.id === escala.id ? { ...e, ...mudancas } : e)) }));
  };
  const mudarCelulas = (fn) => setRascunho((atual) => fn(atual || escalaSalva.celulas));
  const qtdAlteracoes = rascunho
    ? Object.keys(rascunho).reduce((n, tid) => n + Object.keys(rascunho[tid] || {}).filter((iso) => JSON.stringify(rascunho[tid][iso]) !== JSON.stringify(escalaSalva.celulas[tid]?.[iso])).length, 0)
    : 0;
  const salvarRascunho = () => {
    salvarEscala({ celulas: rascunho });
    setAviso('Escala salva.');
  };
  const descartarRascunho = () => { setRascunho(null); setOrigemMover(null); };

  /** Troca o conteúdo de dois dias do mesmo trabalhador (move a folga para o dia desejado). */
  const trocarDias = (tid, de, para) => {
    if (de === para) return;
    mudarCelulas((cel) => {
      const linha = { ...(cel[tid] || {}) };
      const a = linha[de];
      linha[de] = linha[para];
      linha[para] = a;
      return { ...cel, [tid]: linha };
    });
  };

  // Arrastar com o mouse (ou caneta): segura a célula e solta no dia desejado da mesma linha.
  const alvoNoPonto = (x, y) => {
    const td = document.elementFromPoint(x, y)?.closest('td[data-tid]');
    return td ? { tid: td.dataset.tid, iso: td.dataset.iso } : null;
  };
  const iniciarArraste = (e, t, iso, rotulo) => {
    if (e.pointerType === 'touch' || e.button !== 0 || pincel === 'NOTA') return;
    arrasteRef.current = { tid: t.id, iso, x0: e.clientX, y0: e.clientY, ativo: false, rotulo };
    const mover = (ev) => {
      const a = arrasteRef.current;
      if (!a) return;
      if (!a.ativo && Math.hypot(ev.clientX - a.x0, ev.clientY - a.y0) < 6) return;
      a.ativo = true;
      const alvo = alvoNoPonto(ev.clientX, ev.clientY);
      setArraste({ tid: a.tid, iso: a.iso, rotulo: a.rotulo, x: ev.clientX, y: ev.clientY, alvo: alvo && alvo.tid === a.tid ? alvo.iso : null });
    };
    const soltar = (ev) => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      const a = arrasteRef.current;
      arrasteRef.current = null;
      setArraste(null);
      if (!a?.ativo) return;
      ignorarClique.current = true;
      setTimeout(() => { ignorarClique.current = false; }, 0);
      const alvo = alvoNoPonto(ev.clientX, ev.clientY);
      if (alvo && alvo.tid === a.tid && alvo.iso !== a.iso) trocarDias(a.tid, a.iso, alvo.iso);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  };

  const aplicar = (t, iso) => {
    if (ignorarClique.current) return;
    if (pincel === 'MOVER') {
      // Toque: primeiro a folga (origem), depois o dia desejado.
      if (!origemMover || origemMover.tid !== t.id) { setOrigemMover({ tid: t.id, iso }); return; }
      trocarDias(t.id, origemMover.iso, iso);
      setOrigemMover(null);
      return;
    }
    if (pincel === 'NOTA') {
      abrirNota(iso, t);
      return;
    }
    const cel = pincel === 'TRABALHO'
      ? { tipo: 'TRABALHO', entrada: horario.usarPadrao ? t.entrada : horario.entrada, saida: horario.usarPadrao ? t.saida : horario.saida }
      : { tipo: pincel };
    mudarCelulas((c) => ({ ...c, [t.id]: { ...(c[t.id] || {}), [iso]: cel } }));
  };

  const empresaEscala = estado.empresas.find((e) => e.id === escala.empresaId);
  const executarGeracao = () => {
    const ajustes = [];
    const celulas = gerarEscala(escala, trabalhadores, { ...gerar, funcionamento: empresaEscala?.diasFuncionamento, ajustes }); // escala já inclui o rascunho
    salvarEscala({ celulas });
    if (ajustes.length) atualizar((s) => ({ trabalhadores: aplicarAjustesCiclo(s, ajustes) }));
    setGerar(null);
    setAviso(`Escala montada automaticamente.${textoAjustesCiclo(ajustes)}`);
  };

  // Assistente: as alterações entram no rascunho (o gestor confere e salva); anotações são gravadas.
  const aplicarIA = (p) => {
    if (p.mudancas.length) {
      mudarCelulas((cel) => {
        const novas = { ...cel };
        for (const mu of p.mudancas) novas[mu.trabalhadorId] = { ...(novas[mu.trabalhadorId] || {}), [mu.iso]: mu.para };
        return novas;
      });
    }
    if (p.notas.length) {
      atualizar((s) => ({
        escalas: s.escalas.map((e) => {
          if (e.id !== escala.id) return e;
          const notasDia = { ...(e.notasDia || {}) };
          const notasCel = { ...(e.notasCel || {}) };
          for (const n of p.notas) {
            if (n.trabalhadorId) {
              const linha = { ...(notasCel[n.trabalhadorId] || {}) };
              linha[n.iso] = linha[n.iso] ? `${linha[n.iso]}; ${n.texto}` : n.texto;
              notasCel[n.trabalhadorId] = linha;
            } else notasDia[n.iso] = notasDia[n.iso] ? `${notasDia[n.iso]}; ${n.texto}` : n.texto;
          }
          return { ...e, notasDia, notasCel };
        }),
      }));
    }
    if (p.ajustes?.length) atualizar((s) => ({ trabalhadores: aplicarAjustesCiclo(s, p.ajustes) }));
  };
  const salvarConversa = (conversa) => atualizar((s) => ({ escalas: s.escalas.map((e) => (e.id === escala.id ? { ...e, conversa } : e)) }));

  const disponiveis = estado.trabalhadores.filter((t) => t.empresaId === escala.empresaId && t.ativo && !escala.trabalhadorIds.includes(t.id));

  const adicionar = (t) => {
    const temp = { ...escala, celulas: {} };
    const celulas = gerarEscala(temp, [t], { funcionamento: empresaEscala?.diasFuncionamento });
    salvarEscala({ trabalhadorIds: [...escala.trabalhadorIds, t.id], celulas: { ...escala.celulas, ...celulas } });
  };
  const remover = (t) => {
    if (!window.confirm(`Retirar ${t.nome} desta escala?`)) return;
    const celulas = { ...escala.celulas };
    delete celulas[t.id];
    salvarEscala({ trabalhadorIds: escala.trabalhadorIds.filter((id) => id !== t.id), celulas });
  };

  return (
    <section className={`editor ${ia ? 'com-chat' : ''}`}>
      <div className="pagina-topo">
        <div>
          <a href={`#/escalas/empresa/${escala.empresaId}`} className="voltar"><Icone nome="voltar" tamanho={18} /> Escalas</a>
          <h1>{MESES[escala.mes - 1]} de {escala.ano}</h1>
          <p className="sub">{nomeSetor(estado, escala.setorId)} · Nº {escala.numero}</p>
        </div>
        <div className="acoes-topo">
          <button className={`btn btn-ia ${ia ? 'ativo' : ''}`} onClick={() => setIa((v) => !v)} aria-pressed={ia}><Icone nome="ia" tamanho={18} /> Assistente</button>
          <button className="btn btn-sec" onClick={() => setGerar({ marcarFeriados: true, preservarAusencias: true })}><Icone nome="gerar" tamanho={18} /> Montar automaticamente</button>
          <a className="btn btn-sec" href={`#/escalas/${escala.id}/relatorio`}><Icone nome="relatorio" tamanho={18} /> Relatório</a>
          <a className="btn btn-primario" href={`#/escalas/${escala.id}/visualizar`}><Icone nome="pdf" tamanho={18} /> Visualizar e exportar</a>
        </div>
      </div>

      <div className="painel-dados">
        <Campo rotulo="Responsável pela elaboração">
          <input value={escala.responsavel || ''} onChange={(e) => salvarEscala({ responsavel: e.target.value })} />
        </Campo>
        <Campo rotulo="Esquema de cores" dica={(ESQUEMAS[escala.esquema] || ESQUEMAS.suave).descricao}>
          <select value={escala.esquema || 'suave'} onChange={(e) => salvarEscala({ esquema: e.target.value })}>
            {Object.entries(ESQUEMAS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}
          </select>
        </Campo>
        <label className="check">
          <input type="checkbox" checked={Boolean(escala.ciencia)} onChange={(e) => salvarEscala({ ciencia: e.target.checked })} />
          Coluna de ciência dos trabalhadores
        </label>
      </div>


      <button className={`resumo-alertas ${alertas.length ? 'tem' : 'ok'}`} onClick={() => setVerAlertas(true)} disabled={!alertas.length}>
        <Icone nome={alertas.length ? 'alerta' : 'ok'} />
        {alertas.length
          ? `${alertas.length} alerta(s) da validação trabalhista. Toque para ver.`
          : 'Nenhum alerta na validação trabalhista.'}
      </button>

      <div className="pincel" role="toolbar" aria-label="Código a aplicar">
        <span className="pincel-rotulo">Toque nas células para aplicar:</span>
        {ORDEM_TIPOS.map((k) => (
          <button key={k} className={`chip-tipo${pincel === k ? ' ativo' : ''}`} style={{ '--cor': TIPOS[k].cor, '--texto': TIPOS[k].texto }} onClick={() => { setPincel(k); setOrigemMover(null); }} aria-pressed={pincel === k}>
            {TIPOS[k].rotulo}
          </button>
        ))}
        <button className={`chip-tipo chip-nota${pincel === 'NOTA' ? ' ativo' : ''}`} onClick={() => { setPincel('NOTA'); setOrigemMover(null); }} aria-pressed={pincel === 'NOTA'}>
          <Icone nome="editar" tamanho={14} /> ANOTAR
        </button>
        <button className={`chip-tipo chip-nota${pincel === 'MOVER' ? ' ativo' : ''}`} onClick={() => { setPincel('MOVER'); setOrigemMover(null); }} aria-pressed={pincel === 'MOVER'} title="Toque na folga e depois no dia desejado">
          ⇄ MOVER
        </button>
        {pincel === 'TRABALHO' ? (
          <span className="pincel-horario">
            <label className="check"><input type="checkbox" checked={horario.usarPadrao} onChange={(e) => setHorario({ ...horario, usarPadrao: e.target.checked })} /> Horário do cadastro</label>
            {!horario.usarPadrao ? (
              <>
                <input type="time" aria-label="Entrada" value={horario.entrada} onChange={(e) => setHorario({ ...horario, entrada: e.target.value })} />
                <input type="time" aria-label="Saída" value={horario.saida} onChange={(e) => setHorario({ ...horario, saida: e.target.value })} />
              </>
            ) : null}
          </span>
        ) : null}
      </div>

      {trabalhadores.length === 0 ? (
        <Vazio titulo="Escala sem trabalhadores" texto="Adicione trabalhadores a esta escala." />
      ) : (
        <>
        {pincel === 'MOVER' ? (
          <p className="dica-mover" role="status">{origemMover ? 'Agora toque no dia para onde a folga vai (mesma linha).' : 'Toque na folga (ou em qualquer dia) que quer mover.'} No computador, você também pode arrastar com o mouse.</p>
        ) : null}
        {rascunho ? (
          <div className="barra-salvar" role="status">
            <Icone nome="alerta" />
            <span><strong>{qtdAlteracoes} alteração(ões) não salva(s).</strong> Confira e salve a escala.</span>
            <button className="btn btn-sec" onClick={descartarRascunho}>Descartar</button>
            <button className="btn btn-primario" onClick={salvarRascunho}><Icone nome="ok" tamanho={18} /> Salvar escala</button>
          </div>
        ) : null}
        {arraste ? <div className="fantasma-arraste" style={{ left: arraste.x + 12, top: arraste.y + 12 }}>{arraste.rotulo || 'Dia'} → {arraste.alvo ? Number(arraste.alvo.slice(8)) : '…'}</div> : null}
        <div className="grade-barra">
          <label className="grade-opcao">Ordenar
            <select value={escala.ordenacao || 'escala'} onChange={(e) => salvarEscala({ ordenacao: e.target.value })}>
              {Object.entries(ORDENACOES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          {setoresEscala.length > 1 ? (
            <label className="grade-opcao">Setor
              <select value={filtroSetor} onChange={(e) => setFiltroSetor(e.target.value)}>
                <option value="">Todos ({trabalhadores.length})</option>
                {setoresEscala.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
            </label>
          ) : null}
          <div className="seg" role="radiogroup" aria-label="Visualização da grade">
            <button role="radio" aria-checked={mesInteiro} className={mesInteiro ? 'ativo' : ''} onClick={() => setMesInteiro(true)}>Mês inteiro</button>
            <button role="radio" aria-checked={!mesInteiro} className={!mesInteiro ? 'ativo' : ''} onClick={() => setMesInteiro(false)}>Detalhada</button>
          </div>
          {!mesInteiro ? (
            <span className="grade-rolar">
              <button className="btn btn-sec btn-peq" onClick={() => rolar(-1)} aria-label="Ver dias anteriores">◀ Dias anteriores</button>
              <button className="btn btn-sec btn-peq" onClick={() => rolar(1)} aria-label="Ver próximos dias">Próximos dias ▶</button>
            </span>
          ) : null}
        </div>
        <div className={`grade-wrap${mesInteiro ? ' mes-inteiro' : ''}`} ref={gradeRef}>
          <table className="grade">
            <thead>
              <tr>
                <th className="fixa">Trabalhador</th>
                {dias.map((d) => (
                  <th key={d.iso} className={`${d.semana === 0 || d.semana === 6 || feriados[d.iso] ? 'destaque' : ''}${notas.porDia[d.iso] ? ' com-nota' : ''}`} title={[feriados[d.iso], escala.notasDia?.[d.iso]].filter(Boolean).join(' · ')}>
                    <button className="dia-cab" onClick={() => abrirNota(d.iso, null)} aria-label={`Anotar no dia ${d.dia}`}>
                      <span>{DIAS_SEMANA[d.semana]}</span><b>{String(d.dia).padStart(2, '0')}</b>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visiveis.map((t) => (
                <tr key={t.id}>
                  <th className="fixa">
                    <span className="g-nome">{t.nome}</span>
                    <span className="g-funcao">{t.funcao}</span>
                    {alertasPorTrab[t.id] ? <span className="g-alerta">{alertasPorTrab[t.id].length} alerta(s)</span> : null}
                    <button className="g-remover" onClick={() => remover(t)} aria-label={`Retirar ${t.nome}`}><Icone nome="fechar" tamanho={14} /></button>
                  </th>
                  {dias.map((d) => {
                    const cel = escala.celulas[t.id]?.[d.iso];
                    const tipo = cel ? TIPOS[cel.tipo] : null;
                    const linhas = cel?.tipo === 'TRABALHO' ? horarioEmpilhado(cel.entrada, cel.saida) : [mesInteiro ? (tipo?.rotulo || '').replace('.', '').slice(0, 3) : tipo?.rotulo || ''];
                    return (
                      <td
                        key={d.iso}
                        data-tid={t.id}
                        data-iso={d.iso}
                        className={`${arraste?.tid === t.id && arraste.alvo === d.iso ? 'alvo-arraste ' : ''}${(arraste?.tid === t.id && arraste.iso === d.iso) || (origemMover?.tid === t.id && origemMover.iso === d.iso) ? 'origem-arraste ' : ''}${rascunho && JSON.stringify(cel) !== JSON.stringify(escalaSalva.celulas[t.id]?.[d.iso]) ? 'alterada ' : ''}${alertasPorCelula.has(`${t.id}|${d.iso}`) ? 'com-alerta' : ''}${d.semana === 0 || d.semana === 6 ? ' fds' : ''}${notas.porCelula[`${t.id}|${d.iso}`] ? ' com-nota' : ''}`}
                        title={[mesInteiro && tipo ? tipo.rotulo : '', escala.notasCel?.[t.id]?.[d.iso]].filter(Boolean).join(' · ') || undefined}
                        style={cel && cel.tipo !== 'TRABALHO' ? { background: tipo.cor, color: tipo.texto } : undefined}
                      >
                        <button onClick={() => aplicar(t, d.iso)} onPointerDown={(e) => iniciarArraste(e, t, d.iso, tipo?.rotulo || '')}
                          aria-label={`${t.nome}, dia ${d.dia}: ${tipo?.rotulo || 'vazio'}. ${pincel === 'NOTA' ? 'Anotar' : pincel === 'MOVER' ? (origemMover ? 'Mover para este dia' : 'Escolher para mover') : `Aplicar ${TIPOS[pincel].rotulo}`}`}>
                          {linhas.map((l, i) => <span key={i}>{l}</span>)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <div className="legenda-tela">
        {ORDEM_TIPOS.map((k) => <span key={k}><i style={{ background: TIPOS[k].cor }} />{TIPOS[k].rotulo}: {TIPOS[k].descricao}</span>)}
      </div>

      <div className="bloco notas-mes">
        <h2>Anotações do mês</h2>
        <p className="campo-dica">Toque no cabeçalho de um dia para anotar algo para todos, ou escolha ANOTAR e toque na célula de um trabalhador. As anotações saem numeradas no documento, na seção Observações.</p>
        {notas.lista.length ? (
          <ul className="lista-simples">
            {notas.lista.map((n) => (
              <li key={n.n}>
                <span>{textoNota(n)}</span>
                <button className="btn-icone" aria-label={`Editar anotação ${n.n}`} onClick={() => abrirNota(n.iso, n.trabalhadorId ? trabalhadores.find((t) => t.id === n.trabalhadorId) : null)}><Icone nome="editar" /></button>
              </li>
            ))}
          </ul>
        ) : <p className="sub">Nenhuma anotação.</p>}
      </div>

      <button className="btn btn-sec" onClick={() => setIncluir(true)} disabled={!disponiveis.length}>
        <Icone nome="mais2" /> Adicionar trabalhador à escala
      </button>

      <Modal titulo="Montar automaticamente" aberto={Boolean(gerar)} aoFechar={() => setGerar(null)}
        rodape={<><button className="btn btn-sec" onClick={() => setGerar(null)}>Cancelar</button><button className="btn btn-primario" onClick={executarGeracao}>Montar escala</button></>}>
        {gerar ? (
          <>
            <p>A escala será refeita com base no regime, nos horários e nos dias de folga cadastrados de cada trabalhador. Alterações manuais serão substituídas.</p>
            <label className="check"><input type="checkbox" checked={gerar.marcarFeriados} onChange={(e) => setGerar({ ...gerar, marcarFeriados: e.target.checked })} /> Marcar feriados nacionais como FERIADO (exceto 12x36)</label>
            <label className="check"><input type="checkbox" checked={gerar.preservarAusencias} onChange={(e) => setGerar({ ...gerar, preservarAusencias: e.target.checked })} /> Manter FÉRIAS, AFAST. e COMP. já lançados</label>
          </>
        ) : null}
      </Modal>

      <Modal
        titulo={nota ? `Anotação – ${nota.iso.split('-').reverse().slice(0, 2).join('/')}` : ''}
        aberto={Boolean(nota)}
        aoFechar={() => setNota(null)}
        rodape={nota ? (
          <>
            {nota.texto ? <button className="btn btn-sec" onClick={() => salvarNota('')}>Apagar</button> : null}
            <button className="btn btn-primario" onClick={() => salvarNota(nota.texto)}>Salvar</button>
          </>
        ) : null}
      >
        {nota ? (
          <Campo rotulo={nota.nome ? `Para ${nota.nome}` : 'Para o dia (todos os trabalhadores)'} dica="Ex.: inventário, treinamento, consulta médica, troca de turno combinada.">
            <textarea rows="4" maxLength="300" value={nota.texto} onChange={(e) => setNota({ ...nota, texto: e.target.value })} autoFocus />
          </Campo>
        ) : null}
      </Modal>

      <Modal titulo="Adicionar trabalhador" aberto={incluir} aoFechar={() => setIncluir(false)}>
        <ul className="lista-simples">
          {disponiveis.map((t) => (
            <li key={t.id}>
              <span>{t.nome}<small> · {t.funcao}</small></span>
              <button className="btn btn-sec" onClick={() => { adicionar(t); setIncluir(false); }}>Adicionar</button>
            </li>
          ))}
        </ul>
      </Modal>

      <Modal titulo="Validação trabalhista" aberto={verAlertas} aoFechar={() => setVerAlertas(false)}>
        <p className="campo-dica">Alertas automáticos para apoio à conferência. Não substituem a análise jurídica do caso concreto, da convenção ou do acordo coletivo aplicável.</p>
        <ul className="lista-alertas">
          {alertas.map((a, i) => (
            <li key={i} className={a.nivel}>
              <strong>{a.nome}</strong> · <em>{a.regra}</em>
              <span>{a.mensagem}</span>
            </li>
          ))}
        </ul>
      </Modal>
      {ia && (
        <ProtecaoErro compacto aoFechar={() => setIa(false)}>
          <Suspense fallback={<aside className="chat-painel"><p className="sub" style={{ padding: 16 }}>Abrindo o assistente…</p></aside>}>
            <AssistenteIA key={escala.id} escala={escala} trabalhadores={trabalhadores} tipos={TIPOS} funcionamento={empresaEscala?.diasFuncionamento} setores={estado.setores.filter((x) => x.empresaId === escala.empresaId)}
              aoAplicar={aplicarIA} aoSalvarConversa={salvarConversa} aoSalvarEscala={salvarRascunho} temRascunho={Boolean(rascunho)} aoFechar={() => setIa(false)} />
          </Suspense>
        </ProtecaoErro>
      )}
    </section>
  );
}
