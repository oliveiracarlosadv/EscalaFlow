# Changelog

[← Central de documentação](README.md)

Alterações relevantes do EscalaFlow. Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [0.11.1] - 2026-12-12

### Adicionado

- Configurações: instalação das IAs gratuitas no computador (Qwen 2.5 3B/1.5B, Llama 3.2 3B/1B) com **Instalar**, **Usar este** e **Remover** (`deleteModelAllInfoInCache`), progresso, espaço livre e aviso de navegador sem WebGPU.

## [0.11.0] - 2026-12-12

### Adicionado

- Tela **Configurações** (`#/configuracoes`): escolha da IA do assistente (sem IA, Qwen ou Llama no computador, Claude, GPT, Gemini), chave de API com **Conectar** (confere a chave e lista os modelos) e escolha do modelo; orientação sobre navegador padrão.
- `src/ia/nuvem.js`: Claude pelo SDK oficial (`@anthropic-ai/sdk`, padrão Claude Opus 5.5), GPT e Gemini pelas APIs REST, direto do navegador.
- Llama 3.2 3B/1B no navegador (WebLLM) e preferência por modelos Llama no Ollama.
- Ação `definir` (valor exato do dia) e contexto completo para IAs grandes (grade, horas, alertas, revisão, histórico).
- Conferência automática: proposta da IA que cria alertas volta uma vez à IA para correção.

### Segurança

- Configurações e chaves em `escalaflow:config`, fora do backup; avisos de envio de dados ao provedor.

## [0.10.0] - 2026-12-12

### Adicionado

- Assistente: **revisão** com nota de 0 a 10 (regras trabalhistas, cobertura por setor, diferença de horas, divisão de domingos) e botões de ação.
- **Otimizador** de folgas (`src/lib/analise.js`): trocas dentro da mesma semana que reduzem alertas, equilibram a cobertura diária por setor e dividem os domingos, sem mudar as horas de cada pessoa. Folgas fixas só com "incluindo folgas fixas".
- **Cálculos em tabela** na conversa: horas por semana e mês, horas extras, cobertura por dia, domingos e folgas.
- Pedidos para **grupos** (setor, todos, mulheres, homens, 12x36) e **vários pedidos** de uma vez.
- **Desfazer** a última alteração aplicada pelo assistente; atalhos que enviam direto.

### Alterado

- "Corrigir os alertas" também garante um fim de semana completo de folga no mês (compensando em semana vizinha quando possível).
- Toda proposta informa a mudança no total de horas da equipe.

## [0.9.0] - 2026-12-12

### Adicionado

- **Assistente da escala** em caixa de conversa lateral: entende em português folga, trabalho, substituição, troca de dias, permuta entre duas pessoas, férias, afastamento, horário, dias da semana, mínimo de pessoas por dia, correção de alertas, nova montagem e anotações; responde perguntas (quem trabalha/folga, horas, folgas de alguém, alertas, dias com menos gente). Conversa salva na escala.
- Compensação automática na mesma semana, escolhendo o dia que não cria alerta.

### Alterado

- Assistente funciona sem nenhuma instalação (regras próprias). A IA avançada passou a ser opcional, ativada com um clique (Qwen 2.5 no navegador) ou usada automaticamente se o Ollama do computador estiver liberado; nenhuma instrução de Terminal.
- Alterações do assistente entram no rascunho da grade (**Salvar escala** / **Descartar**).
- Painel: "Primeiros passos" some quando os passos obrigatórios estão concluídos.

### Corrigido

- Ollama: menor uso de memória (contexto 4096, resposta limitada) e tempo máximo de 90 s; a conversa não fica mais presa.

## [0.8.0] - 2026-12-11

### Adicionado

