// Cadastro de trabalhadores e configuração das jornadas.
import { useMemo, useState } from 'react';
import { uid } from '../lib/store.js';
import { REGIMES } from '../lib/codes.js';
import { DIAS_SEMANA, duracao, hojeIso } from '../lib/dates.js';
import { folgaAutomatica, folgasPorSemana } from '../lib/motor.js';
import { Campo, Icone, Modal, Vazio } from '../components/ui.jsx';
import ImportarTrabalhadores from '../components/ImportarTrabalhadores.jsx';

const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];

export function resumoJornada(t) {
  const min = Math.max(0, duracao(t.entrada, t.saida) - (Number(t.intervalo) || 0));
  const h = `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
  const regime = REGIMES[t.regime]?.nome || t.regime;
  const folgas = t.regime === '12x36' ? 'dias alternados' : folgaAutomatica(t) ? `folga automática (${folgasPorSemana(t)}/semana)` : `folga: ${ORDEM_SEMANA.filter((d) => t.folgas.includes(d)).map((d) => DIAS_SEMANA[d]).join(', ')}`;
  return `${regime} · ${t.entrada}–${t.saida} (${h}/dia) · ${folgas}${t.sexo === 'F' ? ' · trabalho da mulher' : ''}`;
}

function novoTrabalhador(empresaId, setorId) {
  const r = REGIMES['5x2'];
  return {
    id: uid(), empresaId, nome: '', funcao: '', setorId: setorId || null, regime: '5x2',
    // Sem dia de folga marcado: o sistema lança as folgas automaticamente ao gerar a escala.
    entrada: r.entrada, saida: r.saida, intervalo: r.intervalo, folgas: [], inicioCiclo: hojeIso(), ativo: true,
  };
}

export default function Equipe({ estado, atualizar, empresa, setAviso, embutido }) {
  const [edicao, setEdicao] = useState(null);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [importando, setImportando] = useState(false);
  const [marcados, setMarcados] = useState(() => new Set());

  const setores = estado.setores.filter((s) => s.empresaId === empresa?.id);
  const lista = useMemo(() => estado.trabalhadores
    .filter((t) => t.empresaId === empresa?.id)
    .filter((t) => !filtro || (filtro === 'sem' ? !t.setorId : t.setorId === filtro))
    .filter((t) => !busca || `${t.nome} ${t.funcao}`.toLowerCase().includes(busca.toLowerCase()))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), [estado.trabalhadores, empresa, filtro, busca]);

  if (!empresa) {
    return <Vazio titulo="Cadastre uma empresa primeiro" texto="Os trabalhadores pertencem a uma empresa." acao={<a className="btn btn-primario" href="#/empresa">Ir para Empresas</a>} />;
  }

  const mudarRegime = (regime) => {
    const r = REGIMES[regime];
    // Folga automática continua automática ao trocar de regime.
    const folgas = edicao.folgas.length ? [...r.folgasPadrao] : [];
    setEdicao({ ...edicao, regime, entrada: r.entrada, saida: r.saida, intervalo: r.intervalo, folgas, inicioCiclo: edicao.inicioCiclo || hojeIso() });
  };

  const alternarFolga = (d) => {
    const folgas = edicao.folgas.includes(d) ? edicao.folgas.filter((x) => x !== d) : [...edicao.folgas, d];
    setEdicao({ ...edicao, folgas, folgaAutomatica: false });
  };

  const salvar = () => {
    const nome = edicao.nome.trim().replace(/\s+/g, ' ');
    if (nome.split(' ').length < 2) return setErro('Informe o nome completo (nome e sobrenome).');
    if (!edicao.funcao.trim()) return setErro('Informe a função ou cargo.');
    if (!edicao.entrada || !edicao.saida) return setErro('Informe os horários de entrada e saída.');
    if (edicao.regime === '12x36' && !edicao.inicioCiclo) return setErro('Informe o primeiro dia de trabalho do ciclo 12x36.');
    const t = { ...edicao, nome, funcao: edicao.funcao.trim(), intervalo: Number(edicao.intervalo) || 0 };
    atualizar((s) => ({
      trabalhadores: s.trabalhadores.some((x) => x.id === t.id) ? s.trabalhadores.map((x) => (x.id === t.id ? t : x)) : [...s.trabalhadores, t],
    }));
    setEdicao(null);
    setAviso('Trabalhador salvo.');
    return undefined;
  };

  const removerVarios = (ids) => {
    const set = new Set(ids);
    atualizar((s) => ({
      trabalhadores: s.trabalhadores.filter((x) => !set.has(x.id)),
      escalas: s.escalas.map((e) => {
        const celulas = { ...(e.celulas || {}) };
        ids.forEach((id) => delete celulas[id]);
        return { ...e, trabalhadorIds: (e.trabalhadorIds || []).filter((id) => !set.has(id)), celulas };
      }),
    }));
    setMarcados(new Set());
  };
  const alternarMarcado = (id) => setMarcados((m) => { const n = new Set(m); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const todosMarcados = lista.length > 0 && lista.every((t) => marcados.has(t.id));
  const marcarTodos = () => setMarcados(todosMarcados ? new Set() : new Set(lista.map((t) => t.id)));
  const marcadosVisiveis = lista.filter((t) => marcados.has(t.id));
  const excluirMarcados = () => {
    const n = marcadosVisiveis.length;
    if (!n) return;
    const nomes = marcadosVisiveis.slice(0, 5).map((t) => t.nome).join(', ') + (n > 5 ? ` e mais ${n - 5}` : '');
    if (!window.confirm(`Excluir ${n} trabalhador(es)? ${nomes}.\n\nEles serão removidos também das escalas. Esta ação não pode ser desfeita (faça um backup antes, se quiser).`)) return;
    removerVarios(marcadosVisiveis.map((t) => t.id));
    setAviso(`${n} trabalhador(es) excluído(s).`);
  };
  const excluirTodos = () => {
    const todos = estado.trabalhadores.filter((t) => t.empresaId === empresa.id);
    if (!todos.length) return;
    const resp = window.prompt(`Excluir TODOS os ${todos.length} trabalhadores de ${empresa.nomeFantasia}? Eles serão removidos também das escalas e isto não pode ser desfeito.\n\nPara confirmar, digite EXCLUIR:`);
    if ((resp || '').trim().toUpperCase() !== 'EXCLUIR') return;
    removerVarios(todos.map((t) => t.id));
    setAviso(`${todos.length} trabalhador(es) excluído(s).`);
  };

  const excluir = (t) => {
    if (!window.confirm(`Excluir ${t.nome}? Ele será removido também das escalas.`)) return;
    atualizar((s) => ({
      trabalhadores: s.trabalhadores.filter((x) => x.id !== t.id),
      escalas: s.escalas.map((e) => ({ ...e, trabalhadorIds: (e.trabalhadorIds || []).filter((id) => id !== t.id) })),
    }));
  };

  return (
    <section className={embutido ? 'bloco' : ''}>
      <div className="pagina-topo">
        <div>
          {embutido ? <h2>Trabalhadores ({estado.trabalhadores.filter((t) => t.empresaId === empresa.id).length})</h2> : <h1>Trabalhadores</h1>}
          <p className="sub">{embutido ? 'Cadastro, função, setor e jornada.' : `${empresa.nomeFantasia}: cadastro, função, setor e jornada.`}</p>
        </div>
        <div className="acoes-equipe">
          <button className="btn btn-sec" onClick={() => setImportando(true)}>
            <Icone nome="pasta" /> Importar planilha
          </button>
          <button className="btn btn-primario" onClick={() => { setErro(''); setEdicao(novoTrabalhador(empresa.id, filtro && filtro !== 'sem' ? filtro : null)); }}>
            <Icone nome="mais2" /> Inserir trabalhador
          </button>
        </div>
      </div>

      <div className="filtros">
        <input type="search" placeholder="Buscar por nome ou função" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar" />
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por setor">
          <option value="">Todos os setores</option>
          {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          <option value="sem">Sem setor</option>
        </select>
      </div>

      {lista.length === 0 ? (
        <Vazio titulo="Nenhum trabalhador encontrado" texto="Cadastre os trabalhadores com nome completo, função e jornada." />
      ) : (
        <>
        <div className="barra-selecao">
          <label className="check"><input type="checkbox" checked={todosMarcados} onChange={marcarTodos} /> Marcar todos{busca || filtro ? ' (da lista filtrada)' : ''}</label>
          <span className="sub">{marcadosVisiveis.length ? `${marcadosVisiveis.length} marcado(s)` : 'Marque para excluir vários de uma vez'}</span>
          <button className="btn btn-sec btn-peq perigo" onClick={excluirMarcados} disabled={!marcadosVisiveis.length}><Icone nome="lixo" tamanho={16} /> Excluir marcados</button>
          <button className="btn btn-sec btn-peq perigo" onClick={excluirTodos}><Icone nome="lixo" tamanho={16} /> Excluir todos</button>
        </div>
        <ul className="lista-trab">
          {lista.map((t) => (
            <li key={t.id} className={`${t.ativo ? '' : 'inativo'}${marcados.has(t.id) ? ' marcado' : ''}`}>
              <input type="checkbox" className="marca-trab" checked={marcados.has(t.id)} onChange={() => alternarMarcado(t.id)} aria-label={`Marcar ${t.nome}`} />
              <div className="trab-info">
                <strong>{t.nome}</strong>
                <span>{t.funcao}{t.setorId ? ` · ${setores.find((s) => s.id === t.setorId)?.nome || ''}` : ''}{t.ativo ? '' : ' · inativo'}</span>
                <small>{resumoJornada(t)}</small>
              </div>
              <div className="cartao-acoes">
                <button className="btn btn-sec btn-peq" aria-label={`Editar ${t.nome}`} onClick={() => { setErro(''); setEdicao({ ...t, folgas: [...(t.folgas || [])] }); }}><Icone nome="editar" tamanho={16} /> <span>Editar</span></button>
                <button className="btn btn-sec btn-peq perigo" aria-label={`Excluir ${t.nome}`} onClick={() => excluir(t)}><Icone nome="lixo" tamanho={16} /> <span>Excluir</span></button>
              </div>
            </li>
          ))}
        </ul>
        </>
      )}

      <ImportarTrabalhadores aberto={importando} aoFechar={() => setImportando(false)} estado={estado} atualizar={atualizar} empresa={empresa} setAviso={setAviso} />

      <Modal
        titulo={estado.trabalhadores.some((x) => x.id === edicao?.id) ? 'Editar trabalhador' : 'Inserir trabalhador'}
        aberto={Boolean(edicao)}
        aoFechar={() => setEdicao(null)}
        rodape={<><button className="btn btn-sec" onClick={() => setEdicao(null)}>Cancelar</button><button className="btn btn-primario" onClick={salvar}>Salvar</button></>}
      >
        {edicao ? (
          <div className="grade-form">
            <Campo rotulo="Nome completo *" largo>
              <input value={edicao.nome} onChange={(e) => setEdicao({ ...edicao, nome: e.target.value })} autoFocus />
            </Campo>
            <Campo rotulo="Função ou cargo *">
              <input value={edicao.funcao} onChange={(e) => setEdicao({ ...edicao, funcao: e.target.value })} />
            </Campo>
            <Campo rotulo="Sexo" dica={edicao.sexo === 'F' ? 'Aplica as regras do trabalho da mulher (CLT, arts. 372 a 401), como o revezamento quinzenal do domingo.' : 'Usado para aplicar as regras do trabalho da mulher (CLT).'}>
              <select value={edicao.sexo || ''} onChange={(e) => setEdicao({ ...edicao, sexo: e.target.value || null })}>
                <option value="">Não informado</option>
                <option value="F">Feminino</option>
                <option value="M">Masculino</option>
              </select>
            </Campo>
            {edicao.sexo === 'F' ? (
              <Campo rotulo="Amamentação até" dica="Data em que o filho completa 6 meses. Lembra os 2 descansos de 30 min por jornada (art. 396 da CLT). Deixe vazio se não se aplica.">
                <input type="date" value={edicao.amamentacaoAte || ''} onChange={(e) => setEdicao({ ...edicao, amamentacaoAte: e.target.value || null })} />
              </Campo>
            ) : null}
            <Campo rotulo="Setor ou equipe">
              <select value={edicao.setorId || ''} onChange={(e) => setEdicao({ ...edicao, setorId: e.target.value || null })}>
                <option value="">Sem setor</option>
                {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
            </Campo>
            <div className="campo campo-largo">
              <span className="campo-rotulo">Regime de jornada (escala)</span>
              <div className="botoes-regime" role="radiogroup" aria-label="Regime de jornada">
                {Object.entries(REGIMES).map(([k, r]) => (
                  <button type="button" key={k} role="radio" aria-checked={edicao.regime === k}
                    className={`botao-regime${edicao.regime === k ? ' ativo' : ''}`} onClick={() => mudarRegime(k)}>
                    <strong>{r.nome === 'Jornada de 6 horas' ? '6 horas' : r.nome}</strong>
                    <small>{k === '12x36' ? '12h trabalho / 36h descanso' : k === '5x2' ? '5 dias / 2 folgas' : k === '6x1' ? '6 dias / 1 folga' : k === '6h' ? '36h semanais' : 'livre'}</small>
                  </button>
                ))}
              </div>
              <span className="campo-dica">{REGIMES[edicao.regime].descricao}</span>
            </div>
            <Campo rotulo="Entrada *"><input type="time" value={edicao.entrada} onChange={(e) => setEdicao({ ...edicao, entrada: e.target.value })} /></Campo>
            <Campo rotulo="Saída *"><input type="time" value={edicao.saida} onChange={(e) => setEdicao({ ...edicao, saida: e.target.value })} /></Campo>
            <Campo rotulo="Intervalo (minutos)" dica="Descontado do cálculo das horas trabalhadas.">
              <input type="number" min="0" max="240" step="5" value={edicao.intervalo} onChange={(e) => setEdicao({ ...edicao, intervalo: e.target.value })} />
            </Campo>
            <Campo rotulo="Situação">
              <select value={edicao.ativo ? 's' : 'n'} onChange={(e) => setEdicao({ ...edicao, ativo: e.target.value === 's' })}>
                <option value="s">Ativo</option>
                <option value="n">Inativo (não entra em novas escalas)</option>
              </select>
            </Campo>
            {edicao.regime === '12x36' ? (
              <Campo rotulo="Primeiro dia de trabalho do ciclo *" largo dica="A partir desta data o sistema alterna trabalho e descanso.">
                <input type="date" value={edicao.inicioCiclo || ''} onChange={(e) => setEdicao({ ...edicao, inicioCiclo: e.target.value })} />
              </Campo>
            ) : (
              <div className="campo campo-largo">
                <span className="campo-rotulo">Dias de folga semanal</span>
                <div className="dias-semana">
                  <button type="button" className={`chip${!edicao.folgas.length ? ' ativo' : ''}`} aria-pressed={!edicao.folgas.length} onClick={() => setEdicao({ ...edicao, folgas: [] })}>
                    Automática
                  </button>
                  {ORDEM_SEMANA.map((d) => (
                    <button type="button" key={d} className={`chip${edicao.folgas.includes(d) ? ' ativo' : ''}`} aria-pressed={edicao.folgas.includes(d)} onClick={() => alternarFolga(d)}>
                      {DIAS_SEMANA[d]}
                    </button>
                  ))}
                </div>
                {!edicao.folgas.length ? (
                  <div className="folga-auto">
                    <span className="campo-dica">Nenhum dia marcado: ao gerar a escala, o sistema escolhe as folgas automaticamente (sem 7 dias seguidos de trabalho, com rodízio de domingos e cobertura equilibrada).</span>
                    <label className="campo-inline">Folgas por semana
                      <select value={folgasPorSemana(edicao)} onChange={(e) => setEdicao({ ...edicao, folgasSemana: Number(e.target.value) })}>
                        <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
                      </select>
                    </label>
                  </div>
                ) : <span className="campo-dica">Desmarque todos os dias (ou toque em "Automática") para o sistema escolher as folgas.</span>}
              </div>
            )}
            {erro ? <p className="nota nota-erro campo-largo">{erro}</p> : null}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
