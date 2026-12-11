// Novidades de cada versão, mostradas na janela "EscalaFlow foi atualizado".
// Ao lançar uma versão: atualize "version" no package.json e acrescente a entrada aqui (no topo).
export const NOVIDADES = [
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
