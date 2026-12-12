// Manual do usuário dentro do aplicativo (resumo prático; versão completa em docs/MANUAL_USUARIO.md).
import { useState } from 'react';

const CAPITULOS = [
  {
    titulo: '1. Primeiros passos',
    passos: [
      'Abra o EscalaFlow no navegador ou pelo ícone do app instalado.',
      'No primeiro uso, defina as pastas do Diretório na janela de boas-vindas: como os dados ficam só no aparelho, a pasta de backup (de preferência sincronizada com a nuvem) evita perder o trabalho.',
      'Siga a lista "Primeiros passos" da tela Início: empresa, setores, trabalhadores e escala.',
      'No computador, use o menu lateral. No celular, use a barra inferior; Backup, Manual e Sobre ficam em "Mais".',
    ],
  },
  {
    titulo: '2. Instalar o aplicativo',
    passos: [
      'Toque em "Instalar app" (barra superior ou menu Mais).',
      'Se aparecer o botão "Instalar agora", toque nele e confirme.',
      'Caso contrário, escolha a aba do seu aparelho (Android, iPhone/iPad ou Computador) e siga o passo a passo exibido.',
      'Depois de instalado, o app abre em tela própria e funciona sem internet.',
    ],
  },
  {
    titulo: '3. Cadastrar a empresa',
    passos: [
      'Acesse Empresas e toque em "Nova empresa".',
      'Preencha nome fantasia (obrigatório), razão social, CNPJ e responsável pela elaboração.',
      'Marque os dias de funcionamento (ou "Todos os dias"). Nos dias em que a empresa fecha, ninguém é escalado.',
      'Envie a logomarca em PNG ou JPG; ela aparece no cabeçalho dos documentos.',
      'Toque em Salvar. O painel da empresa abre em seguida. Para voltar a ele, toque na empresa na lista de Empresas.',
    ],
  },
  {
    titulo: '4. Setores e equipes',
    passos: [
      'Em Empresas, toque na empresa e, no painel dela, em "Setores e equipes", digite o nome e toque em Adicionar.',
      'Setores são opcionais, mas permitem emitir uma escala por equipe.',
    ],
  },
  {
    titulo: '5. Cadastrar trabalhadores e jornadas',
    passos: [
      'Os trabalhadores ficam dentro da empresa: em Empresas, toque na empresa para abrir o painel dela.',
      'Toque em "Inserir trabalhador". Em cada pessoa da lista há os botões "Editar" e "Excluir".',
      'Informe o nome completo (nome e sobrenome), a função e o setor.',
      'Escolha o regime nos botões: 5x2, 6x1, 6 horas, 12x36 ou Personalizada. O sistema sugere os horários, que podem ser ajustados.',
      'O trabalhador novo já vem com a folga em "Automática": o sistema lança as folgas ao gerar a escala, com ao menos um fim de semana completo (sábado e domingo) de folga no mês.',
      'Defina entrada, saída e intervalo. Nos regimes semanais, marque os dias de folga fixos ou deixe em "Automática" (nenhum dia marcado): o sistema escolhe as folgas ao gerar a escala. No 12x36, informe o primeiro dia de trabalho do ciclo.',
      'Informe o sexo: para mulheres, o sistema aplica o revezamento quinzenal do domingo (art. 386 da CLT) e, se informado, lembra os intervalos de amamentação (art. 396).',
      'Trabalhadores inativos não entram em novas escalas.',
      'Para cadastrar muitos de uma vez, toque em "Importar planilha": baixe o modelo ou use a planilha da empresa (.xlsx ou .csv, com uma coluna de nome). Confira a tabela e toque em Importar. Quem já existe com o mesmo nome é atualizado.',
      'Para excluir vários, marque as caixas e toque em "Excluir marcados", ou use "Excluir todos" (pede para digitar EXCLUIR).',
    ],
  },
  {
    titulo: '6. Criar e montar uma escala',
    passos: [
      'Em Escalas aparecem as empresas cadastradas. Toque na empresa para ver as escalas dela.',
      'Em cada escala da lista há os botões Editar, Visualizar, Próximo mês e Excluir.',
      'Acesse Escalas e toque em "Nova escala".',
      'Escolha mês, ano e setor (ou todos), confirme o responsável e as opções de feriados e de coluna de ciência.',
      'Toque em "Criar e montar": o sistema preenche o mês conforme o regime de cada trabalhador.',
      'Use "Próximo mês" na lista para criar a escala do mês seguinte com a mesma equipe.',
    ],
  },
  {
    titulo: '7. Editar a escala',
    passos: [
      'No editor, escolha um código na barra (TRABALHO, FOLGA, COMP., FERIADO, FÉRIAS, AFAST.).',
      'Toque nas células para aplicar o código escolhido.',
      'Para mudar a folga de dia, arraste a célula com o mouse até o dia desejado (mesma linha). No celular, escolha "⇄ MOVER", toque na folga e depois no dia.',
      'As mudanças na grade ficam destacadas em laranja até você tocar em "Salvar escala" (ou "Descartar").',
      'Para TRABALHO com horário diferente, desmarque "Horário do cadastro" e informe entrada e saída.',
      '"Montar automaticamente" refaz a escala; você pode manter férias, afastamentos e compensações já lançados.',
      'Acima da grade: "Mês inteiro" mostra todos os dias na tela; "Detalhada" mostra as células maiores, com os botões "Dias anteriores" e "Próximos dias" e a barra de rolagem horizontal.',
      'Em "Ordenar", escolha Nome (A–Z), Setor e nome ou Ordem de inclusão. A ordem vale também para os documentos. Em "Setor", veja só um setor.',
      'Para exportar um setor só, escolha o setor em "Visualizar e exportar" (ou no Relatório). O arquivo é gravado na subpasta do setor.',
    ],
  },
  {
    titulo: '8. Esquemas de cores',
    passos: [
      'No editor (ou na visualização), escolha o "Esquema de cores".',
      'Suave (padrão): cores discretas. Folgas em destaque: folgas e ausências em cores fortes. Acessível (daltonismo): paleta distinguível por pessoas com daltonismo. Preto e branco: tons de cinza para impressoras sem cor.',
      'O esquema vale para a tela e para os documentos PDF, Excel e LibreOffice da escala.',
    ],
  },
  {
    titulo: '9. Anotações no calendário',
    passos: [
      'Para anotar algo para todos em um dia (ex.: inventário), toque no cabeçalho do dia na grade.',
      'Para anotar algo de um trabalhador em um dia (ex.: consulta médica), escolha ANOTAR na barra de códigos e toque na célula.',
      'Escreva o texto e toque em Salvar. Para remover, abra a anotação e toque em Apagar.',
      'Dias e células anotados recebem um triângulo vermelho no canto. A lista completa fica em "Anotações do mês".',
      'No documento, as anotações aparecem numeradas na grade e descritas na seção OBSERVAÇÕES.',
    ],
  },
  {
    titulo: '10. Assistente da escala',
    passos: [
      'No editor da escala, toque em "Assistente". Abre uma caixa de conversa ao lado da grade. Funciona na hora, sem instalar nada.',
      'Escreva do seu jeito: "folga para a Ana no dia 24", "Bia trabalha no dia 13 no lugar da Ana", "trocar a folga do João do dia 10 para o 12", "Maria de férias do dia 15 ao 30", "Carlos de atestado a partir do dia 26", "Pedro entra às 10h no dia 5", "a Ana não pode trabalhar aos sábados", "pelo menos 3 pessoas por dia", "corrigir os alertas".',
      'Pergunte também: "quem folga no dia 25?", "quantas horas a Ana faz?", "quais os alertas?". E registre informações: "anotar no dia 24: inventário" vai para as observações do documento.',
      'Revisar: "revisar a escala" (ou "a escala está boa?") dá uma nota de 0 a 10 e lista o que precisa de atenção (regras, cobertura por setor, horas, domingos), com botões para resolver.',
      'Otimizar e corrigir: "otimizar a escala" troca folgas dentro da mesma semana para zerar alertas e equilibrar os dias, sem mudar as horas de cada pessoa. Folgas fixas do cadastro só mudam se você pedir "otimizar incluindo folgas fixas". "Corrigir os alertas" também garante um fim de semana de folga no mês.',
      'Calcular: "calcular horas", "horas extras", "cobertura por dia", "domingos trabalhados" mostram tabelas na conversa.',
      'Grupos e vários pedidos: "Padaria folga no dia 25", "todos de folga no dia 31", "as mulheres folgam dia 27"; separe pedidos com ponto e vírgula. "Desfazer" volta a última alteração do assistente.',
      'Folga dada é compensada com trabalho em outra folga da mesma semana, quando isso não cria alerta. O assistente mostra as alterações e os alertas antes e depois: toque em "Aplicar" ou "Descartar".',
      'O que você aplica entra na grade como alteração não salva: confira e toque em "Salvar escala" (ou "Descartar").',
      'Escolha da IA: em Configurações, escolha Sem IA, Qwen ou Llama no computador (gratuitos, sem enviar dados; instale em Configurações › Instalar IAs gratuitas, download único de 0,9 a 1,9 GB) ou Claude, GPT ou Gemini (mais capazes; cole a sua chave de API e toque em Conectar). Com Claude, GPT ou Gemini, a escala aberta é enviada ao provedor ao conversar, e o uso é cobrado na sua conta.',
      'Com Claude, GPT ou Gemini, escreva do seu jeito ("a Fernanda precisa sair mais cedo dia 17, resolve isso"): a IA planeja as mudanças, e o EscalaFlow confere os alertas e pede uma correção à IA quando a proposta cria alertas. Você sempre confere antes de aplicar.',
    ],
  },
  {
    titulo: '11. Validação trabalhista',
    passos: [
      'O aviso acima da grade mostra a quantidade de alertas. Toque nele para ver os detalhes.',
      'São verificados: jornada diária máxima, intervalo interjornada de 11h, 7 dias seguidos sem descanso, jornada semanal acima de 44h e, para mulheres, dois domingos seguidos de trabalho (art. 386 da CLT) e o período de amamentação (art. 396).',
      'Células com alerta ficam destacadas em vermelho. Os alertas são apoio à conferência e não substituem análise jurídica.',
    ],
  },
  {
    titulo: '12. Visualizar, imprimir e exportar',
    passos: [
      'No editor, toque em "Visualizar e exportar". A prévia mostra exatamente o documento que será gerado.',
      'O documento é sempre uma folha única em paisagem. Se não couber legível em A4, aparece um aviso com a opção de usar A3.',
      'Use "Baixar PDF", "Imprimir", "Excel (XLSX)" ou "LibreOffice (ODS)". No celular, use "Ampliar prévia" para ler os detalhes.',
      'Na impressão, mantenha a escala em 100% (tamanho real) e o papel indicado na prévia.',
    ],
  },
  {
    titulo: '12a. Relatório de horas e faltas',
    passos: [
      'No editor da escala (ou na lista de escalas), toque em "Relatório".',
      'A tabela mostra, para cada trabalhador, as horas de cada semana (segunda a domingo), o total do mês, os dias de trabalho e os totais da equipe. Semana acima de 44h fica em vermelho.',
      'No fim do mês, toque em "Marcar faltas" e no dia de trabalho: um toque marca Falta (F), outro marca Falta justificada (J), o terceiro desmarca. As horas trabalhadas são recalculadas.',
      'Use "Exportar Excel" (abas Horas e Faltas) ou "Imprimir / PDF".',
    ],
  },
  {
    titulo: '13. Backup e restauração',
    passos: [
      'Os dados ficam somente neste aparelho. Limpar os dados do navegador apaga as escalas.',
      'Em Mais › Backup, toque em "Baixar backup" e guarde o arquivo .json em local seguro.',
      'Para levar os dados a outro aparelho ou recuperá-los, use "Restaurar backup" e selecione o arquivo.',
      'Computador e celular não se sincronizam sozinhos. Para deixá-los idênticos: baixe o backup no aparelho com as alterações mais recentes, envie o arquivo ao outro (e-mail, WhatsApp, nuvem) e restaure lá. Vale nos dois sentidos: do PC para o celular e do celular para o PC.',
    ],
  },
  {
    titulo: '14. Perfil do Gestor',
    passos: [
      'Abra pelo botão redondo no canto superior direito ou pelo menu (no celular: Mais › Perfil do Gestor).',
      'Escolha se o gestor é uma pessoa (trabalhador) ou uma empresa e preencha nome completo, CPF ou CNPJ, e-mail, telefone, endereço e, se quiser, a logo ou foto.',
      'O nome é sugerido como responsável pela elaboração nas novas escalas. O perfil entra no backup.',
    ],
  },
  {
    titulo: '15. Diretório: pastas e backup semanal',
    passos: [
      'Abra Diretório no menu (no celular: Mais › Diretório).',
      'Em "Pasta dos documentos", escolha onde gravar os PDFs e planilhas; em "Pasta dos backups", onde gravar os backups. Funciona no Chrome ou Edge do computador; nos outros navegadores e no celular, os arquivos vão para downloads.',
      'Marque a organização: por cliente, por rotina (setor), por ano, por mês e por semana. O exemplo mostra o caminho final.',
      'A cada 7 dias, ao abrir o EscalaFlow, uma janela pergunta se você deseja fazer o backup. "Lembrar amanhã" adia por um dia.',
    ],
  },
  {
    titulo: '16. Atualizações',
    passos: [
      'O EscalaFlow se atualiza sozinho sempre que é fechado e aberto de novo (ou quando você volta ao app instalado), se houver internet. Depois de uma atualização, uma janela mostra o que mudou.',
      'Se um formulário estiver aberto, a atualização espera a próxima abertura, para não perder o que você digitou.',
      'O histórico de versões fica em Sobre › Novidades. Seus dados continuam no aparelho.',
    ],
  },
  {
    titulo: '17. Solução de problemas',
    passos: [
      'Prévia com aviso de A3: reduza a quantidade de trabalhadores por escala (escala por setor) ou use A3.',
      'Botão "Instalar agora" não aparece: siga o passo a passo manual da sua plataforma; no iPhone, use o Safari.',
      'Mensagem de espaço insuficiente: gere um backup e use uma logomarca menor.',
      'Dados sumiram: restaure o último backup.',
    ],
  },
];

export default function Manual() {
  const [aberto, setAberto] = useState(0);
  return (
    <section>
      <h1>Manual do usuário</h1>
      <p className="sub">Guia prático do EscalaFlow. Toque em um capítulo para abrir.</p>
      <div className="acordeao">
        {CAPITULOS.map((c, i) => (
          <div key={c.titulo} className={`acordeao-item${aberto === i ? ' aberto' : ''}`}>
            <button aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? -1 : i)}>{c.titulo}</button>
            {aberto === i ? (
              <ol>{c.passos.map((p, k) => <li key={k}>{p}</li>)}</ol>
            ) : null}
          </div>
        ))}
      </div>
      <p className="campo-dica">Manual completo: <a href="https://github.com/oliveiracarlosadv/EscalaFlow/blob/main/docs/MANUAL_USUARIO.md" target="_blank" rel="noreferrer">docs/MANUAL_USUARIO.md no GitHub</a>.</p>
    </section>
  );
}
