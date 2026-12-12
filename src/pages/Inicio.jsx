// Painel inicial: situação do cadastro e próximos passos.
import { MESES } from '../lib/dates.js';
import { Icone } from '../components/ui.jsx';

export default function Inicio({ estado, empresa, abrirInstalacao, instalacao }) {
  const trabalhadores = estado.trabalhadores.filter((t) => t.empresaId === empresa?.id);
  const escalas = estado.escalas.filter((e) => e.empresaId === empresa?.id);
  const passos = [
    { feito: Boolean(empresa), texto: 'Cadastrar a empresa (nome, CNPJ e logomarca)', link: '#/empresa' },
    { feito: estado.setores.some((s) => s.empresaId === empresa?.id), texto: 'Cadastrar setores ou equipes (opcional)', link: '#/empresa', opcional: true },
    { feito: trabalhadores.length > 0, texto: 'Cadastrar trabalhadores e suas jornadas', link: estado.empresaAtivaId ? `#/empresa/${estado.empresaAtivaId}` : '#/empresa' },
    { feito: escalas.length > 0, texto: 'Criar e montar a primeira escala', link: '#/escalas' },
  ];
  // Concluídos os passos obrigatórios, o bloco sai do painel.
  const concluido = passos.every((p) => p.feito || p.opcional);
  const ultima = [...escalas].sort((a, b) => (b.ano - a.ano) || (b.mes - a.mes))[0];

  return (
    <section>
      <div className="boas-vindas">
        <img src="./icon.svg" alt="" width="56" height="56" />
        <div>
          <h1>EscalaFlow</h1>
          <p className="sub">Gestão inteligente de jornadas: monte, valide e imprima escalas de trabalho em folha única.</p>
        </div>
      </div>

      <div className="nota aviso-aparelhos" role="note">
        <Icone nome="aparelhos" />
        <div>
          <strong>Quer usar o mesmo EscalaFlow no computador e no celular?</strong>
          <p>Os dados ficam salvos em cada aparelho, separadamente. Para deixar os dois iguais, faça o <strong>backup</strong> no aparelho onde você trabalhou e <strong>restaure</strong> no outro, nos dois sentidos: do PC para o celular e do celular para o PC. Repita sempre que fizer alterações. <a href="#/backup">Ir para Backup</a></p>
        </div>
      </div>

      <div className="numeros">
        <div><strong>{estado.empresas.length}</strong><span>empresa(s)</span></div>
        <div><strong>{trabalhadores.length}</strong><span>trabalhador(es)</span></div>
        <div><strong>{escalas.length}</strong><span>escala(s)</span></div>
      </div>

      {!concluido ? (
      <div className="bloco">
        <h2>Primeiros passos</h2>
        <ol className="checklist">
          {passos.map((p, i) => (
            <li key={i} className={p.feito ? 'feito' : ''}>
              <span className="marcador">{p.feito ? <Icone nome="ok" tamanho={16} /> : i + 1}</span>
              <a href={p.link}>{p.texto}</a>
            </li>
          ))}
        </ol>
      </div>
      ) : null}

      {ultima ? (
        <div className="bloco">
          <h2>Última escala</h2>
          <p><strong>{MESES[ultima.mes - 1]} de {ultima.ano}</strong> · Nº {ultima.numero}</p>
          <div className="acoes-export">
            <a className="btn btn-sec" href={`#/escalas/${ultima.id}`}>Editar</a>
            <a className="btn btn-primario" href={`#/escalas/${ultima.id}/visualizar`}>Visualizar e exportar</a>
          </div>
        </div>
      ) : null}

      <div className="bloco bloco-links">
        <a href="#/manual"><Icone nome="manual" /> Manual do usuário</a>
        {!instalacao.instalado ? <button onClick={abrirInstalacao}><Icone nome="instalar" /> Como instalar o app</button> : null}
        <a href="#/backup"><Icone nome="backup" /> Backup dos dados</a>
      </div>
    </section>
  );
}