- **Arrastar folga** para outro dia no editor (mouse) e modo **⇄ MOVER** (toque); alterações em rascunho com **Salvar escala** e **Descartar**.
- **Importação de trabalhadores** por planilha (.xlsx/.csv), com modelo, reconhecimento de colunas de planilhas próprias, conferência linha a linha, criação de setores e atualização por nome.
- **Seleção** de trabalhadores com **Excluir marcados** e **Excluir todos**.
- Validação **Cobertura 24h** para setores com 12x36 diurno e noturno.

### Alterado

- 12x36: ciclos coincidentes no mesmo setor são alternados para não deixar dia descoberto; o ciclo segue nos dias em que a empresa fecha.

## [0.7.0] - 2026-12-11

### Adicionado

- Editor: modo **Mês inteiro** (todos os dias na tela) e modo **Detalhada** com botões de rolagem e barra horizontal sempre visível.
- **Ordenação** dos trabalhadores (inclusão, nome A–Z, setor e nome), guardada na escala e aplicada aos documentos.
- **Filtro e exportação por setor** no editor, na visualização (PDF, XLSX, ODS) e no relatório.

## [0.6.0] - 2026-12-11

### Adicionado

- **Relatório de horas** por escala: horas por semana e no mês de cada trabalhador, dias de trabalho, totais da equipe e destaque para semana acima de 44h.
- **Marcação de faltas** (falta e falta justificada) no relatório, com recálculo das horas trabalhadas; faltas guardadas na escala.
- Exportação do relatório em **Excel** (abas Horas e Faltas) e impressão/PDF.
- **Boas-vindas do primeiro uso** explicando a importância das pastas do Diretório, com escolha das pastas na própria janela.

## [0.5.1] - 2026-12-11

### Adicionado

- Regime de jornada em botões no cadastro do trabalhador (com 12x36 em destaque).
- Folga automática reserva **um fim de semana completo de folga por mês** para cada trabalhador, escalonado entre as pessoas; a validação avisa quem ficar sem (exceto 12x36).

### Alterado

- Trabalhador novo começa com a folga em "Automática"; trocar de regime mantém a folga automática.

## [0.5.0] - 2026-12-11

### Adicionado

- **Folga automática**: trabalhador sem dia de folga marcado tem as folgas escolhidas pelo gerador (máximo de 6 dias seguidos, folgas por semana conforme o regime, cobertura equilibrada, rodízio obrigatório de domingos, folgas juntas no 5x2).
- **Trabalho da mulher (CLT)**: campo Sexo e data de amamentação; domingo de folga a cada 2 semanas para mulheres (art. 386) e a cada 3 para os demais (Lei 10.101/2000); alertas de dois domingos seguidos e de amamentação (art. 396).
- **Dias de funcionamento da empresa**, com caixas e "Todos os dias"; nos dias fechados ninguém é escalado.
- Botão **Ver escalas** no painel da empresa e botão **Editar** em cada escala.

### Corrigido

- **Tela branca no Assistente de IA** quando o app havia sido atualizado com a página aberta: os módulos carregados sob demanda recarregam o app na versão nova, e uma proteção de erros mostra "Recarregar" em vez de tela branca.
- PDF: nomes dos dias da semana centralizados e sem encostar nas linhas (largura calculada pelo nome mais largo; fonte reduzida se preciso).

## [0.4.1] - 2026-12-11

### Alterado

- **Atualização a cada abertura**: o build gera `versao.json` com um identificador único; o app o consulta (sem cache) ao abrir, ao voltar a ficar visível e ao reconectar, e recarrega se houver versão nova. Não recarrega com formulário aberto nem em laço.
- Service worker: a página é buscada sempre sem cache HTTP (`no-store`) e `versao.json` nunca é guardado em cache.

## [0.4.0] - 2026-12-11

### Alterado

- O item **Trabalhadores** saiu do menu; o cadastro fica dentro do painel de cada empresa (o endereço antigo `#/equipe` abre o painel da empresa ativa).
- Barra superior ajustada para telas estreitas de celular.

### Adicionado

