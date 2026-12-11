// Botão e guia de instalação do web app (PWA), com passo a passo por plataforma.
import { useEffect, useState } from 'react';
import { Icone, Modal } from './ui.jsx';

function detectarPlataforma() {
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'computador';
}

export function estaInstalado() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

/** Captura o evento de instalação do navegador (Chrome, Edge, Android). */
export function useInstalacao() {
  const [evento, setEvento] = useState(null);
  const [instalado, setInstalado] = useState(estaInstalado);
  useEffect(() => {
    const antes = (e) => { e.preventDefault(); setEvento(e); };
    const depois = () => { setInstalado(true); setEvento(null); };
    window.addEventListener('beforeinstallprompt', antes);
    window.addEventListener('appinstalled', depois);
    return () => {
      window.removeEventListener('beforeinstallprompt', antes);
      window.removeEventListener('appinstalled', depois);
    };
  }, []);
  const instalar = async () => {
    if (!evento) return false;
    evento.prompt();
    const { outcome } = await evento.userChoice;
    setEvento(null);
    return outcome === 'accepted';
  };
  return { podeInstalarDireto: Boolean(evento), instalar, instalado };
}

const PASSOS = {
  android: {
    titulo: 'Android (Google Chrome)',
    passos: [
      'Abra o EscalaFlow no Google Chrome.',
      'Toque no menu ⋮ (três pontos), no canto superior direito.',
      'Toque em "Instalar app" ou "Adicionar à tela inicial".',
      'Confirme em "Instalar".',
      'O ícone do EscalaFlow aparecerá na tela inicial e na gaveta de aplicativos.',
    ],
  },
  ios: {
    titulo: 'iPhone e iPad (Safari)',
    passos: [
      'Abra o EscalaFlow no Safari (no iPhone, a instalação só é possível pelo Safari).',
      'Toque no botão Compartilhar (quadrado com uma seta para cima), na barra inferior.',
      'Role as opções e toque em "Adicionar à Tela de Início".',
      'Confira o nome "EscalaFlow" e toque em "Adicionar".',
      'Abra o app pelo novo ícone na Tela de Início.',
    ],
  },
  computador: {
    titulo: 'Computador (Chrome ou Edge)',
    passos: [
      'Abra o EscalaFlow no Google Chrome ou no Microsoft Edge.',
      'Clique no ícone de instalação (monitor com seta) no lado direito da barra de endereço.',
      'Se o ícone não aparecer, abra o menu ⋮ e escolha "Transmitir, salvar e compartilhar › Instalar página como app" (Chrome) ou "Aplicativos › Instalar este site como um aplicativo" (Edge).',
      'Clique em "Instalar".',
      'O EscalaFlow abrirá em janela própria e ficará disponível no menu Iniciar, no Dock ou na área de trabalho.',
    ],
  },
};

export function GuiaInstalacao({ aberto, aoFechar, instalacao }) {
  const [plataforma, setPlataforma] = useState(detectarPlataforma);
  const [resultado, setResultado] = useState(null);
  const guia = PASSOS[plataforma];

  return (
    <Modal titulo="Instalar o EscalaFlow" aberto={aberto} aoFechar={aoFechar}>
      {instalacao.instalado ? (
        <p className="nota nota-ok"><Icone nome="ok" /> O EscalaFlow já está instalado neste aparelho.</p>
      ) : (
        <>
          <p>Instalado, o EscalaFlow abre como um aplicativo, em tela cheia, com ícone próprio e funcionando mesmo sem internet.</p>
          {instalacao.podeInstalarDireto ? (
            <button className="btn btn-primario btn-bloco" onClick={async () => setResultado(await instalacao.instalar())}>
              <Icone nome="instalar" /> Instalar agora
            </button>
          ) : null}
          {resultado === false ? <p className="nota">Instalação cancelada. Você pode tentar novamente quando quiser.</p> : null}
        </>
      )}

      <div className="abas" role="tablist">
        {Object.entries(PASSOS).map(([k, v]) => (
          <button key={k} role="tab" aria-selected={plataforma === k} className={`aba${plataforma === k ? ' ativa' : ''}`} onClick={() => setPlataforma(k)}>
            {k === 'android' ? 'Android' : k === 'ios' ? 'iPhone/iPad' : 'Computador'}
          </button>
        ))}
      </div>
      <h3 className="guia-titulo">{guia.titulo}</h3>
      <ol className="passos">
        {guia.passos.map((p, i) => <li key={i}>{p}</li>)}
      </ol>
      <p className="campo-dica">Os dados ficam guardados no próprio aparelho. Faça backups periódicos em Mais › Backup.</p>
    </Modal>
  );
}
