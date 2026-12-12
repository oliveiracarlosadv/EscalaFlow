// Configurações do aparelho: qual IA o assistente da escala usa e o navegador.
import { useEffect, useState } from 'react';
import { lerConfig, salvarConfig, ehNuvem } from '../lib/config.js';
import InstalarIALocal from '../components/InstalarIALocal.jsx';

const OPCOES = [
  { id: 'regras', titulo: 'Sem IA (modo rápido)', texto: 'Só os comandos prontos do assistente. Nada sai do aparelho.' },
  { id: 'local', titulo: 'Qwen no computador', texto: 'Gratuita e privada: baixa a IA Qwen 2.5 uma vez (1 a 1,9 GB) e roda no próprio computador, ou usa o Ollama, se estiver instalado. Mais limitada.' },
  { id: 'llama', titulo: 'Llama (Meta) no computador', texto: 'Gratuita e privada: usa o Llama do Ollama, se estiver instalado, ou baixa o Llama 3.2 uma vez (0,9 a 1,8 GB) e roda no próprio computador. Mais limitada.' },
  { id: 'claude', titulo: 'Claude (Anthropic)', texto: 'A mais indicada para escalas: entende pedidos livres, planeja e calcula. Requer chave de API (pago por uso).' },
  { id: 'openai', titulo: 'GPT (OpenAI)', texto: 'Os modelos do ChatGPT e do Microsoft Copilot. Requer chave de API (pago por uso).' },
  { id: 'gemini', titulo: 'Gemini (Google)', texto: 'Requer chave de API do Google AI Studio (tem cota gratuita).' },
];

function instrucoesNavegador() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return 'No iPhone: Ajustes › Apps › (navegador desejado) › App de Navegador Padrão.';
  if (/Android/.test(ua)) return 'No Android: Configurações › Apps › Apps padrão › App de navegador.';
  if (/Mac/.test(ua)) return 'No Mac: menu Apple › Ajustes do Sistema › Área de Trabalho e Dock › Navegador padrão.';
  if (/Windows/.test(ua)) return 'No Windows: Configurações › Aplicativos › Aplicativos padrão › escolha o navegador › Definir padrão.';
  return 'Nas configurações do sistema, procure "navegador padrão".';
}

