// Perfil do Gestor: quem elabora as escalas, pessoa (trabalhador) ou empresa.
// Os dados ficam só neste aparelho e entram no backup.
import { useState } from 'react';
import { Campo, Icone } from '../components/ui.jsx';
import { lerLogo, mascaraCnpj } from './Empresa.jsx';

export const iniciais = (nome = '') =>
  nome.trim().split(/\s+/).filter(Boolean).map((p) => p[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase() || '?';

export function mascaraCpf(v) {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

export function mascaraTelefone(v) {
  const d = String(v).replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const VAZIO = { tipo: 'pessoa', nome: '', documento: '', email: '', telefone: '', endereco: '', logo: null, cargo: '' };

export default function Perfil({ estado, atualizar, setAviso }) {
  const salvo = { ...VAZIO, ...(estado.perfil || {}) };
  const [p, setP] = useState(salvo);
  const [erro, setErro] = useState('');
  const mudou = JSON.stringify(p) !== JSON.stringify(salvo);
  const empresa = p.tipo === 'empresa';

  const docDigitos = p.documento.replace(/\D/g, '');
  const docIncompleto = docDigitos.length > 0 && docDigitos.length !== (empresa ? 14 : 11);
  const emailInvalido = p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email);

  const trocarTipo = (tipo) => setP({ ...p, tipo, documento: '' });

  const escolherLogo = async (arquivo) => {
    setErro('');
    try {
      const { logo } = await lerLogo(arquivo);
      setP((x) => ({ ...x, logo }));
    } catch (e) {
      setErro(e.message);
    }
  };

  const salvar = (e) => {
    e.preventDefault();
    if (p.nome.trim().split(/\s+/).length < 2) return setErro(empresa ? 'Informe o nome completo (razão social) da empresa.' : 'Informe o nome completo (nome e sobrenome).');
    if (docIncompleto) return setErro(empresa ? 'O CNPJ deve ter 14 dígitos.' : 'O CPF deve ter 11 dígitos.');
    if (emailInvalido) return setErro('E-mail inválido.');
    setErro('');
    const limpo = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
    atualizar(() => ({ perfil: limpo }));
    setAviso('Perfil do Gestor salvo.');
  };

  return (
    <section>
      <h1>Perfil do Gestor</h1>
      <p className="sub">Quem elabora as escalas: uma pessoa (trabalhador) ou uma empresa. Os dados ficam somente neste aparelho e entram no backup.</p>

      <form className="bloco perfil" onSubmit={salvar} noValidate>
        <div className="perfil-topo">
          {p.logo
            ? <img className="avatar avatar-grande avatar-img" src={p.logo} alt="Logo do gestor" />
            : <span className="avatar avatar-grande" aria-hidden="true">{iniciais(p.nome)}</span>}
          <div>
            <strong>{p.nome || (empresa ? 'Nome da empresa' : 'Seu nome')}</strong>
            <span className="sub">{p.documento ? `${empresa ? 'CNPJ' : 'CPF'} ${p.documento}` : empresa ? 'Empresa' : 'Pessoa (trabalhador)'}</span>
          </div>
        </div>

        <div className="seletor-tipo" role="radiogroup" aria-label="Tipo de gestor">
          <button type="button" role="radio" aria-checked={!empresa} className={`chip ${!empresa ? 'ativo' : ''}`} onClick={() => trocarTipo('pessoa')}>Pessoa (trabalhador)</button>
          <button type="button" role="radio" aria-checked={empresa} className={`chip ${empresa ? 'ativo' : ''}`} onClick={() => trocarTipo('empresa')}>Empresa</button>
        </div>

        <div className="grade-form">
          <Campo rotulo={empresa ? 'Nome completo (razão social)' : 'Nome completo'} dica="Sugerido como responsável pela elaboração nas novas escalas." largo>
            <input value={p.nome} onChange={(e) => setP({ ...p, nome: e.target.value })} autoComplete={empresa ? 'organization' : 'name'} placeholder={empresa ? 'Ex.: Mercado Bom Preço Ltda.' : 'Ex.: Ana Paula Ferreira'} />
          </Campo>
          <Campo rotulo={empresa ? 'CNPJ' : 'CPF'} dica={docIncompleto ? (empresa ? 'O CNPJ tem 14 dígitos.' : 'O CPF tem 11 dígitos.') : null}>
            <input inputMode="numeric" value={p.documento} onChange={(e) => setP({ ...p, documento: empresa ? mascaraCnpj(e.target.value) : mascaraCpf(e.target.value) })} placeholder={empresa ? '00.000.000/0000-00' : '000.000.000-00'} />
          </Campo>
          {!empresa && (
            <Campo rotulo="Cargo ou função">
              <input value={p.cargo} onChange={(e) => setP({ ...p, cargo: e.target.value })} placeholder="Ex.: Gerente de RH" />
            </Campo>
          )}
          <Campo rotulo="E-mail" dica={emailInvalido ? 'Confira o e-mail.' : null}>
            <input type="email" value={p.email} onChange={(e) => setP({ ...p, email: e.target.value })} autoComplete="email" placeholder="nome@exemplo.com.br" />
          </Campo>
          <Campo rotulo="Telefone">
            <input type="tel" inputMode="tel" value={p.telefone} onChange={(e) => setP({ ...p, telefone: mascaraTelefone(e.target.value) })} autoComplete="tel" placeholder="(91) 99999-9999" />
          </Campo>
          <Campo rotulo="Endereço" largo>
            <input value={p.endereco} onChange={(e) => setP({ ...p, endereco: e.target.value })} autoComplete="street-address" placeholder="Rua, número, bairro, cidade/UF, CEP" />
          </Campo>
          <Campo rotulo="Logo ou foto" dica="PNG ou JPG; é reduzida automaticamente." largo>
            <div className="linha-logo">
              <input type="file" accept="image/png,image/jpeg" onChange={(e) => e.target.files?.[0] && escolherLogo(e.target.files[0])} />
              {p.logo ? <button type="button" className="btn btn-sec" onClick={() => setP({ ...p, logo: null })}>Remover</button> : null}
            </div>
          </Campo>
        </div>

        {erro ? <p className="nota nota-erro">{erro}</p> : null}
        <div className="acoes-form">
          <button className="btn btn-primario" type="submit" disabled={!mudou}><Icone nome="ok" tamanho={18} /> Salvar perfil</button>
        </div>
      </form>

      <div className="bloco aviso-aparelhos">
        <h2>Usar no computador e no celular</h2>
        <p>Para ter este perfil e todas as escalas iguais em outro aparelho, faça um <a href="#/backup">backup</a> aqui e restaure no outro.</p>
      </div>
    </section>
  );
}
