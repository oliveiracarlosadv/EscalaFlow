// Estrutura do aplicativo: barra superior fixa, navegação lateral (computador)
// ou inferior (celular) e área de conteúdo com rolagem própria.
import { Suspense, useEffect, useState } from 'react';
import ProtecaoErro, { lazyComRecarga } from './components/ProtecaoErro.jsx';
import { useStore } from './lib/store.js';
import { Icone, useAviso } from './components/ui.jsx';
import { GuiaInstalacao, useInstalacao } from './components/Instalar.jsx';
import Inicio from './pages/Inicio.jsx';
import Empresa from './pages/Empresa.jsx';
import Escalas from './pages/Escalas.jsx';
import EditorEscala from './pages/EditorEscala.jsx';
import Backup from './pages/Backup.jsx';
import Manual from './pages/Manual.jsx';
import Sobre from './pages/Sobre.jsx';
import Configuracoes from './pages/Configuracoes.jsx';
import Mais from './pages/Mais.jsx';
import Perfil, { iniciais } from './pages/Perfil.jsx';
import Novidades from './components/Novidades.jsx';
import Diretorio from './pages/Diretorio.jsx';
import LembreteBackup from './components/LembreteBackup.jsx';
import BoasVindasDiretorio from './components/BoasVindasDiretorio.jsx';

// O módulo de PDF/planilhas é carregado sob demanda (abre mais rápido no celular).
const Visualizar = lazyComRecarga(() => import('./pages/Visualizar.jsx'));
const Relatorio = lazyComRecarga(() => import('./pages/Relatorio.jsx'));

const NAV = [
  { rota: 'inicio', rotulo: 'Início', icone: 'inicio' },
  { rota: 'empresa', rotulo: 'Empresas', icone: 'empresa' },
  { rota: 'escalas', rotulo: 'Escalas', icone: 'escala' },
];
const NAV_SECUNDARIA = [
  { rota: 'perfil', rotulo: 'Perfil do Gestor', icone: 'perfil' },
  { rota: 'diretorio', rotulo: 'Diretório', icone: 'pasta' },
  { rota: 'backup', rotulo: 'Backup', icone: 'backup' },
  { rota: 'configuracoes', rotulo: 'Configurações', icone: 'config' },
  { rota: 'manual', rotulo: 'Manual', icone: 'manual' },
  { rota: 'sobre', rotulo: 'Sobre', icone: 'sobre' },
];

