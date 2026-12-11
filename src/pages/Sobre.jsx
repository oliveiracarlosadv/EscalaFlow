// Sobre o aplicativo e o criador (dados públicos do perfil no GitHub).
import { version } from '../../package.json';
import { HistoricoNovidades } from '../components/Novidades.jsx';

export default function Sobre() {
  return (
    <section className="sobre">
      <div className="boas-vindas">
        <img src="./icon.svg" alt="" width="64" height="64" />
        <div>
          <h1>EscalaFlow</h1>
          <p className="sub">Gestão inteligente de jornadas · versão {version}</p>
        </div>
      </div>

      <div className="bloco">
        <h2>Sobre o aplicativo</h2>
        <p>O EscalaFlow ajuda gestores e equipes de RH a montar escalas de trabalho mensais, conferir alertas da legislação trabalhista e emitir a escala em documento profissional de folha única, em PDF, Excel ou LibreOffice.</p>
        <p>Funciona no computador e no celular, pode ser instalado como aplicativo e guarda os dados somente no próprio aparelho.</p>
      </div>

      <div className="bloco criador">
        <h2>Criador</h2>
        <img src="https://github.com/oliveiracarlosadv.png?size=160" alt="Foto de Carlos A. A. Oliveira" width="80" height="80" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <div>
          <strong>Carlos Alexandre Albuquerque Oliveira</strong>
          <p><em>Fundador e responsável pelo produto da Lex Tecnologias</em></p>
          <p>Advogado autônomo em Belém (PA), à frente do escritório Carlos A. A. Oliveira – Advogados, com atuação cível e trabalhista. Especialista em Direito e Processo do Trabalho e em Direito Penal e Criminologia. Antes da advocacia, foi servidor da Polícia Civil, onde trabalhou com gestão de unidades e de equipes.</p>
          <p>O EscalaFlow une essa experiência em gestão de pessoas e em direito do trabalho a ferramentas simples, feitas para o dia a dia de quem organiza equipes.</p>
          <ul className="links-criador">
            <li><a href="https://github.com/oliveiracarlosadv" target="_blank" rel="noreferrer">GitHub: oliveiracarlosadv</a></li>
            <li><a href="https://oliveiracarlos.adv.br" target="_blank" rel="noreferrer">oliveiracarlos.adv.br</a></li>
            <li><a href="https://github.com/oliveiracarlosadv/EscalaFlow" target="_blank" rel="noreferrer">Repositório do EscalaFlow</a></li>
          </ul>
        </div>
      </div>

      <div className="bloco">
        <h2>Novidades</h2>
        <p className="sub">O EscalaFlow se atualiza sozinho sempre que é fechado e aberto de novo, com internet. Histórico de versões:</p>
        <HistoricoNovidades />
      </div>

      <div className="bloco">
        <h2>Aviso</h2>
        <p className="campo-dica">Os alertas de validação trabalhista são ferramenta de apoio e não substituem a análise jurídica do caso concreto, nem as regras de convenções e acordos coletivos aplicáveis.</p>
        <p className="campo-dica">© {new Date().getFullYear()} Lex Tecnologias · Carlos Alexandre Albuquerque Oliveira.</p>
      </div>
    </section>
  );
}