function navegadorAtual() {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return 'Microsoft Edge';
  if (/OPR\//.test(ua)) return 'Opera';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Google Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'desconhecido';
}

export default function Configuracoes({ setAviso }) {
  const [cfg, setCfg] = useState(lerConfig);
  const [prov, setProv] = useState(null); // módulo nuvem.js
  const [chave, setChave] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [teste, setTeste] = useState({ estado: 'parado' }); // parado | testando | ok | erro
  const [modelos, setModelos] = useState([]);
  const nuvem = ehNuvem(cfg.ia);

  useEffect(() => { import('../ia/nuvem.js').then(setProv); }, []);
  useEffect(() => {
    setChave(cfg.chaves[cfg.ia] || '');
    setTeste({ estado: 'parado' });
    setModelos(prov && cfg.ia === 'claude' ? prov.PROVEDORES.claude.modelos : []);
  }, [cfg.ia, prov]); // eslint-disable-line react-hooks/exhaustive-deps

  const gravar = (novo, msg) => {
    setCfg(novo);
    salvarConfig(novo);
    if (msg) setAviso?.(msg);
  };
  const escolher = (id) => gravar({ ...cfg, ia: id }, `Assistente: ${OPCOES.find((o) => o.id === id).titulo}.`);

  const testar = async () => {
    const k = chave.trim();
    if (!k) { setTeste({ estado: 'erro', texto: 'Cole a chave de API primeiro.' }); return; }
    setTeste({ estado: 'testando' });
    try {
      const lista = await prov.listarModelos(cfg.ia, k);
      if (!lista.length) throw new Error('A conta não tem modelos de conversa disponíveis.');
      setModelos(lista);
      const atual = cfg.modelos[cfg.ia];
      const modelo = lista.some((m) => m.id === atual) ? atual : prov.modeloSugerido(cfg.ia, lista);
      gravar({ ...cfg, chaves: { ...cfg.chaves, [cfg.ia]: k }, modelos: { ...cfg.modelos, [cfg.ia]: modelo } }, 'Chave conferida e salva neste aparelho.');
      setTeste({ estado: 'ok', texto: `Conectado. ${lista.length} modelo(s) disponível(is).` });
    } catch (e) {
      const msg = String(e?.message || e);
      setTeste({ estado: 'erro', texto: /Failed to fetch|NetworkError|Connection error/i.test(msg) ? 'Sem conexão com o provedor. Verifique a internet.' : msg });
    }
  };

  const remover = () => {
    const chaves = { ...cfg.chaves };
    delete chaves[cfg.ia];
    setChave('');
    setTeste({ estado: 'parado' });
    gravar({ ...cfg, chaves }, 'Chave removida deste aparelho.');
  };

  const p = prov?.PROVEDORES[cfg.ia];

  return (
    <section className="config">
      <h1>Configurações</h1>
      <p className="sub">Valem só para este aparelho e não entram no backup.</p>

      <div className="bloco">
        <h2>Inteligência artificial do assistente</h2>
        <p className="sub">Escolha quem entende os seus pedidos no Assistente da escala (no editor da escala). Em todos os casos, você confere as alterações antes de aplicar.</p>
        <div className="config-opcoes" role="radiogroup" aria-label="IA do assistente">
          {OPCOES.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={cfg.ia === o.id} className={`config-opcao ${cfg.ia === o.id ? 'ativo' : ''}`} onClick={() => escolher(o.id)}>
              <strong>{o.titulo}{cfg.chaves[o.id] ? <span className="config-selo">conectado</span> : null}</strong>
              <span>{o.texto}</span>
            </button>
          ))}
        </div>

        {nuvem && p && (
          <div className="config-chave">
            <h3>{p.nome}</h3>
            <ol>
              <li>Crie uma chave de API em <a href={p.site} target="_blank" rel="noreferrer">{p.siteNome}</a> (entre com a sua conta; {cfg.ia === 'gemini' ? 'há cota gratuita' : 'é preciso ter crédito na conta'}).</li>
              <li>Cole a chave abaixo e toque em <strong>Conectar</strong>.</li>
            </ol>
            <div className="config-linha">
              <input
                type={mostrar ? 'text' : 'password'}
                value={chave}
                onChange={(e) => { setChave(e.target.value); setTeste({ estado: 'parado' }); }}
                placeholder="Cole aqui a chave de API"
                autoComplete="off"
                spellCheck={false}
                aria-label={`Chave de API do ${p.curto}`}
              />
              <button type="button" className="btn btn-sec" onClick={() => setMostrar((v) => !v)}>{mostrar ? 'Ocultar' : 'Mostrar'}</button>
              <button type="button" className="btn btn-primario" onClick={testar} disabled={teste.estado === 'testando'}>{teste.estado === 'testando' ? 'Conectando…' : 'Conectar'}</button>
            </div>
            {chave && !p.formato.test(chave.trim()) && <p className="campo-dica">Essa chave não parece do {p.curto}. Confira se copiou a chave certa.</p>}
            {teste.estado === 'ok' && <p className="config-ok">✓ {teste.texto}</p>}
            {teste.estado === 'erro' && <p className="config-erro">{teste.texto}</p>}

            {(modelos.length > 0 || cfg.modelos[cfg.ia]) && (
              <label className="campo">
                <span className="campo-rotulo">Modelo</span>
                <select value={cfg.modelos[cfg.ia] || ''} onChange={(e) => gravar({ ...cfg, modelos: { ...cfg.modelos, [cfg.ia]: e.target.value } }, 'Modelo salvo.')}>
                  {!modelos.some((m) => m.id === cfg.modelos[cfg.ia]) && cfg.modelos[cfg.ia] ? <option value={cfg.modelos[cfg.ia]}>{cfg.modelos[cfg.ia]}</option> : null}
                  {cfg.ia === 'claude' && !cfg.modelos.claude ? <option value="">Claude Opus 5.5 (padrão)</option> : null}
                  {modelos.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
                </select>
              </label>
            )}
            {cfg.chaves[cfg.ia] && <p><button type="button" className="link" onClick={remover}>Remover a chave deste aparelho</button></p>}

            <div className="config-aviso">
              <strong>Privacidade:</strong> com esta opção, ao conversar com o assistente, os dados da escala aberta (nomes, setores, horários e folgas) são enviados ao {p.curto} para gerar a resposta. A chave fica guardada só neste navegador, fora do backup. Os custos de uso são cobrados pelo provedor na sua conta. Use em aparelho pessoal.
            </div>
          </div>
        )}
      </div>

      <div className="bloco">
        <h2>Instalar IAs gratuitas no computador</h2>
        <p className="sub">Qwen e Llama são gratuitos e rodam no próprio computador, sem enviar dados. Instale um e escolha "Qwen no computador" ou "Llama (Meta) no computador" acima (a escolha é feita sozinha ao instalar).</p>
        <InstalarIALocal aoInstalar={(ia, msg) => gravar({ ...lerConfig(), ia }, msg)} />
      </div>

      <div className="bloco">
        <h2>Navegador padrão</h2>
        <p>Você está usando: <strong>{navegadorAtual()}</strong>. Recomendado para o EscalaFlow: <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong> (necessários para a IA no computador e para instalar o app).</p>
        <p className="sub">Por segurança, um site não pode trocar o navegador padrão do aparelho. Para trocar: {instrucoesNavegador()} Depois, abra o EscalaFlow no navegador escolhido e, se quiser, instale o app por ele.</p>
      </div>
    </section>
  );
}
