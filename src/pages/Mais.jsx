// Menu "Mais" (navegação do celular).
import { Icone } from '../components/ui.jsx';

export default function Mais({ itens, abrirInstalacao, instalacao }) {
  return (
    <section>
      <h1>Mais</h1>
      <ul className="menu-mais">
        {itens.map((i) => (
          <li key={i.rota}><a href={`#/${i.rota}`}><Icone nome={i.icone} /> {i.rotulo}</a></li>
        ))}
        {!instalacao.instalado ? (
          <li><button onClick={abrirInstalacao}><Icone nome="instalar" /> Instalar app</button></li>
        ) : null}
      </ul>
    </section>
  );
}