function lerRota() {
  const partes = (window.location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
  return { pagina: partes[0], id: partes[1], sub: partes[2] };
}

export default function App() {
  const store = useStore();
  const [rota, setRota] = useState(lerRota);
  const [guiaAberto, setGuiaAberto] = useState(false);
  const [novidadesAbertas, setNovidadesAbertas] = useState(false);
  const [boasVindasAberta, setBoasVindasAberta] = useState(false);
  const [aviso, setAviso] = useAviso();
  const instalacao = useInstalacao();
  const { estado, atualizar } = store;

  useEffect(() => {
    const f = () => {
      setRota(lerRota());
      document.querySelector('.conteudo')?.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  const empresa = estado.empresas.find((e) => e.id === estado.empresaAtivaId) || null;
  const ctx = { ...store, empresa, setAviso, abrirInstalacao: () => setGuiaAberto(true), instalacao };

  let pagina;
  switch (rota.pagina) {
    case 'empresa': pagina = <Empresa {...ctx} empresaId={rota.id} />; break;
    case 'equipe': pagina = <Empresa {...ctx} empresaId={estado.empresaAtivaId || undefined} />; break; // endereço antigo
    case 'escalas':
      if (rota.id && rota.sub === 'visualizar') pagina = <Visualizar {...ctx} escalaId={rota.id} />;
      else if (rota.id && rota.sub === 'relatorio') pagina = <Relatorio {...ctx} escalaId={rota.id} />;
      else if (rota.id === 'empresa') pagina = <Escalas {...ctx} empresaId={rota.sub} />;
      else if (rota.id) pagina = <EditorEscala {...ctx} escalaId={rota.id} />;
      else pagina = <Escalas {...ctx} />;
      break;
    case 'backup': pagina = <Backup {...ctx} />; break;
    case 'manual': pagina = <Manual {...ctx} />; break;
    case 'sobre': pagina = <Sobre {...ctx} />; break;
    case 'configuracoes': pagina = <Configuracoes {...ctx} />; break;
    case 'perfil': pagina = <Perfil {...ctx} />; break;
    case 'diretorio': pagina = <Diretorio {...ctx} />; break;
    case 'mais': pagina = <Mais {...ctx} itens={NAV_SECUNDARIA} />; break;
    default: pagina = <Inicio {...ctx} />;
  }

  const ativa = (r) => rota.pagina === r || (r === 'empresa' && rota.pagina === 'equipe') || (r === 'mais' && ['backup', 'manual', 'sobre', 'mais', 'perfil', 'diretorio', 'configuracoes'].includes(rota.pagina));

  return (
    <div className="app">
      <header className="topo">
        <a href="#/inicio" className="marca" aria-label="EscalaFlow — início">
          <img src="./icon.svg" alt="" width="32" height="32" />
          <span><strong>EscalaFlow</strong><small>Gestão inteligente de jornadas</small></span>
        </a>
        <div className="topo-acoes">
          {estado.empresas.length > 0 ? (
            <select
              className="seletor-empresa"
              aria-label="Empresa ativa"
              value={estado.empresaAtivaId || ''}
              onChange={(e) => atualizar(() => ({ empresaAtivaId: e.target.value }))}
            >
              {estado.empresas.map((e) => <option key={e.id} value={e.id}>{e.nomeFantasia || 'Sem nome'}</option>)}
            </select>
          ) : null}
          {!instalacao.instalado ? (
            <button className="btn btn-instalar" onClick={() => setGuiaAberto(true)} aria-label="Instalar app">
              <Icone nome="instalar" tamanho={18} /><span>Instalar app</span>
            </button>
          ) : null}
          <a href="#/perfil" className={`botao-perfil${rota.pagina === 'perfil' ? ' ativo' : ''}`} aria-label="Perfil do Gestor" title="Perfil do Gestor">
            {estado.perfil?.logo
              ? <img className="avatar avatar-img" src={estado.perfil.logo} alt="" />
              : <span className="avatar">{estado.perfil?.nome ? iniciais(estado.perfil.nome) : <Icone nome="perfil" tamanho={18} />}</span>}
            <span className="botao-perfil-texto">{estado.perfil?.nome ? estado.perfil.nome.split(' ')[0] : 'Perfil do Gestor'}</span>
          </a>
        </div>
      </header>

      <nav className="lateral" aria-label="Navegação principal">
        {[...NAV, ...NAV_SECUNDARIA].map((n) => (
          <a key={n.rota} href={`#/${n.rota}`} className={ativa(n.rota) ? 'ativo' : ''}>
            <Icone nome={n.icone} /> {n.rotulo}
          </a>
        ))}
        <button className="lateral-instalar" onClick={() => setGuiaAberto(true)}>
          <Icone nome="instalar" /> Instalar app
        </button>
      </nav>

      <main className="conteudo">
        {store.erroGravacao ? <div className="nota nota-erro">{store.erroGravacao}</div> : null}
        <ProtecaoErro key={rota.pagina + (rota.id || '')}>
          <Suspense fallback={<p className="sub">Carregando…</p>}>{pagina}</Suspense>
        </ProtecaoErro>
      </main>

      <nav className="inferior" aria-label="Navegação">
        {[...NAV, { rota: 'mais', rotulo: 'Mais', icone: 'mais' }].map((n) => (
          <a key={n.rota} href={`#/${n.rota}`} className={ativa(n.rota) ? 'ativo' : ''}>
            <Icone nome={n.icone} /><span>{n.curto || n.rotulo}</span>
          </a>
        ))}
      </nav>

      <GuiaInstalacao aberto={guiaAberto} aoFechar={() => setGuiaAberto(false)} instalacao={instalacao} />
      <Novidades temDados={estado.empresas.length > 0 || Boolean(estado.perfil)} aoMudar={setNovidadesAbertas} />
      <BoasVindasDiretorio bloqueado={novidadesAbertas} aoMudar={setBoasVindasAberta} />
      <LembreteBackup estado={estado} setAviso={setAviso} bloqueado={novidadesAbertas || boasVindasAberta} />
      {aviso ? <div className="toast" role="status">{aviso}</div> : null}
    </div>
  );
}