- **Diretório** (menu): pasta dos documentos e pasta dos backups escolhidas no computador (File System Access API, Chrome e Edge). As pastas ficam guardadas no IndexedDB do aparelho.
- PDFs, XLSX e ODS gravados em subpastas por cliente, rotina (setor), ano, mês e semana, conforme a escolha. Sem suporte a pastas, o arquivo é baixado com o caminho no nome.
- **Painel da empresa**: em Empresas, cada cartão abre o painel com dados, trabalhadores (Inserir, Editar, Excluir) e setores.
- **Escalas por empresa**: a tela Escalas lista as empresas e, ao tocar em uma, mostra as escalas dela.
- **Backup semanal**: a cada 7 dias, ao abrir o app, a janela "Hora do backup semanal" pergunta se o usuário deseja fazer o backup ("Lembrar amanhã" adia um dia). O backup manual também conta.

## [0.3.0] - 2026-12-11

### Adicionado

- **Perfil do Gestor** (menu e botão no canto superior direito): gestor pessoa ou empresa, com nome completo, CPF/CNPJ (com máscara), e-mail, telefone, endereço e logo. O nome é sugerido como responsável nas novas escalas e o perfil entra no backup.
- **Assistente de IA com Ollama**: se o Llama (ou outro modelo) já estiver instalado no computador pelo Ollama, o EscalaFlow usa ele, sem download. Orientação para liberar o endereço do app (`OLLAMA_ORIGINS`) e para baixar o Llama (`ollama pull llama3.2`).
- **Aviso de uso no computador e no celular** (Início, Backup, Perfil e manuais): backup em um aparelho e restauração no outro, nos dois sentidos.
- **Janela de novidades**: ao abrir o app depois de uma atualização, mostra o que mudou. Histórico em Sobre › Novidades.

### Alterado

- O app procura uma versão nova a cada abertura.

## [0.2.0] - 2026-12-11

### Adicionado

- Splash screen no computador, com o crédito "Criado por Carlos A. A. Oliveira".
- Assistente de IA gratuito com Llama 3.2 (3B ou 1B) rodando no navegador (WebLLM/WebGPU): pedidos em português, revisão das alterações com contagem de alertas e opção de desfazer.
- Página inicial do EscalaFlow e publicação automática no GitHub Pages (página inicial na raiz, app em `/app`).
- README com botões de acesso à página inicial e ao app.

### Corrigido

- A atualização do service worker não apaga mais caches que não sejam do próprio app (preserva o modelo de IA). Cache renomeado para `escalaflow-v3`.

## [0.1.0] - 2026-12-11

Primeira versão.

### Adicionado

- Estrutura React + Vite, com tela fixa e layout responsivo (menu lateral no computador, barra inferior no celular).
- Cadastro de empresas com logomarca, setores e trabalhadores (nome completo obrigatório).
- Regimes 5x2, 6x1, jornada de 6 horas, 12x36 e personalizado, com valores sugeridos.
- Motor de montagem automática com feriados nacionais (incluindo 20 de novembro e Sexta-feira Santa).
- Editor da escala com códigos TRABALHO, FOLGA, COMP., FERIADO, FÉRIAS e AFAST.
- Esquemas de cores: suave, folgas em destaque, acessível (daltonismo) e preto e branco.
- Anotações por dia e por trabalhador no dia, com marcação na grade e seção OBSERVAÇÕES no documento.
- Validação trabalhista: jornada diária, interjornada, sete dias consecutivos e 44h semanais.
- Motor de diagramação em folha única paisagem, com níveis de compactação e sugestão de A3.
- PDF com prévia fiel (pdf.js), impressão, XLSX (ExcelJS) e ODS.
- PWA: manifesto, ícones, service worker, guia de instalação por plataforma e funcionamento offline.
- Backup e restauração em JSON.
- Manual do usuário dentro do app e tela Sobre.
- Ícone do EscalaFlow.
- Central de documentação em `docs/`.
