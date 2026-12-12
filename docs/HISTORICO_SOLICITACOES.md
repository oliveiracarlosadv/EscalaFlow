# Histórico de solicitações e execuções

[← Central de documentação](README.md)

Registro, em ordem, de tudo o que foi pedido para o EscalaFlow e do que foi executado em cada pedido. Pedidos de 11/12/2026.

## Índice

| # | Solicitação | Situação |
|---|---|---|
| 1 | [Criar o EscalaFlow](#1-criar-o-escalaflow) | Concluída |
| 2 | [Usar o repositório do GitHub](#2-usar-o-repositório-do-github) | Concluída |
| 3 | [Definir stack e público](#3-definir-stack-e-público) | Concluída |
| 4 | [Módulo de apresentação e impressão das escalas](#4-módulo-de-apresentação-e-impressão-das-escalas) | Concluída |
| 5 | [Documentação oficial no GitHub](#5-documentação-oficial-no-github) | Concluída |
| 6 | [Ícone minimalista](#6-ícone-minimalista) | Concluída |
| 7 | [Uso no celular, tela fixa, responsiva e tela Sobre](#7-uso-no-celular-tela-fixa-responsiva-e-tela-sobre) | Concluída |
| 8 | [Salvar a documentação na pasta na nuvem](#8-salvar-a-documentação-na-pasta-na-nuvem) | Concluída |
| 9 | [Markdown de tudo que foi pedido e executado](#9-markdown-de-tudo-que-foi-pedido-e-executado) | Concluída (este arquivo) |
| 10 | [Manual no web app e botão Instalar](#10-manual-no-web-app-e-botão-instalar) | Concluída |
| 11 | [Pasta nova na pasta Escala Flow](#11-pasta-nova-na-pasta-escala-flow) | Concluída (pasta `Criador/`) |
| 12 | [Esquemas de cores no calendário](#12-esquemas-de-cores-no-calendário) | Concluída |
| 13 | [Anotações livres nos dias do calendário](#13-anotações-livres-nos-dias-do-calendário) | Concluída |
| 14 | [Commit das alterações](#14-commit-das-alterações) | Concluída |
| 15 | [Lançar no GitHub, splash screen e IA Llama](#15-lançar-no-github-splash-screen-e-ia-llama) | Concluída |
| 16 | [Botões no README: página inicial e app](#16-botões-no-readme-página-inicial-e-app) | Concluída |
| 17 | [README CTA, intuitivo e moderno](#17-readme-cta-intuitivo-e-moderno) | Concluída |
| 18 | [Crédito do criador na splash screen](#18-crédito-do-criador-na-splash-screen) | Concluída |
| 19 | [Publicar imediatamente no GitHub](#19-publicar-imediatamente-no-github) | Concluída |
| 20 | [Usar o Llama já instalado no PC](#20-usar-o-llama-já-instalado-no-pc) | Concluída |
| 21 | [Aviso: mesmo uso no celular e no PC](#21-aviso-mesmo-uso-no-celular-e-no-pc) | Concluída |
| 22 | [Janela de atualização com novidades](#22-janela-de-atualização-com-novidades) | Concluída |
| 23 | [Perfil do Gestor](#23-perfil-do-gestor) | Concluída |
| 24 | [Diretório e backup semanal](#24-diretório-e-backup-semanal) | Concluída |
| 25 | [Trabalhadores dentro da empresa](#25-trabalhadores-dentro-da-empresa) | Concluída |
| 26 | [Escalas organizadas por empresa](#26-escalas-organizadas-por-empresa) | Concluída |
| 27 | [Atualizar sempre ao fechar e abrir](#27-atualizar-sempre-ao-fechar-e-abrir) | Concluída |
| 28 | [Folga automática e trabalho da mulher](#28-folga-automática-e-trabalho-da-mulher) | Concluída |
| 29 | [Tela branca no Assistente de IA](#29-tela-branca-no-assistente-de-ia) | Corrigida |
| 30 | [Dias da semana no PDF](#30-dias-da-semana-no-pdf) | Corrigida |
| 31 | [Dias de funcionamento, Ver escalas e Editar](#31-dias-de-funcionamento-ver-escalas-e-editar) | Concluída |
| 32 | [Botão 12x36 e lançamento automático](#32-botão-12x36-e-lançamento-automático) | Concluída |
| 33 | [Um fim de semana de folga por mês](#33-um-fim-de-semana-de-folga-por-mês) | Concluída |
| 34 | [Relatório de horas e faltas](#34-relatório-de-horas-e-faltas) | Concluída |
| 35 | [Boas-vindas: pastas do Diretório](#35-boas-vindas-pastas-do-diretório) | Concluída |
| 36 | [Todos os dias na grade e rolagem horizontal](#36-todos-os-dias-na-grade-e-rolagem-horizontal) | Concluída |
| 37 | [Ordem alfabética, por setor e exportação por setor](#37-ordem-alfabética-por-setor-e-exportação-por-setor) | Concluída |
| 38 | [Arrastar a folga e salvar a escala](#38-arrastar-a-folga-e-salvar-a-escala) | Concluída |
| 39 | [Importar trabalhadores de planilha](#39-importar-trabalhadores-de-planilha) | Concluída |
| 40 | [Marcar e excluir todos](#40-marcar-e-excluir-todos) | Concluída |
| 41 | [12x36 sem empresa descoberta](#41-12x36-sem-empresa-descoberta) | Concluída |

---

## 1. Criar o EscalaFlow

**Pedido:** "vamos criar o EscalaFlow".

**Executado:** verificada a pasta do projeto no Google Drive (`15 - Escala Flow`), que estava vazia; levantadas as perguntas iniciais (público, funcionalidades, formato).

## 2. Usar o repositório do GitHub

**Pedido:** usar o repositório `https://github.com/oliveiracarlosadv/EscalaFlow`.

**Executado:** repositório clonado na pasta do projeto. Ele estava vazio, sem commits. Criado `.gitignore` (ignora `node_modules`, `dist`, `.DS_Store` e logs).

## 3. Definir stack e público

**Pedido (respostas às perguntas):** React + Vite, somente front-end; público: gestores e RH de empresas.

**Executado:** projeto criado com React 19 e Vite 8, dados no navegador (`localStorage`).

## 4. Módulo de apresentação e impressão das escalas

**Pedido:** documento em folha única, A4 paisagem, Arial 12 preferencial, margens reduzidas, cabeçalho institucional com logomarca, tabela com trabalhadores nas linhas e dias nas colunas, códigos padronizados (TRABALHO, FOLGA, COMP., FERIADO, FÉRIAS, AFAST.) com legenda, rodapé com responsável, assinaturas, data e número, cores discretas, ajuste automático sem reduzir a fonte indiscriminadamente, aviso e opção de A3, PDF com prévia e XLSX/ODS com a mesma estrutura.

**Executado:**

- Cadastros de empresa (com logomarca), setores e trabalhadores (nome completo obrigatório, função, setor, jornada).
- Motor de montagem automática da escala mensal (5x2, 6x1, 6h, 12x36, personalizada) com feriados nacionais.
- Editor da escala com os seis códigos padronizados.
- Validação trabalhista (jornada diária, interjornada, descanso semanal, 44h).
- Motor de diagramação em folha única (`src/lib/diagramacao.js`): fonte preferida 12, mínimos de legibilidade, três níveis de compactação, nomes em até duas linhas, aviso e botão para A3.
- PDF (react-pdf) com cabeçalho, tabela, legenda e rodapé conforme o pedido; prévia que desenha o próprio PDF (pdf.js), garantindo fidelidade na impressão.
- XLSX (ExcelJS) e ODS (OpenDocument gerado diretamente) com a mesma estrutura, configurados para uma página paisagem.
- Testes: 10 trabalhadores × 31 dias cabem em A4 (nomes em 10 pt); 30 trabalhadores exigem A3 (8,5 pt) e o aviso aparece corretamente. XLSX conferido visualmente; ODS validado estruturalmente.

## 5. Documentação oficial no GitHub

**Pedido:** README principal com índice navegável, manual do usuário em 23 capítulos, documentação técnica (arquitetura, estrutura, banco de dados, motor, regras trabalhistas, exportação, offline, segurança/LGPD, instalação, contribuição, roadmap, changelog), central de documentação em `docs/README.md`, imagens reais em `docs/images/`, regras de atualização, sem inventar recursos e marcando o que for futuro.

**Executado:** a documentação foi escrita **depois** da implementação, a partir do código efetivamente construído. Criados `README.md` e todos os arquivos de `docs/`, com 17 capturas reais de tela e 3 exemplos reais do documento gerado. Recursos inexistentes (login, distribuição por cobertura, banco de horas, arquivo de documentos, publicação automática) estão marcados como **FUTURA IMPLEMENTAÇÃO**. Não foi incluída seção de licença, porque nenhuma licença foi definida no projeto.

## 6. Ícone minimalista

**Pedido:** ícone minimalista e atrativo que lembre o EscalaFlow.

**Executado:** ícone em SVG: calendário em traço branco sobre gradiente verde-azulado, com uma linha de fluxo em verde-água terminando num ponto. Gerados PNG 192 e 512 px, versão *maskable* para Android e `apple-touch-icon` para iPhone. Usado como favicon, ícone do app instalado, marca na barra superior e no README.

## 7. Uso no celular, tela fixa, responsiva e tela Sobre

**Pedido:** app utilizável no celular, tela fixa, responsiva, com tela Sobre contendo as informações do criador que estão no GitHub.

**Executado:**

- Estrutura fixa: barra superior e navegação fixas, só o conteúdo rola (`100dvh`, áreas seguras do iPhone).
- Computador: menu lateral. Celular: barra inferior com Início, Empresa, Equipe, Escalas e Mais.
- Grade do editor com rolagem horizontal e coluna de nomes fixa; modais como painel inferior no celular; prévia com botão **Ampliar**.
- Tela **Sobre** com os dados do perfil do GitHub (foto, links para o GitHub, o site e o repositório), complementados pelo material da pasta `Criador/`: Carlos Alexandre Albuquerque Oliveira, fundador e responsável pelo produto da Lex Tecnologias, advogado em Belém (PA), especialista em Direito e Processo do Trabalho.

## 8. Salvar a documentação na pasta na nuvem

**Pedido:** salvar a documentação na pasta na nuvem.

**Executado:** toda a documentação está em `15 - Escala Flow/docs/`, dentro do Google Drive (Meu Drive › 00.4 - LexTecnologias › 01 - Sistemas), e é sincronizada automaticamente.

## 9. Markdown de tudo que foi pedido e executado

**Pedido:** um markdown com tudo o que foi pedido e executado.

**Executado:** este arquivo, `docs/HISTORICO_SOLICITACOES.md`, ligado à central de documentação.

## 10. Manual no web app e botão Instalar

**Pedido:** manual dentro do web app e botão "Instalar web app" ensinando passo a passo.

**Executado:**

- Tela **Manual** no app, em capítulos expansíveis (13 capítulos na versão 0.1; 14 a partir da 0.2, com o capítulo do Assistente de IA).
- Botão **Instalar app** na barra superior, no menu lateral, no Início e em Mais. Mostra **Instalar agora** quando o navegador permite e o passo a passo para Android, iPhone/iPad e computador.
- PWA completo: manifesto, ícones e service worker. Testado offline: com o servidor desligado, o app abriu e gerou o PDF.

## 11. Pasta nova na pasta Escala Flow

**Pedido:** "pasta nova na pasta Escala Flow".

**Executado:** a pasta nova é `15 - Escala Flow/Criador/`, colocada pelo usuário com o material institucional da Lex Tecnologias (fundador, objetivos, portfólio, identidade visual, governança). Ela foi usada para completar a tela **Sobre** com o cargo, a atuação e a formação do fundador. Por conter informações de negócio (modelo, riscos, governança), a pasta foi incluída no `.gitignore` e **não** será enviada ao GitHub sem decisão expressa. A documentação do projeto fica em `15 - Escala Flow/docs/`.

## 12. Esquemas de cores no calendário

**Pedido:** oferecer esquemas de cores para que se entenda melhor qual é o dia de folga.

**Executado:** quatro esquemas selecionáveis por escala (na criação, no editor e na visualização), aplicados ao editor, ao PDF, ao XLSX e ao ODS:

| Esquema | Finalidade |
|---|---|
| Suave (padrão) | Cores discretas |
| Folgas em destaque | Folgas e ausências em cores fortes com texto branco |
| Acessível (daltonismo) | Paleta Okabe-Ito |
| Preto e branco | Impressoras sem cor |

## 13. Anotações livres nos dias do calendário

**Pedido:** liberdade para anotar coisas no dia.

**Executado:**

- Anotação do dia (para todos): toque no cabeçalho do dia.
- Anotação individual: ferramenta **ANOTAR** e toque na célula do trabalhador.
- Marcação com triângulo vermelho na grade e lista **Anotações do mês** com edição.
- No documento: número da anotação na célula ou no cabeçalho e seção **OBSERVAÇÕES**; o espaço é reservado na diagramação, mantendo a folha única. No XLSX, as anotações individuais também viram comentário da célula.

## 14. Commit das alterações

**Pedido:** fazer commit das alterações com mensagem adequada.

**Executado:** primeiro commit do repositório (`main`), com 79 arquivos. Autoria configurada só neste repositório, com o e-mail oculto do GitHub (escolha do usuário). Pasta `Criador/` mantida fora do Git.

## 15. Lançar no GitHub, splash screen e IA Llama

**Pedido:** "lance tudo no github, na versão para desktop tem que ter uma splash screen e a opção de uma ia gratuita, lhama, para organizar a escala". Respostas às perguntas: versão desktop = o próprio web app; IA rodando no navegador; publicar no GitHub Pages.

**Executado:**

- Código enviado ao GitHub (`origin/main`).
- **Splash screen** no computador (telas ≥ 900 px): gradiente da marca, ícone, nome, slogan e barra de carregamento; aparece antes do app carregar, dura ao menos 1,4 s e some com um clique.
- **Assistente de IA** com Llama 3.2 (3B recomendado ou 1B leve) rodando no navegador via WebLLM/WebGPU, sem custo e sem enviar dados. A IA sugere; o usuário revisa as alterações, vê os alertas antes e depois, aplica e pode desfazer. Testado com download real do modelo.
- Correção no service worker: a atualização do app não apaga mais o modelo de IA baixado.
- **GitHub Pages**: publicação automática a cada envio ao `main`, com página inicial na raiz e o app em `/app`.
- Versão 0.2.0; documentação atualizada e novo [ASSISTENTE_IA.md](ASSISTENTE_IA.md).

## 16. Botões no README: página inicial e app

**Pedido:** no README do GitHub, dois botões em destaque: acessar a home do EscalaFlow (informações, imagens, manuais) e acessar diretamente o app.

**Executado:** criada a página inicial (`site/index.html`), com apresentação, recursos, assistente de IA, exemplo do documento, celular, instalação, manuais e criador. O README tem os dois botões no topo e no final.

## 17. README CTA, intuitivo e moderno

**Pedido:** "quero um readme CTA, intuitivo, moderno".

**Executado:** README reescrito no formato de página de apresentação: botões de ação, selos, captura do app, "Comece em 3 passos", recursos com ícones, seção da IA, exemplo do documento, celular, tabela de manuais e seção técnica recolhível.

## 18. Crédito do criador na splash screen

**Pedido:** "na splash screen tem que ter: Criado por Carlos A. A. Oliveira".

**Executado:** rodapé da splash screen com "Criado por **Carlos A. A. Oliveira** · Lex Tecnologias".

## 19. Publicar imediatamente no GitHub

**Pedido:** "imediatamente publique o que já tem pronto no github, quero usar".

**Executado:** envio ao GitHub, GitHub Pages ativado e publicação automática conferida. Página inicial: <https://oliveiracarlosadv.github.io/EscalaFlow/>; app: <https://oliveiracarlosadv.github.io/EscalaFlow/app/>.

## 20. Usar o Llama já instalado no PC

**Pedido:** "se o escala flow detectar que o lhama já existe no pc, ele não precisa instalar outro".

**Executado:** o assistente procura o Ollama no computador (`localhost:11434`). Os modelos instalados aparecem como "Já instalado · sem download" e o Llama é pré-selecionado. Se o Ollama bloquear o endereço do app, o assistente mostra o comando para liberá-lo (`OLLAMA_ORIGINS`); se não houver o Llama, sugere `ollama pull llama3.2`. Teste completo feito com um modelo local: sugestão, aplicação e desfazer.

## 21. Aviso: mesmo uso no celular e no PC

**Pedido:** "tem que ter um aviso para que o uso do celular seja idêntico ao do PC, tem que fazer o backup no PC, e restaurar no celular e vice-versa".

**Executado:** aviso em destaque no Início, passo a passo na tela Backup, lembrete no Perfil do Gestor e seção nos manuais (app e GitHub).

## 22. Janela de atualização com novidades

**Pedido:** "sempre que houver alguma atualização, ela será realizada ao abrir o web app, com o pop-up de informação que houve atualização e informando o que mudou".

**Executado:** o app procura versão nova a cada abertura e, depois de atualizado, mostra a janela "EscalaFlow atualizado: versão X" com a lista de mudanças. O texto vem de `src/lib/novidades.js`; o histórico completo fica em Sobre › Novidades.

## 23. Perfil do Gestor

**Pedido:** "tem que ter no menu direito a opção: Perfil do Gestor, para cadastrar o Gestor, que pode ser trabalhador ou empresa: nome completo, CPF/CNPJ, e-mail, logo, endereço e telefone".

**Executado:** botão do perfil no canto superior direito e item "Perfil do Gestor" no menu. Cadastro com tipo (pessoa ou empresa), nome completo, CPF ou CNPJ com máscara, e-mail, telefone com máscara, endereço e logo. O nome é sugerido como responsável nas novas escalas.

## 24. Diretório e backup semanal

**Pedido:** "precisa também ter uma opção no menu à direita chamada Diretório, que será o local onde o usuário vai informar as pastas onde serão salvos os PDFs por clientes, por rotina, por mês, por semana, e os backups automáticos dos arquivos, que serão semanais. A cada sete dias, ao abrir o EscalaFlow, aparecerá o pop-up perguntando se o usuário deseja fazer backup".

**Executado:** tela Diretório com a pasta dos documentos e a pasta dos backups, e a escolha da organização (cliente, rotina/setor, ano, mês, semana). PDFs e planilhas passam a ser gravados direto na pasta, nas subpastas certas. Janela "Hora do backup semanal" a cada 7 dias. Testado: PDF e XLSX gravados em `Mercado Bom Preço/Todos os setores/2026/12 - Dezembro/`, backup em `2026/` e lembrete exibido após 7 dias, sem repetir depois do backup.

## 25. Trabalhadores dentro da empresa

**Pedido:** "não precisa ter o menu Trabalhadores do lado, esse menu vai para dentro da opção Empresas; ao cadastrar empresa, ela poderá ser clicada nesse painel, e ao abrir aparecerá a opção inserir, excluir e editar trabalhador".

**Executado:** item Trabalhadores removido do menu (computador e celular). Em Empresas, cada cartão é clicável e abre o painel da empresa com "Editar empresa", a lista de trabalhadores com "Inserir trabalhador", "Editar" e "Excluir", e os setores. Ao cadastrar uma empresa nova, o painel abre automaticamente. Também foi corrigida a barra superior, que ficava larga demais em celulares de 375 px.

## 26. Escalas organizadas por empresa

**Pedido:** "nas escalas, aparecerão as empresas cadastradas, e então as escalas".

**Executado:** a tela Escalas mostra primeiro as empresas (com a quantidade de escalas e a última); ao tocar em uma, aparecem as escalas dela, com "Nova escala". O "voltar" do editor retorna às escalas da mesma empresa.

## 27. Atualizar sempre ao fechar e abrir

**Pedido:** "o app deve atualizar sempre que for fechado e aberto".

**Executado:** cada versão publicada gera `versao.json`. Ao abrir o app, ao voltar a ele (app instalado no celular) e ao reconectar à internet, o EscalaFlow compara a versão publicada com a carregada e, se houver nova, recarrega e mostra a janela de novidades. A página passou a ser buscada sem o cache do servidor. Testado com três versões seguidas: ao reabrir, carregou a mais nova; ao voltar ao app, recarregou sozinho; sem versão nova, não recarregou.

## 28. Folga automática e trabalho da mulher

**Pedidos:** "permitir que se marque sem folga, para que a escala seja gerada automática"; "no trabalhador que não for marcado o dia de folga na semana, na hora que for gerar a escala, ele informa automático"; "quando for criar escala, levar em consideração o trabalho da mulher conforme a CLT".

**Executado:** trabalhador sem dia de folga marcado (botão "Automática") tem as folgas escolhidas pelo gerador: no máximo 6 dias seguidos, folgas por semana conforme o regime, cobertura equilibrada e rodízio obrigatório de domingos. Campo Sexo: para mulheres, domingo de folga ao menos a cada 2 semanas (art. 386 da CLT), alerta de dois domingos seguidos e lembrete de amamentação (art. 396). Testado em 4 meses: nenhum caso de 7 dias seguidos, nenhuma mulher com dois domingos seguidos, ninguém com três.

## 29. Tela branca no Assistente de IA

**Relato:** "cliquei no botão Assistente de IA e a tela ficou branca".

**Causa:** a página estava aberta numa versão anterior quando uma nova foi publicada; o arquivo do assistente daquela versão já não existia no servidor e o erro apagava a tela.

**Correção:** módulos carregados sob demanda recarregam o app na versão nova quando o arquivo antigo não existe; proteção de erros com "Recarregar" no lugar da tela branca. Reproduzido e testado: o app recarregou sozinho e o assistente abriu.

## 30. Dias da semana no PDF

**Relato:** "os nomes dos dias da semana estão sendo comidos pelas linhas e barras, organize, para ficar centralizado".

**Correção:** a largura mínima das colunas passou a considerar o nome mais largo (DOM, QUA), o texto é centralizado com respiro e a fonte do cabeçalho é reduzida quando necessário.

## 31. Dias de funcionamento, Ver escalas e Editar

**Pedidos:** "quando clicar no nome da empresa que for pra tela de trabalhadores, ter botão de ir pra escalas"; "no cadastro da empresa, tem que informar com botão quais dias da semana a empresa funciona, com box para marcar todos os dias da semana"; "na rotina escala, o gestor tem que ter a opção de editar a escala".

**Executado:** botão "Ver escalas" no painel da empresa; caixas de dias de funcionamento com "Todos os dias" (nos dias fechados ninguém é escalado; testado com a empresa fechada aos domingos); botão "Editar" em cada escala da lista.

## 32. Botão 12x36 e lançamento automático

**Pedidos:** "quando não for marcado a escala do trabalhador, ele será lançado automático pelo sistema"; "tem que ter um botão escala 12x36 no cadastro do trabalhador".

**Executado:** regime de jornada em botões (5x2, 6x1, 6 horas, 12x36, Personalizada). Trabalhador novo começa com a folga "Automática", lançada pelo sistema ao gerar a escala.

## 33. Um fim de semana de folga por mês

**Pedido:** "o sistema tem que prever que, pelo menos um fim de semana por mês, o trabalhador tem que folgar sábado e domingo".

**Executado:** a folga automática reserva um sábado e domingo de folga por mês para cada trabalhador, escalonando os fins de semana entre as pessoas. A validação avisa quem ficar sem (exceto 12x36). Testado em 6 meses, com e sem funcionamento aos domingos: todos com fim de semana, sem 7 dias seguidos e sem alertas.

## 34. Relatório de horas e faltas

**Pedido:** "tem que ter um botão relatório, para mostrar quantas horas por mês os trabalhadores vão trabalhar, total de horas por semana, total de horas por mês, e no fim do mês quando exportar o relatório, ter a opção de marcar faltas dos trabalhadores".

**Executado:** botão "Relatório" no editor e na lista de escalas. Tabela com horas por semana e no mês, dias de trabalho, faltas e horas trabalhadas, com totais. Marcação de faltas (F/J) por dia, com recálculo. Exportação em Excel (abas Horas e Faltas) e impressão/PDF. Testado: semanas de 40h no 5x2 e 44h/33h no 12x36; duas faltas de 8h reduziram o total em 16h; planilha conferida.

## 35. Boas-vindas: pastas do Diretório

**Pedido:** "no primeiro uso tem que ter no splash screen a importância de definir as pastas do diretório, com a explicação do motivo".

**Executado:** no primeiro uso (e para quem ainda não definiu as pastas), logo após a tela de abertura, aparece a janela "Antes de começar: defina as pastas", explicando que os dados ficam só no aparelho, o backup semanal e a organização dos documentos, com dica de pasta sincronizada na nuvem e botões para escolher as pastas ali mesmo. Aparece uma vez.

## 36. Todos os dias na grade e rolagem horizontal

**Pedido:** "nessa tela, tem que organizar para aparecer todos os dias do mês ou criar uma barra de rolagem horizontal para termos acesso" (com imagem do editor cortado no dia 23).

**Executado:** modo "Mês inteiro" (padrão no computador) com os 31 dias visíveis em tela de 1400 px; modo "Detalhada" com botões "Dias anteriores"/"Próximos dias" e barra de rolagem horizontal sempre visível. Em telas estreitas, a grade compacta também rola.

## 37. Ordem alfabética, por setor e exportação por setor

**Pedido:** "na escala, os nomes podem ser classificados por ordem alfabética ou por escolha de setor, para serem inclusive exportadas por setor".

**Executado:** opção "Ordenar" (inclusão, nome A–Z, setor e nome) guardada na escala e aplicada ao PDF, planilhas e relatório; filtro de setor no editor; escolha do setor na visualização e no relatório para exportar só aquele setor (testado: PDF com "Setor / equipe: Padaria" e XLSX gravado em `.../Padaria/2026/12 - Dezembro/..._Padaria.xlsx`).

## 38. Arrastar a folga e salvar a escala

**Pedido:** "nessa tela, com clique, poderá alterar a escala, arrastando a folga para o dia desejado e depois, salvando a escala".

**Executado:** arrastar com o mouse troca os dois dias da mesma linha; no celular, modo "⇄ MOVER" (toque na origem e no destino). As mudanças da grade ficam em rascunho, destacadas, com "Salvar escala" e "Descartar". Testado: arrastar 02→04, descartar, mover por toque 02→03 e salvar.

## 39. Importar trabalhadores de planilha

**Pedido:** "ter um modelo de planilha para que o cliente insira os dados dos trabalhadores e após seja possível importar essa planilha para dentro da empresa... considerando que as empresas, maioria, já têm planilhas".

**Executado:** botão "Importar planilha" no painel da empresa, com modelo .xlsx (listas de opções e aba de instruções) e leitura de .xlsx/.csv próprios da empresa (reconhece títulos como Funcionário, Cargo, Departamento, Escala). Conferência linha a linha antes de gravar; setores novos criados; trabalhador com o mesmo nome atualizado. Testado com CSV de colunas próprias: 2 importados, 1 recusado por nome sem sobrenome.

## 40. Marcar e excluir todos

**Pedido:** "na tela de trabalhadores, ter a opção de marcando um por um e botão excluir todos".

**Executado:** caixa em cada trabalhador, "Marcar todos", "Excluir marcados" (com confirmação) e "Excluir todos" (pede para digitar EXCLUIR). Os excluídos saem também das escalas.

## 41. 12x36 sem empresa descoberta

**Pedidos:** "na escala 12x36, quando houver, tem que gerar uma escala em que não deixe a empresa descoberta"; "aqui são três vigias, e eles precisam ficar ininterruptamente na empresa... um seguido do outro" (com imagens: os vigias trabalhavam nos mesmos dias e todos folgavam aos domingos).

**Causa:** os vigias tinham o mesmo início de ciclo, e a empresa estava cadastrada como fechada aos domingos, o que tirava também os vigias.

**Executado:** o gerador alterna os ciclos 12x36 coincidentes do mesmo setor (ordenados por turno), gravando o novo início no cadastro; o 12x36 ignora os dias de empresa fechada; a validação "Cobertura 24h" mostra os turnos sem ninguém. Com 3 vigias (2 diurnos, 1 noturno): nenhum dia sem vigia, mas uma noite a cada 2 dias descoberta. Isso é matemático: 24h contínuas em 12x36 exigem 4 pessoas.

## 42. IA local que funcione no Mac, com caixa de conversa

**Pedido:** "a IA local não está funcionando normalmente no mac, pede para inserir um comando no terminal e mesmo assim não funciona, quero que isso seja normalizado, seja simplificado, que a IA local de fato auxilie na escala, inclusive com box de comunicação para que o usuário informe coisas sobre a escala."

**Causa:** o Ollama do Mac recusava o site (erro 403) mesmo com o comando `launchctl setenv OLLAMA_ORIGINS`, porque o aplicativo Ollama não repassa essa variável sem ser reiniciado do jeito certo. Além disso, a IA pequena precisava montar a escala inteira sozinha, o que ela faz mal.

**Executado:** novo Assistente da escala, uma caixa de conversa lateral que entende os pedidos comuns em português na hora, sem instalar nada. Quem altera a escala é o EscalaFlow, conferindo as regras trabalhistas. A IA avançada ficou opcional e só traduz pedidos livres em ações. Sem nenhuma instrução de Terminal.

## 43. "Primeiros passos" sempre visível

**Pedido:** "no painel, mesmo depois de cumprir os passos, fica mostrando, primeiros passos".

**Executado:** o quadro some quando a empresa, os trabalhadores e a primeira escala estão cadastrados (setores são opcionais).

## 44. Assistente que modifique, calcule e revise

**Pedido:** "A IA do EscalaFlow não é boa e não faz muita coisa. Quero que ela modifique, calcule, reveja e etc."

**Executado:** o assistente passou a revisar a escala com nota e seções (regras, cobertura, horas, domingos), otimizar as folgas por busca local (trocas na mesma semana, alertas pesam mais que equilíbrio), corrigir alertas incluindo o fim de semana de folga, calcular horas, horas extras, cobertura e domingos em tabelas, aceitar pedidos para setores e grupos, vários pedidos de uma vez e desfazer. Na escala de demonstração: "otimizar incluindo folgas fixas" levou os alertas de 9 para 0.

## 45. Configurações: escolher a IA, inclusive Claude, GPT, Gemini e Llama

**Pedidos:** "esse assistente de IA não serve para nada. Ele não modifica e não ajuda em nada. Crie a aba configurações, para o usuário escolher navegador padrão e usar a IA local ou não, ou integrar com uma IA melhor, tipo o Claude"; "pode integrar com Gemini, GPT, Claude, Copilot"; "incluir IA local, Llama, nas opções".

**Executado:** nova tela Configurações com seis opções de IA. Com Claude, GPT ou Gemini, a IA recebe a escala inteira e planeja as mudanças, e o EscalaFlow confere os alertas e pede correção. O Copilot não tem API aberta; a opção GPT usa os mesmos modelos. O navegador padrão não pode ser trocado por um site: a tela mostra o navegador em uso e o caminho no sistema. Testado com respostas simuladas do GPT (sem chave real); falta testar com uma chave real.

## 46. Instalar as IAs locais gratuitas

**Pedido:** "tem que ter a opção de instalar as IAs locais gratuitas".

**Executado:** em Configurações, um bloco lista Qwen 2.5 (3B e 1.5B) e Llama 3.2 (3B e 1B) com tamanho, memória necessária, situação (instalado, em uso) e os botões Instalar, Usar este e Remover. Ao instalar, a opção de IA do assistente muda sozinha para a família instalada.

---

## Pendências e observações

| Item | Situação |
|---|---|
| Abrir o ODS no LibreOffice | Não conferido visualmente (LibreOffice não instalado nesta máquina) |
| Pasta `Criador/` | Fora do Git (`.gitignore`) até decisão sobre publicá-la |
| `node_modules` na pasta do Google Drive | Milhares de arquivos sincronizados; recomenda-se excluir da sincronização ou mover o projeto |
