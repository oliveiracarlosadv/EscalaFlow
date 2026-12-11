// Cadastro de empresas (multiempresa) e de setores/equipes.
import { useState } from 'react';
import Equipe from './Equipe.jsx';
import { uid } from '../lib/store.js';
import { Campo, Icone, Modal, Vazio } from '../components/ui.jsx';

export function mascaraCnpj(v) {
  const d = v.replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

/** Lê a logomarca, reduz para no máximo 480 px e devolve data URL PNG + dimensões. */
export function lerLogo(arquivo) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg)$/.test(arquivo.type)) {
      reject(new Error('Use uma imagem PNG ou JPG.'));
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
      const img = new Image();
      img.onload = () => {
        const escala = Math.min(1, 480 / Math.max(img.width, img.height));
        const w = Math.round(img.width * escala);
        const h = Math.round(img.height * escala);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve({ logo: c.toDataURL('image/png'), logoLargura: w, logoAltura: h });
      };
      img.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

const EMPRESA_VAZIA = { nomeFantasia: '', razaoSocial: '', cnpj: '', responsavel: '', logo: null, diasFuncionamento: [1, 2, 3, 4, 5, 6, 0] };
const SEMANA = [1, 2, 3, 4, 5, 6, 0];
const NOME_DIA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const diasFuncionamento = (e) => (e?.diasFuncionamento?.length ? e.diasFuncionamento : SEMANA);
export function resumoFuncionamento(e) {
  const d = diasFuncionamento(e);
  if (d.length === 7) return 'Funciona todos os dias';
  return `Funciona: ${SEMANA.filter((x) => d.includes(x)).map((x) => NOME_DIA[x].slice(0, 3)).join(', ')}`;
}

export default function Empresa(props) {
  const { estado, atualizar, empresa: empresaAtiva, setAviso, empresaId } = props;
  // Painel aberto: a empresa clicada na lista (rota #/empresa/<id>).
  const empresa = empresaId ? estado.empresas.find((e) => e.id === empresaId) || null : empresaAtiva;
  const [edicao, setEdicao] = useState(null);
  const [erro, setErro] = useState('');
  const [novoSetor, setNovoSetor] = useState('');
  const setores = estado.setores.filter((s) => s.empresaId === empresa?.id);

  const salvar = () => {
    if (!edicao.nomeFantasia.trim()) {
      setErro('Informe o nome fantasia.');
      return;
    }
    if (edicao.diasFuncionamento && !edicao.diasFuncionamento.length) {
      setErro('Marque ao menos um dia de funcionamento.');
      return;
    }
    atualizar((s) => {
      const existe = s.empresas.some((e) => e.id === edicao.id);
      const empresas = existe ? s.empresas.map((e) => (e.id === edicao.id ? edicao : e)) : [...s.empresas, edicao];
      return { empresas, empresaAtivaId: edicao.id };
    });
    const nova = !estado.empresas.some((e) => e.id === edicao.id);
    setEdicao(null);
    setAviso('Empresa salva.');
    if (nova) window.location.hash = `#/empresa/${edicao.id}`;
  };

  const excluir = (e) => {
    if (!window.confirm(`Excluir a empresa "${e.nomeFantasia}" com seus setores, trabalhadores e escalas? Esta ação não pode ser desfeita.`)) return;
    atualizar((s) => {
      const empresas = s.empresas.filter((x) => x.id !== e.id);
      return {
        empresas,
        setores: s.setores.filter((x) => x.empresaId !== e.id),
        trabalhadores: s.trabalhadores.filter((x) => x.empresaId !== e.id),
        escalas: s.escalas.filter((x) => x.empresaId !== e.id),
        empresaAtivaId: s.empresaAtivaId === e.id ? empresas[0]?.id || null : s.empresaAtivaId,
      };
    });
    if (empresaId) window.location.hash = '#/empresa';
  };

  const addSetor = (ev) => {
    ev.preventDefault();
    const nome = novoSetor.trim();
    if (!nome || !empresa) return;
    atualizar((s) => ({ setores: [...s.setores, { id: uid(), empresaId: empresa.id, nome }] }));
    setNovoSetor('');
  };

  const removerSetor = (setor) => {
    const emUso = estado.trabalhadores.some((t) => t.setorId === setor.id);
    if (emUso && !window.confirm(`Há trabalhadores no setor "${setor.nome}". Eles ficarão sem setor. Continuar?`)) return;
    atualizar((s) => ({
      setores: s.setores.filter((x) => x.id !== setor.id),
      trabalhadores: s.trabalhadores.map((t) => (t.setorId === setor.id ? { ...t, setorId: null } : t)),
    }));
  };

  const modal = (
    <Modal
        titulo={estado.empresas.some((e) => e.id === edicao?.id) ? 'Editar empresa' : 'Nova empresa'}
        aberto={Boolean(edicao)}
        aoFechar={() => setEdicao(null)}
        rodape={<><button className="btn btn-sec" onClick={() => setEdicao(null)}>Cancelar</button><button className="btn btn-primario" onClick={salvar}>Salvar</button></>}
      >
        {edicao ? (
          <div className="grade-form">
            <Campo rotulo="Nome fantasia *" largo>
              <input value={edicao.nomeFantasia} onChange={(e) => setEdicao({ ...edicao, nomeFantasia: e.target.value })} autoFocus />
            </Campo>
            <Campo rotulo="Razão social" largo>
              <input value={edicao.razaoSocial} onChange={(e) => setEdicao({ ...edicao, razaoSocial: e.target.value })} />
            </Campo>
            <Campo rotulo="CNPJ">
              <input inputMode="numeric" value={edicao.cnpj} onChange={(e) => setEdicao({ ...edicao, cnpj: mascaraCnpj(e.target.value) })} placeholder="00.000.000/0000-00" />
            </Campo>
            <Campo rotulo="Responsável pela elaboração" dica="Sugerido em novas escalas.">
              <input value={edicao.responsavel} onChange={(e) => setEdicao({ ...edicao, responsavel: e.target.value })} />
            </Campo>
            <div className="campo campo-largo">
              <span className="campo-rotulo">Dias de funcionamento *</span>
              <div className="caixas-dias">
                <label className="caixa-dia caixa-todos">
                  <input type="checkbox" checked={diasFuncionamento(edicao).length === 7}
                    onChange={(e) => setEdicao({ ...edicao, diasFuncionamento: e.target.checked ? [...SEMANA] : [] })} />
                  Todos os dias
                </label>
                {SEMANA.map((d) => {
                  const marcados = edicao.diasFuncionamento || SEMANA;
                  return (
                    <label key={d} className={`caixa-dia${marcados.includes(d) ? ' ativo' : ''}`}>
                      <input type="checkbox" checked={marcados.includes(d)}
                        onChange={() => setEdicao({ ...edicao, diasFuncionamento: marcados.includes(d) ? marcados.filter((x) => x !== d) : [...marcados, d] })} />
                      {NOME_DIA[d]}
                    </label>
                  );
                })}
              </div>
              <span className="campo-dica">Nos dias em que a empresa não funciona, ninguém é escalado e a folga automática aproveita esses dias.</span>
            </div>
            <Campo rotulo="Logomarca (PNG ou JPG)" largo>
              <div className="logo-upload">
                {edicao.logo ? <img src={edicao.logo} alt="Logomarca" /> : <span className="sub">Sem logomarca</span>}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try { setEdicao({ ...edicao, ...(await lerLogo(f)) }); setErro(''); } catch (err) { setErro(err.message); }
                  }}
                />
                {edicao.logo ? <button className="btn btn-sec" type="button" onClick={() => setEdicao({ ...edicao, logo: null })}>Remover</button> : null}
              </div>
            </Campo>
            {erro ? <p className="nota nota-erro campo-largo">{erro}</p> : null}
          </div>
        ) : null}
      </Modal>
  );

  const abrir = (e) => {
    if (e.id !== estado.empresaAtivaId) atualizar(() => ({ empresaAtivaId: e.id }));
    window.location.hash = `#/empresa/${e.id}`;
  };
  const qtdTrab = (id) => estado.trabalhadores.filter((t) => t.empresaId === id).length;

  // ---------- Painel da empresa: dados, setores e trabalhadores ----------
  if (empresaId) {
    if (!empresa) return <Vazio titulo="Empresa não encontrada" texto="" acao={<a className="btn btn-primario" href="#/empresa">Voltar às empresas</a>} />;
    return (
      <section>
        <a href="#/empresa" className="voltar"><Icone nome="voltar" tamanho={18} /> Empresas</a>
        <div className="painel-empresa">
          <div className="cartao-logo">{empresa.logo ? <img src={empresa.logo} alt="" /> : <span>{(empresa.nomeFantasia || '?')[0]}</span>}</div>
          <div className="cartao-info">
            <h1>{empresa.nomeFantasia}</h1>
            <small>{empresa.razaoSocial || 'Razão social não informada'} · {empresa.cnpj ? `CNPJ ${empresa.cnpj}` : 'CNPJ não informado'}</small>
            <small>{resumoFuncionamento(empresa)}</small>
          </div>
          <div className="cartao-acoes">
            <a className="btn btn-primario" href={`#/escalas/empresa/${empresa.id}`}><Icone nome="escala" tamanho={18} /> Ver escalas</a>
            <button className="btn btn-sec" onClick={() => { setErro(''); setEdicao({ ...empresa }); }}><Icone nome="editar" tamanho={18} /> Editar empresa</button>
            <button className="btn-icone perigo" aria-label="Excluir empresa" title="Excluir empresa" onClick={() => excluir(empresa)}><Icone nome="lixo" /></button>
          </div>
        </div>

        <Equipe {...props} empresa={empresa} embutido />

        <div className="bloco">
          <h2>Setores e equipes</h2>
          <form className="linha-form" onSubmit={addSetor}>
            <input value={novoSetor} onChange={(e) => setNovoSetor(e.target.value)} placeholder="Ex.: Atendimento, Cozinha, Enfermagem" aria-label="Nome do setor" />
            <button className="btn btn-primario" type="submit">Adicionar</button>
          </form>
          {setores.length ? (
            <ul className="lista-simples">
              {setores.map((s) => (
                <li key={s.id}>
                  <span>{s.nome}</span>
                  <small>{estado.trabalhadores.filter((t) => t.setorId === s.id).length} trabalhador(es)</small>
                  <button className="btn-icone perigo" aria-label={`Remover ${s.nome}`} onClick={() => removerSetor(s)}><Icone nome="lixo" /></button>
                </li>
              ))}
            </ul>
          ) : <p className="sub">Nenhum setor cadastrado. Setores são opcionais.</p>}
        </div>
        {modal}
      </section>
    );
  }

  // ---------- Lista de empresas (cada cartão abre o painel) ----------
  return (
    <section>
      <div className="pagina-topo">
        <div>
          <h1>Empresas</h1>
          <p className="sub">Toque em uma empresa para ver os dados, os setores e os trabalhadores.</p>
        </div>
        <button className="btn btn-primario" onClick={() => { setErro(''); setEdicao({ ...EMPRESA_VAZIA, id: uid() }); }}>
          <Icone nome="mais2" /> Nova empresa
        </button>
      </div>

      {estado.empresas.length === 0 ? (
        <Vazio titulo="Nenhuma empresa cadastrada" texto="Cadastre a primeira empresa para começar a montar escalas." />
      ) : (
        <div className="cartoes">
          {estado.empresas.map((e) => (
            <button key={e.id} type="button" className={`cartao cartao-empresa cartao-clicavel${e.id === empresaAtiva?.id ? ' selecionado' : ''}`} onClick={() => abrir(e)}>
              <div className="cartao-logo">{e.logo ? <img src={e.logo} alt="" /> : <span>{(e.nomeFantasia || '?')[0]}</span>}</div>
              <div className="cartao-info">
                <strong>{e.nomeFantasia}</strong>
                <small>{e.cnpj ? `CNPJ ${e.cnpj}` : 'CNPJ não informado'}</small>
                <small><Icone nome="equipe" tamanho={14} /> {qtdTrab(e.id)} trabalhador(es)</small>
              </div>
              <div className="cartao-acoes">
                {e.id === empresaAtiva?.id ? <span className="selo">Ativa</span> : null}
                <span className="abrir-seta">Abrir ›</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {modal}
    </section>
  );
}
