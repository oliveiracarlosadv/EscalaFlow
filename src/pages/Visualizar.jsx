// Visualização prévia (o próprio PDF, renderizado) e exportação: PDF, impressão, XLSX e ODS.
import { useEffect, useMemo, useRef, useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import EscalaPDF from '../pdf/EscalaPDF.jsx';
import { diagramar } from '../lib/diagramacao.js';
import { MESES, hojeIso } from '../lib/dates.js';
import { ESQUEMAS } from '../lib/codes.js';
import { listarNotas } from '../lib/notas.js';
import { gerarXlsx } from '../export/xlsx.js';
import { gerarOds } from '../export/ods.js';
import { Icone, Vazio } from '../components/ui.jsx';
import { NIVEIS_PADRAO, caminhoEscala, salvarArquivo } from '../lib/diretorio.js';
import { ORDENACOES, nomeSetor, setoresDaEscala, trabalhadoresDaEscala } from './Escalas.jsx';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
// Garante que o worker do pdf.js entre no cache offline.
if (import.meta.env.PROD) fetch(workerUrl).catch(() => {});

const NIVEIS = ['horários em uma linha', 'horários em duas linhas', 'modo compacto com coluna HORÁRIO'];

export default function Visualizar({ estado, atualizar, empresa, escalaId, setAviso }) {
  const escala = estado.escalas.find((e) => e.id === escalaId);
  const canvasRef = useRef(null);
  const [blob, setBlob] = useState(null);
  const [gerando, setGerando] = useState(true);
  const [erro, setErro] = useState('');
  const [zoom, setZoom] = useState(1);
  const [setorExp, setSetorExp] = useState(''); // '' = todos; exporta só um setor quando escolhido
  const emissao = hojeIso();

  const dados = useMemo(() => {
    if (!escala || !empresa) return null;
    const trabalhadores = trabalhadoresDaEscala(estado, escala, { setorId: setorExp || undefined });
    const notas = listarNotas(escala, trabalhadores);
    const resultado = diagramar({ escala, trabalhadores, setores: estado.setores, papel: escala.papel || 'A4', ciencia: Boolean(escala.ciencia), notas: notas.lista });
    const setorNome = setorExp ? setoresDaEscala(estado, escala).find((s) => s.id === setorExp)?.nome || nomeSetor(estado, escala.setorId) : nomeSetor(estado, escala.setorId);
    return { empresa, setorNome, escala, resultado, emissao, trabalhadores, notas };
  }, [estado, escala, empresa, emissao, setorExp]);

  // Gera o PDF e desenha a página na tela (a prévia é o próprio arquivo).
  useEffect(() => {
    if (!dados) return undefined;
    let cancelado = false;
    setGerando(true);
    setErro('');
    (async () => {
      try {
        const b = await pdf(<EscalaPDF {...dados} />).toBlob();
        if (cancelado) return;
        setBlob(b);
        const doc = await pdfjs.getDocument({ data: await b.arrayBuffer() }).promise;
        const pagina = await doc.getPage(1);
        const canvas = canvasRef.current;
        if (!canvas || cancelado) return;
        const larguraTela = canvas.parentElement.clientWidth - 28; // descontar o padding da moldura
        const base = pagina.getViewport({ scale: 1 });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const escalaVisual = Math.max((larguraTela * zoom) / base.width, 0.3);
        const vp = pagina.getViewport({ scale: escalaVisual * dpr * 1.5 });
        canvas.width = vp.width;
        canvas.height = vp.height;
        canvas.style.width = `${base.width * escalaVisual}px`;
        canvas.style.height = `${base.height * escalaVisual}px`;
        await pagina.render({ canvasContext: canvas.getContext('2d'), viewport: vp, canvas }).promise;
      } catch (e) {
        if (!cancelado) setErro(`Falha ao gerar o documento: ${e.message}`);
      } finally {
        if (!cancelado) setGerando(false);
      }
    })();
    return () => { cancelado = true; };
  }, [dados, zoom]);

  if (!escala) return <Vazio titulo="Escala não encontrada" texto="" acao={<a className="btn btn-primario" href="#/escalas">Voltar</a>} />;
  if (!empresa) return null;

  const { resultado } = dados;
  const setoresEscala = setoresDaEscala(estado, escala);
  const sufixoSetor = setorExp ? `_${dados.setorNome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_')}` : '';
  const nomeArquivo = `Escala_${escala.numero}_${MESES[escala.mes - 1]}_${escala.ano}${sufixoSetor}`;
  const mudarPapel = (papel) => atualizar((s) => ({ escalas: s.escalas.map((e) => (e.id === escala.id ? { ...e, papel } : e)) }));

  const imprimir = () => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const celular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (celular) {
      // No celular, o PDF abre no visualizador do sistema, que oferece a impressão.
      window.open(url, '_blank');
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    iframe.src = url;
    iframe.onload = () => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch {
        window.open(url, '_blank');
      }
      setTimeout(() => { iframe.remove(); URL.revokeObjectURL(url); }, 60000);
    };
    document.body.appendChild(iframe);
  };

  const exportar = async (tipo) => {
    try {
      const arquivo = tipo === 'pdf' ? blob : tipo === 'xlsx' ? await gerarXlsx(dados) : await gerarOds(dados);
      const subpastas = caminhoEscala(estado.diretorio?.niveis || NIVEIS_PADRAO, {
        cliente: empresa.nomeFantasia || empresa.razaoSocial, rotina: dados.setorNome, ano: escala.ano, mes: escala.mes,
      });
      const r = await salvarArquivo('documentos', subpastas, `${nomeArquivo}.${tipo}`, arquivo);
      setAviso(r.gravado ? `${tipo.toUpperCase()} salvo em ${r.local}.` : `Arquivo ${tipo.toUpperCase()} gerado.`);
    } catch (e) {
      setErro(`Falha ao exportar: ${e.message}`);
    }
  };

  const { layout } = resultado;

  return (
    <section className="visualizar">
      <div className="pagina-topo">
        <div>
          <a href={`#/escalas/${escala.id}`} className="voltar"><Icone nome="voltar" tamanho={18} /> Editar escala</a>
          <h1>Visualização prévia</h1>
          <p className="sub">Papel {layout.pagina.nome} paisagem · página única · fonte {layout.fontes.nome.toString().replace('.', ',')} pt nos nomes · {NIVEIS[layout.nivel]}</p>
        </div>
        <div className="opcoes-doc">
        <select className="seletor-cores" aria-label="Ordem dos trabalhadores" value={escala.ordenacao || 'escala'} onChange={(e) => atualizar((s) => ({ escalas: s.escalas.map((x) => (x.id === escala.id ? { ...x, ordenacao: e.target.value } : x)) }))}>
          {Object.entries(ORDENACOES).map(([k, v]) => <option key={k} value={k}>Ordem: {v}</option>)}
        </select>
        {setoresEscala.length > 1 ? (
          <select className="seletor-cores" aria-label="Setor a exportar" value={setorExp} onChange={(e) => setSetorExp(e.target.value)}>
            <option value="">Setor: todos</option>
            {setoresEscala.map((s) => <option key={s.id} value={s.id}>Setor: {s.nome}</option>)}
          </select>
        ) : null}
        <select className="seletor-cores" aria-label="Esquema de cores" value={escala.esquema || 'suave'} onChange={(e) => atualizar((s) => ({ escalas: s.escalas.map((x) => (x.id === escala.id ? { ...x, esquema: e.target.value } : x)) }))}>
          {Object.entries(ESQUEMAS).map(([k, v]) => <option key={k} value={k}>Cores: {v.nome}</option>)}
        </select>
        <div className="seg" role="radiogroup" aria-label="Papel">
          {['A4', 'A3'].map((p) => (
            <button key={p} role="radio" aria-checked={(escala.papel || 'A4') === p} className={(escala.papel || 'A4') === p ? 'ativo' : ''} onClick={() => mudarPapel(p)}>{p}</button>
          ))}
        </div>
        </div>
      </div>

      {!resultado.cabe ? (
        <div className="nota nota-aviso">
          <Icone nome="alerta" />
          <div>
            <strong>{resultado.aviso}</strong>
            {resultado.sugestaoA3 ? <div><button className="btn btn-primario" onClick={() => mudarPapel('A3')}>Usar A3 em paisagem</button></div> : null}
          </div>
        </div>
      ) : null}
      {erro ? <div className="nota nota-erro">{erro}</div> : null}

      <div className="acoes-export">
        <button className="btn btn-primario" disabled={!blob || gerando} onClick={() => exportar('pdf')}><Icone nome="pdf" tamanho={18} /> Baixar PDF</button>
        <button className="btn btn-sec" disabled={!blob || gerando} onClick={imprimir}><Icone nome="imprimir" tamanho={18} /> Imprimir</button>
        <button className="btn btn-sec" disabled={gerando} onClick={() => exportar('xlsx')}>Excel (XLSX)</button>
        <button className="btn btn-sec" disabled={gerando} onClick={() => exportar('ods')}>LibreOffice (ODS)</button>
        <button className="btn btn-sec" onClick={() => setZoom(zoom === 1 ? 2.5 : 1)} aria-pressed={zoom !== 1}>{zoom === 1 ? 'Ampliar prévia' : 'Ajustar à tela'}</button>
      </div>

      <div className={`folha-wrap${gerando ? ' carregando' : ''}`}>
        <canvas ref={canvasRef} className="folha" aria-label="Prévia da escala em PDF" />
        {gerando ? <div className="carregando-msg">Gerando documento…</div> : null}
      </div>
    </section>
  );
}
