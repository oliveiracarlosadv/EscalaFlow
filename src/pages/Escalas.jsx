// Lista de escalas e criação de nova escala mensal.
import { useState } from 'react';
import { proximoNumeroEscala, uid } from '../lib/store.js';
import { gerarEscala } from '../lib/motor.js';
import { MESES, formatBr, hojeIso } from '../lib/dates.js';
import { ir } from '../lib/rotas.js';
import { ESQUEMAS } from '../lib/codes.js';
import { Campo, Icone, Modal, Vazio } from '../components/ui.jsx';

export const ORDENACOES = { escala: 'Ordem de inclusão', nome: 'Nome (A–Z)', setor: 'Setor e nome' };
export const SEM_SETOR = 'sem';

const porNome = (a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR', { sensitivity: 'base' });

/**
 * Trabalhadores da escala, na ordem escolhida (escala.ordenacao).
 * Com setorId, só os daquele setor ('sem' = sem setor). Vale para tela, PDF, planilhas e relatório.
 */
export function trabalhadoresDaEscala(estado, escala, { setorId } = {}) {
  let lista = (escala.trabalhadorIds || [])
    .map((id) => estado.trabalhadores.find((t) => t.id === id))
    .filter(Boolean);
  if (setorId) lista = lista.filter((t) => (setorId === SEM_SETOR ? !t.setorId : t.setorId === setorId));
  const ordem = escala.ordenacao || 'escala';
  if (ordem === 'nome') lista = [...lista].sort(porNome);
  if (ordem === 'setor') {
    const nomeS = (t) => estado.setores.find((s) => s.id === t.setorId)?.nome || '\uffff';
    lista = [...lista].sort((a, b) => nomeS(a).localeCompare(nomeS(b), 'pt-BR', { sensitivity: 'base' }) || porNome(a, b));
  }
  return lista;
}

/** Setores presentes entre os trabalhadores da escala (para filtrar e exportar por setor). */
export function setoresDaEscala(estado, escala) {
  const todos = trabalhadoresDaEscala(estado, { ...escala, ordenacao: 'escala' });
  const ids = [...new Set(todos.map((t) => t.setorId || SEM_SETOR))];
  return ids
    .map((id) => ({ id, nome: id === SEM_SETOR ? 'Sem setor' : estado.setores.find((s) => s.id === id)?.nome || 'Setor removido' }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Grava no cadastro os ciclos 12x36 ajustados pelo gerador (para os próximos meses seguirem iguais). */
export function aplicarAjustesCiclo(s, ajustes) {
  if (!ajustes?.length) return s.trabalhadores;
  const mapa = Object.fromEntries(ajustes.map((a) => [a.id, a.inicioCiclo]));
  return s.trabalhadores.map((t) => (mapa[t.id] ? { ...t, inicioCiclo: mapa[t.id] } : t));
}
export const textoAjustesCiclo = (ajustes) => (ajustes?.length
  ? ` Ciclos 12x36 alternados para não deixar dia descoberto: ${ajustes.map((a) => a.nome.split(' ')[0]).join(', ')}.`
  : '');

export function nomeSetor(estado, setorId) {
  return setorId ? estado.setores.find((s) => s.id === setorId)?.nome || 'Setor removido' : 'Todos os setores';
}

export default function Escalas({ estado, atualizar, empresa: empresaAtiva, setAviso, empresaId }) {
  const empresa = empresaId ? estado.empresas.find((e) => e.id === empresaId) || null : null;
  const hoje = new Date();
  const proximo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
  const [nova, setNova] = useState(null);
  const [erro, setErro] = useState('');

  if (!estado.empresas.length) {
    return <Vazio titulo="Cadastre uma empresa primeiro" texto="As escalas pertencem a uma empresa." acao={<a className="btn btn-primario" href="#/empresa">Ir para Empresas</a>} />;
  }

  // ---------- 1º passo: escolher a empresa ----------
  if (!empresa) {
    const abrir = (e) => {
      if (e.id !== estado.empresaAtivaId) atualizar(() => ({ empresaAtivaId: e.id }));
      ir(`escalas/empresa/${e.id}`);
    };
    return (
      <section>
        <div className="pagina-topo">
          <div>
            <h1>Escalas</h1>
            <p className="sub">Escolha a empresa para ver e criar as escalas.</p>
          </div>
        </div>
        <div className="cartoes">
          {estado.empresas.map((e) => {
            const lista = estado.escalas.filter((x) => x.empresaId === e.id);
            const ultima = [...lista].sort((a, b) => (b.ano - a.ano) || (b.mes - a.mes))[0];
            return (
              <button key={e.id} type="button" className={`cartao cartao-empresa cartao-clicavel${e.id === empresaAtiva?.id ? ' selecionado' : ''}`} onClick={() => abrir(e)}>
                <div className="cartao-logo">{e.logo ? <img src={e.logo} alt="" /> : <span>{(e.nomeFantasia || '?')[0]}</span>}</div>
                <div className="cartao-info">
                  <strong>{e.nomeFantasia}</strong>
                  <small><Icone nome="escala" tamanho={14} /> {lista.length} escala(s)</small>
                  <small>{ultima ? `Última: ${MESES[ultima.mes - 1]}/${ultima.ano}` : 'Nenhuma escala ainda'}</small>
                </div>
                <div className="cartao-acoes"><span className="abrir-seta">Ver escalas ›</span></div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  const setores = estado.setores.filter((s) => s.empresaId === empresa.id);
  const escalas = estado.escalas
    .filter((e) => e.empresaId === empresa.id)
    .sort((a, b) => (b.ano - a.ano) || (b.mes - a.mes) || b.numero.localeCompare(a.numero));

  const abrirNova = () => {
    setErro('');
    setNova({ mes: proximo.getMonth() + 1, ano: proximo.getFullYear(), setorId: '', responsavel: empresa.responsavel || estado.perfil?.nome || '', ciencia: true, marcarFeriados: true, esquema: 'suave' });
  };

  const criar = () => {
    const trabalhadores = estado.trabalhadores
      .filter((t) => t.empresaId === empresa.id && t.ativo && (!nova.setorId || t.setorId === nova.setorId))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    if (!trabalhadores.length) {
      setErro('Não há trabalhadores ativos para o setor escolhido.');
      return;
    }
    const escala = {
      id: uid(),
      empresaId: empresa.id,
      numero: proximoNumeroEscala(estado.escalas, empresa.id, nova.ano, nova.mes),
      ano: Number(nova.ano),
      mes: Number(nova.mes),
      setorId: nova.setorId || null,
      responsavel: nova.responsavel,
      ciencia: nova.ciencia,
      papel: 'A4',
      esquema: nova.esquema,
      criadaEm: hojeIso(),
      trabalhadorIds: trabalhadores.map((t) => t.id),
      celulas: {},
    };
    const ajustes = [];
    escala.celulas = gerarEscala(escala, trabalhadores, { marcarFeriados: nova.marcarFeriados, funcionamento: empresa.diasFuncionamento, ajustes });
    atualizar((s) => ({ escalas: [...s.escalas, escala], trabalhadores: aplicarAjustesCiclo(s, ajustes) }));
    setNova(null);
    setAviso(`Escala ${escala.numero} criada.${textoAjustesCiclo(ajustes)}`);
    ir(`escalas/${escala.id}`);
  };

  const excluir = (e) => {
    if (!window.confirm(`Excluir a escala ${e.numero}? Esta ação não pode ser desfeita.`)) return;
    atualizar((s) => ({ escalas: s.escalas.filter((x) => x.id !== e.id) }));
  };

  const duplicar = (e) => {
    const prox = e.mes === 12 ? { mes: 1, ano: e.ano + 1 } : { mes: e.mes + 1, ano: e.ano };
    const trabalhadores = trabalhadoresDaEscala(estado, e).filter((t) => t.ativo);
    const copia = { ...e, ...prox, id: uid(), numero: proximoNumeroEscala(estado.escalas, empresa.id, prox.ano, prox.mes), criadaEm: hojeIso(), trabalhadorIds: trabalhadores.map((t) => t.id), celulas: {} };
    const ajustes = [];
    copia.celulas = gerarEscala(copia, trabalhadores, { funcionamento: empresa.diasFuncionamento, ajustes });
    atualizar((s) => ({ escalas: [...s.escalas, copia], trabalhadores: aplicarAjustesCiclo(s, ajustes) }));
    setAviso(`Escala ${copia.numero} criada para ${MESES[prox.mes - 1]}/${prox.ano}.${textoAjustesCiclo(ajustes)}`);
  };

  return (
    <section>
      <a href="#/escalas" className="voltar"><Icone nome="voltar" tamanho={18} /> Empresas</a>
      <div className="pagina-topo">
        <div>
          <h1>Escalas de {empresa.nomeFantasia}</h1>
          <p className="sub">Escalas mensais da empresa.</p>
        </div>
        <button className="btn btn-primario" onClick={abrirNova}><Icone nome="mais2" /> Nova escala</button>
      </div>

      {escalas.length === 0 ? (
        <Vazio titulo="Nenhuma escala criada" texto="Crie uma escala mensal: o sistema distribui trabalho e folgas conforme o regime de cada trabalhador." />
      ) : (
        <ul className="lista-escalas">
          {escalas.map((e) => (
            <li key={e.id}>
              <a href={`#/escalas/${e.id}`} className="escala-link">
                <span className="escala-mes">{MESES[e.mes - 1].slice(0, 3).toUpperCase()}<small>{e.ano}</small></span>
                <span className="escala-info">
                  <strong>{nomeSetor(estado, e.setorId)}</strong>
                  <small>Nº {e.numero} · {(e.trabalhadorIds || []).length} trabalhador(es) · criada em {formatBr(e.criadaEm)}</small>
                </span>
              </a>
              <div className="cartao-acoes">
                <a className="btn btn-primario" href={`#/escalas/${e.id}`} aria-label={`Editar escala ${e.numero}`}><Icone nome="editar" tamanho={18} /> <span>Editar</span></a>
                <a className="btn btn-sec" href={`#/escalas/${e.id}/relatorio`} aria-label={`Relatório de horas da escala ${e.numero}`}><Icone nome="relatorio" tamanho={18} /> <span className="so-largo">Relatório</span></a>
                <a className="btn btn-sec" href={`#/escalas/${e.id}/visualizar`}><Icone nome="pdf" tamanho={18} /> <span className="so-largo">Visualizar</span></a>
                <button className="btn btn-sec" onClick={() => duplicar(e)} title="Criar a escala do mês seguinte com os mesmos trabalhadores"><span>Próximo mês</span></button>
                <button className="btn-icone perigo" aria-label={`Excluir escala ${e.numero}`} onClick={() => excluir(e)}><Icone nome="lixo" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        titulo="Nova escala"
        aberto={Boolean(nova)}
        aoFechar={() => setNova(null)}
        rodape={<><button className="btn btn-sec" onClick={() => setNova(null)}>Cancelar</button><button className="btn btn-primario" onClick={criar}>Criar e montar</button></>}
      >
        {nova ? (
          <div className="grade-form">
            <Campo rotulo="Mês">
              <select value={nova.mes} onChange={(e) => setNova({ ...nova, mes: Number(e.target.value) })}>
                {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Ano">
              <input type="number" min="2000" max="2100" value={nova.ano} onChange={(e) => setNova({ ...nova, ano: Number(e.target.value) })} />
            </Campo>
            <Campo rotulo="Setor ou equipe" largo dica="Somente trabalhadores ativos do setor entram na escala.">
              <select value={nova.setorId} onChange={(e) => setNova({ ...nova, setorId: e.target.value })}>
                <option value="">Todos os setores</option>
                {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
              </select>
            </Campo>
            <Campo rotulo="Responsável pela elaboração" largo>
              <input value={nova.responsavel} onChange={(e) => setNova({ ...nova, responsavel: e.target.value })} />
            </Campo>
            <Campo rotulo="Esquema de cores" largo dica={ESQUEMAS[nova.esquema].descricao}>
              <select value={nova.esquema} onChange={(e) => setNova({ ...nova, esquema: e.target.value })}>
                {Object.entries(ESQUEMAS).map(([k, v]) => <option key={k} value={k}>{v.nome}</option>)}
              </select>
            </Campo>
            <label className="check campo-largo">
              <input type="checkbox" checked={nova.marcarFeriados} onChange={(e) => setNova({ ...nova, marcarFeriados: e.target.checked })} />
              Marcar feriados nacionais como FERIADO (exceto 12x36)
            </label>
            <label className="check campo-largo">
              <input type="checkbox" checked={nova.ciencia} onChange={(e) => setNova({ ...nova, ciencia: e.target.checked })} />
              Incluir coluna de ciência/assinatura dos trabalhadores
            </label>
            {erro ? <p className="nota nota-erro campo-largo">{erro}</p> : null}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
