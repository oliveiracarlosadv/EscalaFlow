// Novidades de cada versão, mostradas na janela "EscalaFlow foi atualizado".
// Ao lançar uma versão: atualize "version" no package.json e acrescente a entrada aqui (no topo).
export const NOVIDADES = [
  {
    versao: '0.11.1',
    data: '2026-12-12',
    itens: [
      'Configurações › "Instalar IAs gratuitas no computador": botões Instalar, Usar este e Remover para Qwen 2.5 (3B e 1.5B) e Llama 3.2 (3B e 1B), com barra de progresso e o espaço livre do navegador. Ao instalar, o assistente passa a usar a IA escolhida.',
      'Assistente: "quinta 17" ou "quinta-feira, dia 10" agora usam o número do dia.',
    ],
  },
  {
    versao: '0.11.0',
    data: '2026-12-12',
    itens: [
      'Nova tela Configurações: escolha a IA do assistente. Sem IA, Qwen ou Llama (Meta) no computador (grátis e sem enviar dados), ou Claude, GPT (o mesmo do ChatGPT e do Copilot) e Gemini, com a sua chave de API.',
      'Com Claude, GPT ou Gemini, o assistente entende qualquer pedido escrito do seu jeito, enxerga a escala inteira, as horas e os alertas, e planeja as mudanças. Se a proposta criar alertas, o EscalaFlow pede à IA para corrigir antes de mostrar.',
      'A chave fica só neste navegador e não entra no backup. A tela avisa que, com essas IAs, a escala aberta é enviada ao provedor escolhido.',
      'Configurações também mostra o navegador em uso e como trocar o navegador padrão do aparelho.',
    ],
  },
  {
    versao: '0.10.0',
    data: '2026-12-12',
    itens: [
      'Assistente muito mais capaz: "Revisar a escala" dá uma nota de 0 a 10 e aponta problemas de regras trabalhistas, cobertura por setor, horas e domingos, com botões para resolver.',
      '"Otimizar a escala" redistribui as folgas dentro da mesma semana para zerar alertas, equilibrar quantas pessoas trabalham por dia e dividir os domingos. "Corrigir os alertas" resolve também o fim de semana de folga do mês.',
      'Cálculos em tabela na conversa: "calcular horas" (por semana e no mês), "horas extras", "cobertura por dia", "domingos trabalhados".',
      'Pedidos para grupos: "Padaria folga no dia 25", "todos de folga no dia 31", "as mulheres folgam dia 27". E vários pedidos de uma vez, separados por ponto e vírgula.',
      '"Desfazer" volta a última alteração aplicada pelo assistente. Os botões de atalho enviam o pedido na hora, e cada proposta mostra a mudança nas horas da equipe.',
    ],
  },
  {
    versao: '0.9.0',
    data: '2026-12-12',
    itens: [
      'Novo Assistente da escala: uma caixa de conversa ao lado da grade. Escreva do seu jeito: "folga para a Ana no dia 24", "trocar a folga do João do dia 10 para o 12", "Maria de férias do dia 15 ao 30", "Carlos de atestado a partir do dia 26", "quem trabalha no domingo?", "quantas horas a Ana faz?".',
      'Funciona na hora, sem instalar nada e sem comando no Terminal. As folgas dadas são compensadas na mesma semana sem criar alertas, e cada alteração aparece para você conferir antes de aplicar.',
      'Também guarda informações: "anotar no dia 24: inventário" vai para as observações do documento. A conversa fica salva em cada escala.',
      'IA avançada opcional, para pedidos mais livres: ative com um clique no próprio assistente (download único, roda no computador). Se o computador já tiver o Ollama liberado, ela é usada sozinha.',
      'Painel: o quadro "Primeiros passos" some quando os passos estão concluídos.',
    ],
  },
  {
    versao: '0.8.0',
    data: '2026-12-11',
    itens: [
      'Editor da escala: arraste a folga (ou qualquer dia) para o dia desejado da mesma linha, ou use o botão "⇄ MOVER" no celular. As mudanças ficam marcadas até você tocar em "Salvar escala" (ou "Descartar").',
      'Importar trabalhadores de planilha: no painel da empresa, "Importar planilha". Baixe o modelo ou use a planilha que a empresa já tem (.xlsx ou .csv). Você confere tudo antes de gravar.',
      'Lista de trabalhadores com caixas para marcar, "Excluir marcados" e "Excluir todos".',
      '12x36: o gerador alterna os ciclos para não deixar dia sem ninguém (um vigia seguido do outro), e o 12x36 segue mesmo nos dias em que a empresa fecha. A validação avisa os turnos sem cobertura: 24h contínuas no 12x36 exigem 4 trabalhadores.',
    ],
  },
  {
    versao: '0.7.0',
    data: '2026-12-11',
    itens: [
      'Editor da escala: modo "Mês inteiro" mostra todos os dias do mês na tela. No modo "Detalhada", use os botões "Dias anteriores" e "Próximos dias" ou a barra de rolagem horizontal, agora sempre visível.',
      'Ordene os trabalhadores por nome (A–Z), por setor e nome ou pela ordem de inclusão. A ordem vale também para o PDF, as planilhas e o relatório.',
      'Filtro por setor no editor, e exportação por setor na visualização e no relatório: o arquivo sai só com o setor escolhido, na subpasta do setor.',
    ],
  },
  {
    versao: '0.6.0',
    data: '2026-12-11',
    itens: [
      'Novo botão "Relatório" (no editor e na lista de escalas): horas de cada trabalhador por semana e no mês, dias de trabalho e totais da equipe. Semana acima de 44h aparece em vermelho.',
      'Faltas: no relatório, toque em "Marcar faltas" e no dia para registrar falta (F) ou falta justificada (J). As horas trabalhadas são recalculadas.',
      'Exporte o relatório em Excel (abas Horas e Faltas) ou imprima/salve em PDF. O arquivo vai para a pasta do Diretório.',
      'Primeiro uso: janela explicando por que definir as pastas do Diretório, com os botões para escolhê-las.',
    ],
  },
  {
    versao: '0.5.1',
    data: '2026-12-11',
    itens: [
      'Regime de jornada em botões no cadastro do trabalhador: 5x2, 6x1, 6 horas, 12x36 e Personalizada.',
      'Trabalhador novo já vem com folga "Automática": sem dia marcado, o sistema lança as folgas ao gerar a escala.',
      'Fim de semana garantido: na folga automática, cada trabalhador tem ao menos um sábado e domingo de folga no mês. A validação avisa quem ficar sem.',
    ],
  },
  {
    versao: '0.5.0',
    data: '2026-12-11',
    itens: [
      'Folga automática: deixe o trabalhador sem dia de folga marcado e o sistema escolhe as folgas ao gerar a escala (sem 7 dias seguidos, com rodízio de domingos e cobertura equilibrada).',
      'Trabalho da mulher (CLT): campo Sexo no cadastro. Para mulheres, o domingo de folga é garantido ao menos a cada 2 semanas (art. 386) e há lembrete dos intervalos de amamentação (art. 396).',
      'Empresa: marque os dias de funcionamento (com "Todos os dias"). Nos dias fechados ninguém é escalado.',
      'Painel da empresa com botão "Ver escalas" e lista de escalas com botão "Editar".',
      'PDF: nomes dos dias da semana centralizados no cabeçalho, sem encostar nas linhas.',
      'Correção: o Assistente de IA não deixa mais a tela branca se o app tiver sido atualizado com a página aberta; ele recarrega sozinho na versão nova.',
    ],
  },
  {
    versao: '0.4.1',
    data: '2026-12-11',
    itens: [
      'Atualização automática: sempre que o EscalaFlow é fechado e aberto de novo (ou quando você volta ao app instalado), ele confere se há versão nova e se atualiza sozinho.',
      'Se você estiver preenchendo um formulário, a atualização espera a próxima abertura. Sem internet, o app abre normalmente com a versão guardada.',
    ],
  },
  {
    versao: '0.4.0',
    data: '2026-12-11',
    itens: [
      'Diretório (no menu): escolha as pastas do computador onde ficam os PDFs, as planilhas e os backups.',
      'Os documentos são organizados em subpastas por cliente, por rotina (setor), por ano, por mês e, se quiser, por semana.',
      'Backup semanal: a cada 7 dias, ao abrir o EscalaFlow, uma janela pergunta se você deseja fazer o backup, gravado na pasta dos backups.',
      'Trabalhadores agora ficam dentro da empresa: em Empresas, toque na empresa para inserir, editar e excluir trabalhadores. O item Trabalhadores saiu do menu.',
      'Escalas: primeiro aparecem as empresas cadastradas; toque na empresa para ver as escalas dela.',
    ],
  },
  {
    versao: '0.3.0',
    data: '2026-12-11',
    itens: [
      'Perfil do Gestor (menu e botão no canto superior direito): cadastre o gestor como pessoa ou empresa, com nome completo, CPF/CNPJ, e-mail, telefone, endereço e logo. O nome é sugerido como responsável nas novas escalas.',
      'Assistente de IA: se o Llama já estiver instalado no computador (Ollama), o EscalaFlow usa ele, sem baixar outro.',
      'Aviso de como usar os mesmos dados no computador e no celular: backup em um e restauração no outro.',
      'Esta janela: a cada atualização, você vê o que mudou.',
    ],
  },
  {
    versao: '0.2.0',
    data: '2026-12-11',
    itens: [
      'Tela de abertura (splash) no computador.',
      'Assistente de IA gratuito com Llama, rodando no navegador: peça ajustes na escala em português, revise e aplique.',
      'Página inicial do EscalaFlow e app publicado na internet.',
    ],
  },
  {
    versao: '0.1.0',
    data: '2026-12-11',
    itens: ['Primeira versão do EscalaFlow.'],
  },
];

export const CHAVE_VERSAO_VISTA = 'escalaflow:versao-vista';

const partes = (v) => String(v || '0').split('.').map((n) => Number(n) || 0);
export function compararVersoes(a, b) {
  const [x, y] = [partes(a), partes(b)];
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}

/** Versões mais novas que a última vista, da mais recente para a mais antiga. */
export function novidadesDesde(vista) {
  return NOVIDADES.filter((n) => compararVersoes(n.versao, vista) > 0);
}
