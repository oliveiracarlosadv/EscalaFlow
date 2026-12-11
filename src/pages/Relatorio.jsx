// Relatório de horas da escala: por semana e no mês, com marcação de faltas.
import { useMemo, useState } from 'react';
import { DIAS_SEMANA, MESES, formatBr, hojeIso } from '../lib/dates.js';
import { calcularRelatorio, descreverFaltas, fmtHoras, proximaFalta, TIPOS_FALTA } from '../lib/relatorio.js';
import { NIVEIS_PADRAO, caminhoEscala, salvarArquivo } from '../lib/diretorio.js';
import { Icone, Vazio } from '../components/ui.jsx';
import { nomeSetor, setoresDaEscala, trabalhadoresDaEscala } from './Escalas.jsx';

export default function Relatorio({ estado, atualizar, escalaId, setAviso }) {
  const escala = estado.escalas.find((e) => e.id === escalaId);
  const empresa = estado.empresas.find((e) => e.id === escala?.empresaId);
  const [faltasAbertas, setFaltasAbertas] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [setorFiltro, setSetorFiltro] = useState('');

  const trabalhadores = useMemo(() => (escala ? trabalhadoresDaEscala(estado, escala, { setorId: setorFiltro || undefined }) : []), [estado, escala, setorFiltro]);
  const rel = useMemo(() => (escala ? calcularRelatorio(escala, trabalhadores) : null), [escala, trabalhadores]);

  if (!escala || !empresa) return <Vazio titulo="Escala não encontrada" texto="" acao={<a className="btn btn-primario" href="#/escalas">Voltar</a>} />;

  const setoresEscala = setoresDaEscala(estado, escala);
  const setor = setorFiltro ? setoresEscala.find((s) => s.id === setorFiltro)?.nome || nomeSetor(estado, escala.setorId) : nomeSetor(estado, escala.setorId);
  const titulo = `${MESES[escala.mes - 1]} de ${escala.ano}`;

  const alternarFalta = (tid, iso) => {
    atualizar((s) => ({
      escalas: s.escalas.map((e) => {
        if (e.id !== escala.id) return e;
        const faltas = { ...(e.faltas || {}) };
        const linha = { ...(faltas[tid] || {}) };
        const novo = proximaFalta(linha[iso]);
        if (novo) linha[iso] = novo; else delete linha[iso];
        faltas[tid] = linha;
        return { ...e, faltas };
      }),
    }));
  };

  const exportarXlsx = async () => {
    setExportando(true);
    try {
      const { gerarRelatorioXlsx } = await import('../export/relatorioXlsx.js');
      const blob = await gerarRelatorioXlsx({ rel, empresa, escala, setor, emissao: hojeIso() });
      const subpastas = caminhoEscala(estado.diretorio?.niveis || NIVEIS_PADRAO, { cliente: empresa.nomeFantasia || empresa.razaoSocial, rotina: setor, ano: escala.ano, mes: escala.mes });
      const r = await salvarArquivo('documentos', subpastas, `Relatorio_horas_${escala.numero}_${MESES[escala.mes - 1]}_${escala.ano}${setorFiltro ? `_${setor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_')}` : ''}.xlsx`, blob);
      setAviso(r.gravado ? `Relatório salvo em ${r.local}.` : 'Relatório (XLSX) gerado.');
    } catch (e) {
      setAviso(`Falha ao exportar: ${e.message}`);
    } finally {
      setExportando(false);
    }
  };

  const imprimir = () => {
    document.body.classList.add('imprimindo-relatorio');
    const fim = () => { document.body.classList.remove('imprimindo-relatorio'); window.removeEventListener('afterprint', fim); };
    window.addEventListener('afterprint', fim);
    window.print();
    setTimeout(fim, 1500);
  };

  const { semanas, linhas, totais, dias } = rel;

  return (
    <section className="relatorio">
      <a href={`#/escalas/${escala.id}`} className="voltar sem-impressao"><Icone nome="voltar" tamanho={18} /> Editar escala</a>
      <div className="pagina-topo">
        <div>
          <h1>Relatório de horas</h1>
          <p className="sub">{empresa.nomeFantasia} · {titulo} · {setor} · Nº {escala.numero}</p>
        </div>
        <div className="opcoes-doc sem-impressao">
          {setoresEscala.length > 1 ? (
            <select className="seletor-cores" aria-label="Setor" value={setorFiltro} onChange={(e) => setSetorFiltro(e.target.value)}>
              <option value="">Setor: todos</option>
              {setoresEscala.map((s) => <option key={s.id} value={s.id}>Setor: {s.nome}</option>)}
            </select>
          ) : null}
          <button className="btn btn-sec" onClick={() => setFaltasAbertas((v) => !v)}><Icone nome="editar" tamanho={18} /> {faltasAbertas ? 'Fechar faltas' : 'Marcar faltas'}</button>
          <button className="btn btn-sec" onClick={imprimir}><Icone nome="pdf" tamanho={18} /> Imprimir / PDF</button>
          <button className="btn btn-primario" onClick={exportarXlsx} disabled={exportando}><Icone nome="backup" tamanho={18} /> {exportando ? 'Gerando…' : 'Exportar Excel'}</button>
        </div>
      </div>

      <div className="numeros">
        <div><strong>{fmtHoras(totais.previstoMes)}</strong><span>horas escaladas no mês</span></div>
        <div><strong>{fmtHoras(totais.realizadoMes)}</strong><span>horas trabalhadas (sem faltas)</span></div>
        <div><strong>{totais.faltasF + totais.faltasJ}</strong><span>falta(s) · {totais.faltasJ} justificada(s)</span></div>
      </div>

      {faltasAbertas ? (
        <div className="bloco sem-impressao">
          <h2>Faltas do mês</h2>
          <p className="sub">Toque no dia de trabalho para marcar: <span className="falta-ex">F</span> falta → <span className="falta-ex j">J</span> falta justificada → desmarcar. Dias de folga ficam bloqueados. As faltas são descontadas das horas trabalhadas.</p>
          <div className="tabela-rolagem">
            <table className="grade-faltas">
              <thead>
                <tr>
                  <th className="col-nome">Trabalhador</th>
                  {dias.map((d) => <th key={d.iso}><span>{DIAS_SEMANA[d.semana].slice(0, 1)}</span>{String(d.dia).padStart(2, '0')}</th>)}
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => {
                  const t = l.trabalhador;
                  const cel = escala.celulas?.[t.id] || {};
                  const faltas = escala.faltas?.[t.id] || {};
                  return (
                    <tr key={t.id}>
                      <th className="col-nome">{t.nome}</th>
                      {dias.map((d) => {
                        const trabalha = cel[d.iso]?.tipo === 'TRABALHO';
                        const f = trabalha ? faltas[d.iso] : null;
                        return (
                          <td key={d.iso}>
                            {trabalha ? (
                              <button type="button" className={`dia-falta${f ? ` marcado ${f === 'J' ? 'j' : ''}` : ''}`}
                                aria-label={`${t.nome}, ${formatBr(d.iso)}: ${f ? TIPOS_FALTA[f].rotulo : 'presente'}`}
                                onClick={() => alternarFalta(t.id, d.iso)}>{f || '·'}</button>
                            ) : <span className="dia-off" title={cel[d.iso]?.tipo || ''}>–</span>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="bloco">
        <h2>Horas por trabalhador</h2>
        <div className="tabela-rolagem">
          <table className="tabela-relatorio">
            <thead>
              <tr>
                <th className="col-nome">Trabalhador</th>
                {semanas.map((s) => <th key={s.numero}>{s.rotulo}<small>{s.periodo}</small></th>)}
                <th>Total no mês<small>escalado</small></th>
                <th>Dias<small>de trabalho</small></th>
                <th>Faltas<small>F / J</small></th>
                <th>Horas<small>trabalhadas</small></th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.trabalhador.id}>
                  <th className="col-nome">{l.trabalhador.nome}<small>{l.trabalhador.funcao}{l.dataFaltas.length ? ` · faltas: ${descreverFaltas(l)}` : ''}</small></th>
                  {l.previstoSemana.map((m, k) => <td key={k} className={m > 44 * 60 ? 'acima' : ''}>{fmtHoras(m)}</td>)}
                  <td className="forte">{fmtHoras(l.previstoMes)}</td>
                  <td>{l.diasTrabalho}</td>
                  <td className={l.faltas.F + l.faltas.J ? 'com-falta' : ''}>{l.faltas.F} / {l.faltas.J}</td>
                  <td className="forte">{fmtHoras(l.realizadoMes)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th className="col-nome">Total ({linhas.length})</th>
                {totais.previstoSemana.map((m, k) => <td key={k}>{fmtHoras(m)}</td>)}
                <td>{fmtHoras(totais.previstoMes)}</td>
                <td>{totais.diasTrabalho}</td>
                <td>{totais.faltasF} / {totais.faltasJ}</td>
                <td>{fmtHoras(totais.realizadoMes)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="sub">Horas descontado o intervalo. Semanas de segunda a domingo, dentro do mês. Em vermelho: semana acima de 44h. "Horas trabalhadas" = escalado − faltas (justificadas ou não).</p>
      </div>
    </section>
  );
}
