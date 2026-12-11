// Importa trabalhadores de uma planilha (XLSX/CSV) para a empresa, com conferência antes de gravar.
import { useState } from 'react';
import { Icone, Modal } from './ui.jsx';
import { uid } from '../lib/store.js';
import { hojeIso, DIAS_SEMANA } from '../lib/dates.js';
import { REGIMES } from '../lib/codes.js';
import { gerarModeloXlsx, interpretarPlanilha, lerArquivoPlanilha } from '../lib/importacao.js';
import { salvarArquivo } from '../lib/diretorio.js';

const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0];

export default function ImportarTrabalhadores({ aberto, aoFechar, estado, atualizar, empresa, setAviso }) {
  const [resultado, setResultado] = useState(null); // { itens, setoresNovos, arquivo }
  const [erro, setErro] = useState('');
  const [lendo, setLendo] = useState(false);
  const [atualizarExistentes, setAtualizarExistentes] = useState(true);

  const setores = estado.setores.filter((s) => s.empresaId === empresa.id);
  const existentes = estado.trabalhadores.filter((t) => t.empresaId === empresa.id);

  const fechar = () => { setResultado(null); setErro(''); aoFechar(); };

  const baixarModelo = async () => {
    try {
      const blob = await gerarModeloXlsx({ empresa, setores });
      const r = await salvarArquivo('documentos', [empresa.nomeFantasia || empresa.razaoSocial], `Modelo_trabalhadores_${(empresa.nomeFantasia || 'empresa').replace(/[^\wÀ-ú-]+/g, '_')}.xlsx`, blob);
      setAviso(r.gravado ? `Modelo salvo em ${r.local}.` : 'Modelo baixado (pasta de downloads).');
    } catch (e) {
      setErro(`Não foi possível gerar o modelo: ${e.message}`);
    }
  };

  const escolherArquivo = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    setErro('');
    setResultado(null);
    setLendo(true);
    try {
      const linhas = await lerArquivoPlanilha(arquivo);
      const r = interpretarPlanilha(linhas, { setores, existentes, hoje: hojeIso() });
      if (r.erro) setErro(r.erro); else setResultado({ ...r, arquivo: arquivo.name });
    } catch (err) {
      setErro(err.message);
    } finally {
      setLendo(false);
    }
  };

  const validos = resultado ? resultado.itens.filter((i) => !i.erros.length && (atualizarExistentes || !i.existente)) : [];
  const comErro = resultado ? resultado.itens.filter((i) => i.erros.length) : [];

  const importar = () => {
    const novosSetores = (resultado.setoresNovos || [])
      .filter((nome) => validos.some((i) => i.setorNome && i.setorNome.toLowerCase() === nome.toLowerCase()))
      .map((nome) => ({ id: uid(), empresaId: empresa.id, nome }));
    const idSetor = (item) => {
      if (!item.dados.setorId?.startsWith('novo:')) return item.dados.setorId;
      return novosSetores.find((s) => s.nome.toLowerCase() === item.setorNome.toLowerCase())?.id || null;
    };
    let novos = 0;
    let atualizados = 0;
    atualizar((s) => {
      const trabalhadores = [...s.trabalhadores];
      for (const item of validos) {
        const dados = { ...item.dados, setorId: idSetor(item) };
        if (item.existente) {
          const k = trabalhadores.findIndex((t) => t.id === item.existente.id);
          if (k >= 0) { trabalhadores[k] = { ...trabalhadores[k], ...dados, sexo: dados.sexo || trabalhadores[k].sexo, folgaAutomatica: false }; atualizados += 1; }
        } else {
          trabalhadores.push({ id: uid(), empresaId: empresa.id, ...dados });
          novos += 1;
        }
      }
      return { trabalhadores, setores: [...s.setores, ...novosSetores] };
    });
    setAviso(`Importação concluída: ${novos} novo(s), ${atualizados} atualizado(s)${novosSetores.length ? `, ${novosSetores.length} setor(es) criado(s)` : ''}.`);
    fechar();
  };

  const folgasTexto = (d) => (d.regime === '12x36' ? 'alternados' : d.folgas.length ? ORDEM_SEMANA.filter((x) => d.folgas.includes(x)).map((x) => DIAS_SEMANA[x]).join(', ') : 'automática');

  return (
    <Modal
      titulo="Importar trabalhadores de planilha"
      aberto={aberto}
      aoFechar={fechar}
      largo
      rodape={(
        <>
          <button className="btn btn-sec" onClick={fechar}>Cancelar</button>
          {resultado ? <button className="btn btn-primario" onClick={importar} disabled={!validos.length}><Icone nome="ok" tamanho={18} /> Importar {validos.length} trabalhador(es)</button> : null}
        </>
      )}
    >
      <div className="importar">
        <ol className="passos-importar">
          <li>
            <strong>Baixe o modelo</strong> e preencha uma pessoa por linha. Se a empresa já tem uma planilha, pode usá-la: basta ter uma coluna de nome (o EscalaFlow reconhece Nome, Funcionário, Cargo, Função, Setor, Departamento, Entrada, Saída, Escala…).
            <div><button className="btn btn-sec btn-peq" onClick={baixarModelo}><Icone nome="backup" tamanho={16} /> Baixar planilha modelo (.xlsx)</button></div>
          </li>
          <li>
            <strong>Escolha o arquivo</strong> (.xlsx ou .csv). Nada é gravado antes da sua conferência.
            <div>
              <label className="btn btn-primario btn-peq">
                <Icone nome="pasta" tamanho={16} /> {lendo ? 'Lendo…' : 'Escolher planilha'}
                <input type="file" accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={escolherArquivo} hidden />
              </label>
            </div>
          </li>
        </ol>

        {erro ? <p className="erro" role="alert">{erro}</p> : null}

        {resultado ? (
          <>
            <p className="resumo-importar">
              <strong>{resultado.arquivo}</strong>: {resultado.itens.length} linha(s) ·
              {' '}{resultado.itens.filter((i) => !i.erros.length && !i.existente).length} novo(s) ·
              {' '}{resultado.itens.filter((i) => !i.erros.length && i.existente).length} já cadastrado(s) ·
              {' '}<span className={comErro.length ? 'txt-perigo' : ''}>{comErro.length} com erro (não serão importados)</span>
              {resultado.setoresNovos.length ? <> · setores a criar: {resultado.setoresNovos.join(', ')}</> : null}
            </p>
            {resultado.itens.some((i) => i.existente) ? (
              <label className="check"><input type="checkbox" checked={atualizarExistentes} onChange={(e) => setAtualizarExistentes(e.target.checked)} /> Atualizar os trabalhadores já cadastrados com o mesmo nome</label>
            ) : null}
            <div className="tabela-rolagem">
              <table className="tabela-importar">
                <thead>
                  <tr><th>Linha</th><th>Nome</th><th>Função</th><th>Setor</th><th>Regime</th><th>Horário</th><th>Folgas</th><th>Situação</th></tr>
                </thead>
                <tbody>
                  {resultado.itens.map((i) => {
                    const d = i.dados;
                    const situacao = i.erros.length ? 'erro' : i.existente ? (atualizarExistentes ? 'atualizar' : 'ignorar') : 'novo';
                    return (
                      <tr key={i.linha} className={`imp-${situacao}`}>
                        <td>{i.linha}</td>
                        <td>{d.nome}{d.sexo === 'F' ? ' (F)' : ''}{d.ativo ? '' : ' · inativo'}</td>
                        <td>{d.funcao}</td>
                        <td>{i.setorNome || '—'}{d.setorId?.startsWith('novo:') ? ' (novo)' : ''}</td>
                        <td>{REGIMES[d.regime]?.nome}</td>
                        <td>{d.entrada}–{d.saida} ({d.intervalo} min)</td>
                        <td>{folgasTexto(d)}</td>
                        <td>
                          <span className={`selo-imp ${situacao}`}>{{ erro: 'Erro', atualizar: 'Atualizar', ignorar: 'Ignorar', novo: 'Novo' }[situacao]}</span>
                          {[...i.erros, ...i.avisos].length ? <small>{[...i.erros, ...i.avisos].join('; ')}</small> : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </Modal>
  );
}
