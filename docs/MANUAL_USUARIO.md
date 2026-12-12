# Manual do usuário

Guia prático do EscalaFlow para quem vai usar o sistema no dia a dia. Não é preciso conhecimento técnico.

[← Central de documentação](README.md) · [README principal](../README.md)

> [!NOTE]
> As imagens são capturas reais do aplicativo, com dados fictícios de demonstração.

## Sumário

1. [Primeiros passos](#capítulo-1-primeiros-passos)
2. [Cadastro do usuário](#capítulo-2-cadastro-do-usuário)
3. [Configuração inicial](#capítulo-3-configuração-inicial)
4. [Cadastro de empresas](#capítulo-4-cadastro-de-empresas)
5. [Cadastro de trabalhadores](#capítulo-5-cadastro-de-trabalhadores)
6. [Cadastro de equipes e setores](#capítulo-6-cadastro-de-equipes-e-setores)
7. [Configuração das jornadas](#capítulo-7-configuração-das-jornadas)
8. [Criação de escalas](#capítulo-8-criação-de-escalas)
9. [Distribuição automática de folgas](#capítulo-9-distribuição-automática-de-folgas)
10. [Escala 5x2](#capítulo-10-escala-5x2)
11. [Escala 6x1](#capítulo-11-escala-6x1)
12. [Jornada de seis horas](#capítulo-12-jornada-de-seis-horas)
13. [Escala 12x36](#capítulo-13-escala-12x36)
14. [Jornadas personalizadas](#capítulo-14-jornadas-personalizadas)
15. [Compensação de jornada](#capítulo-15-compensação-de-jornada)
16. [Validação trabalhista](#capítulo-16-validação-trabalhista)
17. [Visualização e edição das escalas](#capítulo-17-visualização-e-edição-das-escalas)
18. [Exportação em PDF](#capítulo-18-exportação-em-pdf)
19. [Exportação em Excel e LibreOffice](#capítulo-19-exportação-em-excel-e-libreoffice)
20. [Armazenamento de documentos](#capítulo-20-armazenamento-de-documentos)
21. [Backup e restauração](#capítulo-21-backup-e-restauração)
22. [Funcionamento offline](#capítulo-22-funcionamento-offline)
23. [Solução de problemas](#capítulo-23-solução-de-problemas)

---

## Capítulo 1: Primeiros passos

O EscalaFlow funciona no navegador do computador ou do celular e pode ser instalado como aplicativo.

1. Abra o EscalaFlow em https://oliveiracarlosadv.github.io/EscalaFlow/app/ (a página inicial, com apresentação, fica em https://oliveiracarlosadv.github.io/EscalaFlow/).
   No computador, uma tela de abertura com o nome do app e o crédito do criador aparece por alguns instantes (um clique a dispensa).

![Tela de abertura](images/tela-splash.jpg)
2. No primeiro uso, a janela **Antes de começar: defina as pastas** explica por que escolher as pastas do Diretório: os dados ficam só no aparelho, e a pasta de backup (de preferência sincronizada com Google Drive, OneDrive ou Dropbox) evita perder o trabalho. Escolha as pastas ali mesmo, ou toque em **Agora não** e faça depois no menu **Diretório**.

![Boas-vindas: pastas do Diretório](images/tela-boas-vindas-diretorio.jpg)
3. A tela **Início** mostra os números do cadastro e a lista **Primeiros passos**. Siga essa lista na ordem.
4. No computador, a navegação fica no menu lateral. No celular, fica na barra inferior; **Backup**, **Manual** e **Sobre** estão em **Mais**.

![Tela inicial](images/tela-inicio.jpg)

**Instalar como aplicativo**

1. Toque em **Instalar app** (barra superior ou menu Mais).
2. Se aparecer **Instalar agora**, toque e confirme.
3. Se não aparecer, escolha a aba do seu aparelho (**Android**, **iPhone/iPad** ou **Computador**) e siga o passo a passo exibido. No iPhone, a instalação só é possível pelo Safari (Compartilhar › Adicionar à Tela de Início).

![Guia de instalação](images/tela-instalar.jpg)

No celular, a tela é fixa: a barra superior e a navegação inferior não se movem, e só o conteúdo rola.

<img src="images/celular-inicio.jpg" alt="EscalaFlow no celular" width="300">

[↑ Sumário](#sumário) · [Próximo →](#capítulo-2-cadastro-do-usuário)

## Capítulo 2: Cadastro do usuário

O cadastro de quem elabora as escalas fica em **Perfil do Gestor**: botão redondo no canto superior direito ou item do menu (no celular: **Mais › Perfil do Gestor**).

1. Escolha o tipo: **Pessoa (trabalhador)** ou **Empresa**.
2. Preencha **nome completo** (ou razão social), **CPF** ou **CNPJ**, **e-mail**, **telefone**, **endereço** e, se quiser, a **logo ou foto** (PNG ou JPG, reduzida automaticamente).
3. Toque em **Salvar perfil**.

O nome do gestor é sugerido como responsável pela elaboração nas novas escalas. O perfil fica no aparelho e entra no backup.

> [!IMPORTANT]
> **FUTURA IMPLEMENTAÇÃO.** Ainda não há login nem conta na nuvem. Quem abre o aplicativo no aparelho tem acesso aos dados guardados nele. Proteja o aparelho com senha ou biometria.

[← Anterior](#capítulo-1-primeiros-passos) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-3-configuração-inicial)

## Capítulo 3: Configuração inicial

A configuração inicial consiste em cadastrar, nesta ordem:

1. A empresa ([Capítulo 4](#capítulo-4-cadastro-de-empresas)).
2. Os setores ou equipes, se houver ([Capítulo 6](#capítulo-6-cadastro-de-equipes-e-setores)).
3. Os trabalhadores e suas jornadas ([Capítulos 5](#capítulo-5-cadastro-de-trabalhadores) e [7](#capítulo-7-configuração-das-jornadas)).

Não há outras configurações gerais. As preferências de cada escala (papel, cores, coluna de ciência) são escolhidas na própria escala.

[← Anterior](#capítulo-2-cadastro-do-usuário) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-4-cadastro-de-empresas)

## Capítulo 4: Cadastro de empresas

1. Abra **Empresa** e toque em **Nova empresa**.
2. Preencha:
   - **Nome fantasia** (obrigatório);
   - **Razão social**;
   - **CNPJ** (a máscara é aplicada automaticamente);
   - **Responsável pela elaboração**: nome sugerido nas novas escalas;
   - **Logomarca**: imagem PNG ou JPG. Ela é reduzida automaticamente para no máximo 480 pixels.
3. Toque em **Salvar**.

**Dias de funcionamento:** marque os dias em que a empresa funciona (ou **Todos os dias**). Nos dias em que ela fecha, ninguém é escalado, e a folga automática aproveita esses dias.

Esses dados formam o cabeçalho de todos os documentos.

![Tela de empresas](images/tela-empresas.jpg)

**Painel da empresa:** em **Empresas**, cada empresa aparece num cartão com a quantidade de trabalhadores. Toque no cartão para abrir o painel dela, com os dados (botão **Editar empresa**), os **trabalhadores** e os **setores**.

**Várias empresas:** cadastre quantas quiser. A empresa aberta passa a ser a ativa, que também pode ser trocada no seletor da barra superior.

**Excluir:** no painel da empresa, o ícone de lixeira apaga a empresa com seus setores, trabalhadores e escalas, após confirmação. A ação não pode ser desfeita; faça um backup antes.

[← Anterior](#capítulo-3-configuração-inicial) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-5-cadastro-de-trabalhadores)

## Capítulo 5: Cadastro de trabalhadores

Os trabalhadores ficam **dentro da empresa** (não há mais o item Trabalhadores no menu).

1. Abra **Empresas** e toque na empresa para abrir o painel dela.
2. Toque em **Inserir trabalhador**.
3. Informe o **nome completo**. O sistema exige nome e sobrenome, porque a escala não apresenta trabalhadores só pelo primeiro nome.
4. Informe a **função ou cargo** e, se houver, o **setor**.
5. Configure a jornada ([Capítulo 7](#capítulo-7-configuração-das-jornadas)).
6. Toque em **Salvar**.

Cada pessoa da lista tem os botões **Editar** e **Excluir**.

**Excluir vários:** marque as caixas ao lado dos nomes (ou **Marcar todos**) e toque em **Excluir marcados**. **Excluir todos** apaga todos os trabalhadores da empresa e pede que você digite EXCLUIR para confirmar. As exclusões não podem ser desfeitas: faça um backup antes.

### Importar trabalhadores de planilha

Para não cadastrar um por um:

1. No painel da empresa, toque em **Importar planilha**.
2. Toque em **Baixar planilha modelo** e preencha uma pessoa por linha (a aba **Instruções** explica cada coluna). Se a empresa já tem uma planilha, use-a: basta ter uma coluna de nome. O EscalaFlow reconhece títulos como Nome, Funcionário, Colaborador, Cargo, Função, Setor, Departamento, Escala, Entrada, Saída, Intervalo, Folga e Sexo.
3. Toque em **Escolher planilha** (.xlsx ou .csv). Arquivos .xls e .ods devem ser salvos antes como .xlsx.
4. Confira a tabela: cada linha aparece como **Novo**, **Atualizar** (já existe alguém com o mesmo nome), **Ignorar** ou **Erro** (por exemplo, nome sem sobrenome ou horário inválido). Linhas com erro não são importadas.
5. Toque em **Importar**. Setores que não existem são criados.

| Coluna | Se ficar vazia |
|---|---|
| Função | "Não informada" |
| Regime | 5x2 |
| Entrada, saída, intervalo | Padrão do regime |
| Dias de folga | Folga automática |
| Início do ciclo 12x36 | Data da importação |
| Situação | Ativo |

![Importar trabalhadores](images/tela-importar-trabalhadores.jpg)

![Cadastro de trabalhador](images/tela-novo-trabalhador.jpg)

A lista mostra o resumo da jornada de cada pessoa e permite buscar por nome ou função e filtrar por setor.

![Lista de trabalhadores](images/tela-trabalhadores.jpg)

**Inativar:** em **Situação**, escolha **Inativo**. A pessoa continua nas escalas existentes, mas não entra nas novas.

[← Anterior](#capítulo-4-cadastro-de-empresas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-6-cadastro-de-equipes-e-setores)

## Capítulo 6: Cadastro de equipes e setores

1. Abra **Empresas** e toque na empresa.
2. No painel, em **Setores e equipes**, digite o nome (ex.: Atendimento, Padaria) e toque em **Adicionar**.
3. Para remover, use a lixeira ao lado do setor. Os trabalhadores daquele setor ficam "sem setor".

Com setores, é possível emitir uma escala por equipe, o que ajuda a manter o documento legível em folha A4.

[← Anterior](#capítulo-5-cadastro-de-trabalhadores) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-7-configuração-das-jornadas)

## Capítulo 7: Configuração das jornadas

No cadastro do trabalhador:

| Campo | Função |
|---|---|
| Regime de jornada | Botões 5x2, 6x1, 6 horas, 12x36 e Personalizada. Ao trocar, o sistema sugere os horários |
| Entrada e Saída | Horário padrão do trabalhador. Saída menor que a entrada indica jornada que vira a noite |
| Intervalo (minutos) | Descontado do cálculo das horas trabalhadas na validação |
| Sexo | Feminino aplica as regras do trabalho da mulher (CLT, arts. 372 a 401) |
| Amamentação até | Só para mulheres: data em que o filho completa 6 meses (art. 396 da CLT) |
| Dias de folga semanal | Dias fixos de descanso ou **Automática** (nenhum dia marcado) |
| Folgas por semana | Na folga automática: quantas folgas por semana (2 no 5x2; 1 nos demais) |
| Primeiro dia de trabalho do ciclo | Somente no 12x36: data a partir da qual o sistema alterna trabalho e descanso |

**Folga automática.** Se nenhum dia de folga for marcado, o sistema escolhe as folgas ao gerar a escala, nesta ordem de prioridade:

1. nunca 7 dias seguidos de trabalho (art. 67 da CLT);
2. a quantidade de folgas de cada semana (segunda a domingo), descontando os dias em que a empresa fecha, férias e afastamentos;
3. folgas nos dias com menos gente ausente (cobertura equilibrada);
4. rodízio de domingos: mulheres folgam ao menos um domingo a cada 2 semanas (art. 386 da CLT) e os demais a cada 3 semanas (Lei 10.101/2000, art. 6º, parágrafo único);
5. no 5x2, as duas folgas preferencialmente juntas;
6. ao menos **um fim de semana completo (sábado e domingo) de folga por mês**, escalonado entre as pessoas.

O trabalhador novo já vem com a folga em **Automática**.

**Trabalho da mulher.** Com o sexo **Feminino**, a validação avisa quando há dois domingos seguidos de trabalho (revezamento quinzenal, art. 386 da CLT) e, se houver data de amamentação, lembra os dois descansos especiais de 30 minutos por jornada até o filho completar 6 meses (art. 396 da CLT).

[← Anterior](#capítulo-6-cadastro-de-equipes-e-setores) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-8-criação-de-escalas)

## Capítulo 8: Criação de escalas

1. Abra **Escalas**. Aparecem as empresas cadastradas, com a quantidade de escalas de cada uma.
2. Toque na empresa para ver as escalas dela e toque em **Nova escala**.
3. Escolha **mês**, **ano** e **setor** (ou "Todos os setores").
4. Confira o **responsável pela elaboração** e o **esquema de cores**.
5. Marque, se desejar:
   - **Marcar feriados nacionais como FERIADO** (exceto 12x36);
   - **Incluir coluna de ciência/assinatura dos trabalhadores**.
6. Toque em **Criar e montar**. O editor da escala abre já preenchido.

![Nova escala](images/tela-nova-escala.jpg)

Cada escala recebe um número de identificação no formato `EF-AAAAMM-001`.

Na lista de escalas, **Próximo mês** cria a escala do mês seguinte com os mesmos trabalhadores ativos.

![Lista de escalas](images/tela-escalas.jpg)

[← Anterior](#capítulo-7-configuração-das-jornadas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-9-distribuição-automática-de-folgas)

## Capítulo 9: Distribuição automática de folgas

A montagem automática usa os **dias de folga cadastrados** de cada trabalhador (ou a alternância do 12x36) para preencher o mês inteiro.

1. No editor, toque em **Montar automaticamente**.
2. Escolha se deseja marcar feriados nacionais e se deseja **manter FÉRIAS, AFAST. e COMP. já lançados**.
3. Toque em **Montar escala**. Alterações manuais dos demais dias são substituídas.

**Assistente da escala (conversa)**

No editor, clique em **Assistente**. Abre uma caixa de conversa ao lado da grade, que funciona na hora, sem instalar nada e sem Terminal.

1. Escreva o pedido do seu jeito, por exemplo:
   - *"Folga para a Ana no dia 24"* (compensada em outra folga da mesma semana, se não criar alerta)
   - *"Bia trabalha no dia 13 no lugar da Ana"* · *"Trocar a folga do João do dia 10 para o dia 12"*
   - *"Maria de férias do dia 15 ao 30"* · *"Carlos de atestado a partir do dia 26"*
   - *"Pedro entra às 10h e sai às 18h no dia 5"* · *"A Ana não pode trabalhar aos sábados"*
   - *"Pelo menos 3 pessoas por dia"* · *"Corrigir os alertas"* · *"Montar de novo"*
2. Pergunte: *"Quem folga no dia 25?"*, *"Quantas horas a Ana faz?"*, *"Quais os alertas?"*.
3. Informe coisas sobre a escala: *"Anotar no dia 24: inventário"* vai para as **observações** do documento.
4. Revise, otimize e calcule:
   - *"Revisar a escala"*: nota de 0 a 10 e o que precisa de atenção (regras, cobertura por setor, horas, domingos), com botões para resolver.
   - *"Otimizar a escala"*: troca folgas dentro da mesma semana para zerar alertas e equilibrar os dias (folgas fixas do cadastro só mudam com *"otimizar incluindo folgas fixas"*). *"Corrigir os alertas"* também garante um fim de semana de folga no mês.
   - *"Calcular horas"*, *"Horas extras"*, *"Cobertura por dia"*, *"Domingos trabalhados"*: tabelas na conversa.
   - Grupos: *"Padaria folga no dia 25"*, *"todos de folga no dia 31"*, *"as mulheres folgam dia 27"*. Vários pedidos de uma vez, separados por ponto e vírgula. *"Desfazer"* volta a última alteração do assistente.
5. Confira as alterações e os alertas antes e depois e clique em **Aplicar** ou **Descartar**. O que for aplicado entra na grade como alteração não salva: clique em **Salvar escala**.

![Assistente da escala](images/tela-assistente.jpg)

**Escolha da IA (menu Configurações):**

| Opção | Custo | Os dados saem do aparelho? |
|---|---|---|
| Sem IA (modo rápido) | Grátis | Não |
| Qwen no computador / Llama (Meta) no computador | Grátis (download único de 0,9 a 1,9 GB) | Não |
| Claude (Anthropic), GPT (OpenAI) ou Gemini (Google) | Pago por uso na sua conta (o Gemini tem cota gratuita) | Sim, a escala aberta vai ao provedor escolhido |

Para Claude, GPT ou Gemini: crie uma chave de API no site do provedor (o link aparece na tela), cole em **Configurações** e clique em **Conectar**; depois escolha o modelo. A chave fica só neste navegador e não entra no backup. Com essas IAs, escreva do seu jeito; se a proposta criar alertas, o EscalaFlow pede à IA para corrigir antes de mostrar. Para instalar a IA no computador (Qwen ou Llama), use **Configurações › Instalar IAs gratuitas no computador**: clique em **Instalar** no modelo desejado (também é possível pelo próprio assistente). Requer Chrome ou Edge atualizados, em computador; **Remover** libera o espaço. Detalhes em [ASSISTENTE_IA.md](ASSISTENTE_IA.md).

**Navegador padrão:** um site não pode trocar o navegador padrão do aparelho. Em **Configurações** aparecem o navegador em uso e o caminho para trocar o padrão no seu sistema.

> [!IMPORTANT]
> **FUTURA IMPLEMENTAÇÃO:** distribuição automática das folgas com garantia de cobertura mínima por dia, sem depender de pedido à IA. Hoje a montagem usa as folgas do cadastro e a IA faz ajustes sob demanda.

[← Anterior](#capítulo-8-criação-de-escalas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-10-escala-5x2)

## Capítulo 10: Escala 5x2

Cinco dias de trabalho e dois de folga por semana.

1. No cadastro do trabalhador, escolha o regime **5x2**.
2. O sistema sugere 08:00 às 17:00, com 60 minutos de intervalo, e folgas no sábado e no domingo.
3. Ajuste horários e marque os dois dias de folga desejados.

[← Anterior](#capítulo-9-distribuição-automática-de-folgas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-11-escala-6x1)

## Capítulo 11: Escala 6x1

Seis dias de trabalho e uma folga semanal.

1. Escolha o regime **6x1**.
2. O sistema sugere 08:00 às 16:20 com 60 minutos de intervalo (7h20 por dia, 44 horas por semana) e folga no domingo.
3. Marque o dia de folga semanal.

[← Anterior](#capítulo-10-escala-5x2) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-12-jornada-de-seis-horas)

## Capítulo 12: Jornada de seis horas

1. Escolha o regime **Jornada de 6 horas**.
2. O sistema sugere 08:00 às 14:15 com intervalo de 15 minutos (6 horas efetivas) e folga no domingo.
3. Ajuste horários e folga.

[← Anterior](#capítulo-11-escala-6x1) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-13-escala-12x36)

## Capítulo 13: Escala 12x36

Doze horas de trabalho seguidas de 36 horas de descanso.

1. Escolha o regime **12x36**. O sistema sugere 07:00 às 19:00.
2. Informe o **primeiro dia de trabalho do ciclo**. A partir dessa data o sistema alterna um dia de trabalho e um de descanso, inclusive entre meses.
3. Feriados não são marcados automaticamente para quem está em 12x36, pois o art. 59-A da CLT considera compensados os feriados trabalhados nesse regime.
4. O 12x36 segue o ciclo mesmo nos dias em que a empresa está fechada (vigias e portaria guardam a empresa fechada).

**Cobertura sem dia descoberto.** Quando há dois ou mais trabalhadores 12x36 no mesmo setor e os ciclos coincidem (todos folgam nos mesmos dias), o gerador alterna os ciclos, um seguido do outro, e grava o novo primeiro dia do ciclo no cadastro. O aviso aparece ao montar a escala.

| Trabalhadores 12x36 | Resultado |
|---|---|
| 2 (1 diurno e 1 noturno) | Todo dia tem um deles; os turnos se alternam |
| 3 (ex.: 2 diurnos e 1 noturno) | Dia e noite, depois dia; um turno de 12h a cada 2 dias fica descoberto |
| 4 (2 diurnos e 2 noturnos) | Cobertura contínua, 24h todos os dias |

A conta é fixa: cada pessoa trabalha 12h a cada 48h, então a cobertura de 24h exige 4 pessoas. A validação avisa, em **Cobertura 24h**, os turnos sem ninguém.

[← Anterior](#capítulo-12-jornada-de-seis-horas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-14-jornadas-personalizadas)

## Capítulo 14: Jornadas personalizadas

1. Escolha o regime **Personalizada**.
2. Defina livremente horários, intervalo e quantos dias de folga semanal quiser.
3. Para dias com horário diferente do padrão, use o editor ([Capítulo 17](#capítulo-17-visualização-e-edição-das-escalas)).

[← Anterior](#capítulo-13-escala-12x36) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-15-compensação-de-jornada)

## Capítulo 15: Compensação de jornada

O código **COMP.** marca um dia de compensação.

1. No editor, escolha **COMP.** na barra de códigos.
2. Toque nos dias de compensação de cada trabalhador.
3. Se precisar, registre o motivo com uma anotação ([Capítulo 17](#capítulo-17-visualização-e-edição-das-escalas)).

> [!IMPORTANT]
> **FUTURA IMPLEMENTAÇÃO:** banco de horas com saldo e controle automático de compensações. Hoje o COMP. é uma marcação no calendário.

[← Anterior](#capítulo-14-jornadas-personalizadas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-16-validação-trabalhista)

## Capítulo 16: Validação trabalhista

Acima da grade, uma faixa mostra quantos alertas existem. Toque nela para ver os detalhes. As células envolvidas ficam contornadas em vermelho e o nome do trabalhador mostra a quantidade de alertas.

![Validação trabalhista](images/tela-validacao.jpg)

O sistema verifica:

| Regra | Limite | Fundamento |
|---|---|---|
| Jornada diária | 10h (8h + 2h extras); 12h no 12x36 | Art. 59 e 59-A da CLT |
| Interjornada | Mínimo de 11h entre jornadas | Art. 66 da CLT |
| Descanso semanal | No máximo 6 dias seguidos de trabalho | Art. 67 da CLT; OJ 410 SDI-1/TST |
| Jornada semanal | 44h por semana (segunda a domingo) | Art. 7º, XIII, CF |
| Domingo (mulher) | Não trabalhar dois domingos seguidos | Art. 386 da CLT |
| Amamentação | Dois descansos de 30 min por jornada até 6 meses | Art. 396 da CLT |
| Fim de semana | Ao menos um sábado e domingo de folga no mês (exceto 12x36) | Regra do EscalaFlow |

> [!WARNING]
> Os alertas são apoio à conferência. Não substituem a análise jurídica do caso concreto nem as regras de convenções e acordos coletivos.

Detalhes em [REGRAS_TRABALHISTAS.md](REGRAS_TRABALHISTAS.md).

[← Anterior](#capítulo-15-compensação-de-jornada) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-17-visualização-e-edição-das-escalas)

## Capítulo 17: Visualização e edição das escalas

![Editor da escala](images/tela-editor.jpg)

**Ver todos os dias, ordenar e filtrar**

Acima da grade ficam as opções de exibição:

| Opção | O que faz |
|---|---|
| **Mês inteiro** | Mostra todos os dias do mês na tela, com células compactas (FOL, FER, FÉR…). Passe o mouse para ver o nome completo |
| **Detalhada** | Células maiores. Use **◀ Dias anteriores** e **Próximos dias ▶** ou a barra de rolagem horizontal |
| **Ordenar** | Ordem de inclusão, **Nome (A–Z)** ou **Setor e nome**. A ordem vale também para PDF, planilhas e relatório |
| **Setor** | Mostra só os trabalhadores de um setor (aparece quando a escala tem mais de um) |

![Grade no modo Mês inteiro](images/tela-grade-mes-inteiro.jpg)

**Exportar por setor:** em **Visualizar e exportar** (ou no **Relatório**), escolha **Setor: …**. O PDF e as planilhas saem só com aquele setor, com o nome do setor no cabeçalho e no arquivo, gravados na subpasta do setor.

**Arrastar a folga para outro dia**

No computador, segure a célula (por exemplo, a FOLGA) e arraste até o dia desejado na mesma linha: os dois dias trocam de lugar. No celular, escolha **⇄ MOVER**, toque na folga e depois no dia. As células alteradas ficam com borda laranja e aparece a barra **alterações não salvas**: toque em **Salvar escala** para gravar ou **Descartar** para voltar. Se você sair do editor sem salvar, as alterações são salvas automaticamente para não se perderem.

**Aplicar códigos**

1. Escolha um código na barra: **TRABALHO**, **FOLGA**, **COMP.**, **FERIADO**, **FÉRIAS** ou **AFAST.**
2. Toque nas células para aplicar.
3. Para **TRABALHO** com horário diferente do cadastro, desmarque **Horário do cadastro** e informe entrada e saída.

**Esquema de cores**

Escolha em **Esquema de cores** como os dias aparecem na tela e nos documentos:

| Esquema | Indicado para |
|---|---|
| Suave (padrão) | Impressão colorida, aparência discreta |
| Folgas em destaque | Identificar rapidamente as folgas e ausências |
| Acessível (daltonismo) | Leitura por pessoas com daltonismo (paleta Okabe-Ito) |
| Preto e branco | Impressoras sem cor |

**Anotações no calendário**

1. Para anotar algo para **todos** em um dia (ex.: inventário), toque no **cabeçalho do dia**.
2. Para anotar algo de **um trabalhador** em um dia (ex.: consulta médica), escolha **ANOTAR** e toque na célula.
3. Escreva o texto (até 300 caracteres) e toque em **Salvar**. Para remover, abra a anotação e toque em **Apagar**.

![Anotação de um dia](images/tela-anotacao.jpg)

Células e dias anotados ganham um triângulo vermelho no canto. Todas as anotações ficam listadas em **Anotações do mês** e saem numeradas no documento, na seção **OBSERVAÇÕES**.

![Anotações do mês](images/tela-anotacoes-mes.jpg)

**Outras ações**

- **Adicionar trabalhador à escala:** inclui um trabalhador ativo que não estava na escala.
- **×** ao lado do nome: retira o trabalhador da escala.
- **Coluna de ciência dos trabalhadores:** inclui ou retira a coluna de assinatura no documento.

No celular, a grade rola para os lados e a coluna com os nomes fica fixa.

<img src="images/celular-editor.jpg" alt="Editor no celular" width="300">

[← Anterior](#capítulo-16-validação-trabalhista) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-18-exportação-em-pdf)

## Capítulo 18: Exportação em PDF

### Relatório de horas e faltas

No editor (ou na lista de escalas), toque em **Relatório**. Para cada trabalhador aparecem as horas de cada semana (segunda a domingo, dentro do mês), o total do mês, os dias de trabalho, as faltas e as horas trabalhadas, além dos totais da equipe. Semana acima de 44h fica em vermelho.

![Relatório de horas](images/tela-relatorio.jpg)

**Marcar faltas:** toque em **Marcar faltas** e no dia de trabalho. Um toque marca **F** (falta), outro marca **J** (falta justificada), o terceiro desmarca. Dias de folga ficam bloqueados. As horas trabalhadas são o total escalado menos as faltas.

![Marcação de faltas](images/tela-relatorio-faltas.jpg)

**Exportar:** **Exportar Excel** gera uma planilha com as abas **Horas** e **Faltas** (data, dia, tipo e horas não trabalhadas), gravada na pasta do Diretório. **Imprimir / PDF** imprime a tabela em A4 paisagem.

### PDF da escala

1. No editor, toque em **Visualizar e exportar**.
2. Confira a prévia. Ela é o próprio PDF desenhado na tela, portanto a impressão sai igual.
3. Escolha o papel (**A4** ou **A3**) e o esquema de cores.
4. Toque em **Baixar PDF** ou em **Imprimir**. No celular, **Imprimir** abre o PDF no visualizador do sistema, que oferece a impressão; use **Ampliar prévia** para ler os detalhes.

![Visualização prévia](images/tela-visualizacao.jpg)

**Regras do documento**

- Sempre uma única folha, em paisagem.
- Cabeçalho com logomarca, nome fantasia, razão social, CNPJ, setor, título, mês de referência, data de emissão e número da escala.
- Rodapé com legenda, responsável e campo de assinatura, data de emissão, número da escala e, se marcada, a nota sobre a coluna de ciência.
- O sistema ajusta colunas e fontes para caber. Se não for possível manter a leitura em A4, aparece um aviso com o botão **Usar A3 em paisagem**.
- Com muitos dias e pessoas, o documento passa para o **modo compacto**: uma coluna **HORÁRIO** mostra o turno habitual de cada pessoa e os dias com esse turno aparecem como **T**. Os códigos ficam abreviados (F, C, FER, FÉR, AF), conforme a legenda.

Exemplo real gerado pelo sistema:

![Exemplo de escala em A4](images/exemplo-escala-a4.png)

Mesmo documento com o esquema **Folgas em destaque** e anotações:

![Exemplo com folgas em destaque](images/exemplo-escala-folgas-destaque.png)

[← Anterior](#capítulo-17-visualização-e-edição-das-escalas) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-19-exportação-em-excel-e-libreoffice)

## Capítulo 19: Exportação em Excel e LibreOffice

1. Na visualização, toque em **Excel (XLSX)** ou **LibreOffice (ODS)**.
2. O arquivo é baixado com o nome `Escala_<número>_<mês>_<ano>`.

As planilhas mantêm a estrutura do PDF: cabeçalho, cores, legenda, observações e assinaturas, configuradas para imprimir em uma página paisagem no papel escolhido. No XLSX, as anotações individuais também aparecem como comentário da célula.

Limitações conhecidas: no ODS, a posição exata da logomarca pode variar conforme a versão do LibreOffice; a aparência final depende da fonte Arial instalada no computador.

[← Anterior](#capítulo-18-exportação-em-pdf) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-20-armazenamento-de-documentos)

## Capítulo 20: Armazenamento de documentos

O EscalaFlow guarda os **dados** das escalas, não os arquivos gerados. Um PDF, XLSX ou ODS pode ser gerado de novo a qualquer momento pela tela de visualização. Os arquivos baixados ficam na pasta de downloads do aparelho.

> [!IMPORTANT]
> **FUTURA IMPLEMENTAÇÃO:** arquivo de documentos emitidos dentro do aplicativo (histórico de versões assinadas).

[← Anterior](#capítulo-19-exportação-em-excel-e-libreoffice) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-21-backup-e-restauração)

## Capítulo 21: Backup e restauração

Os dados ficam somente no navegador do aparelho em uso. Limpar os dados do navegador, desinstalar o app ou trocar de aparelho apaga as informações se não houver backup.

**Gerar backup**

1. Abra **Backup** (no celular: **Mais › Backup**).
2. Toque em **Baixar backup**. Um arquivo `EscalaFlow_backup_AAAA-MM-DD.json` é salvo.
3. Guarde o arquivo em local seguro (ex.: nuvem da empresa).

**Restaurar**

1. Em **Backup**, toque em **Escolher arquivo** e selecione o backup.
2. Confira o resumo e confirme. Os dados atuais do aparelho são **substituídos**.

**Diretório: pastas e backup semanal**

Em **Diretório** (no celular: **Mais › Diretório**) você escolhe onde o EscalaFlow grava os arquivos:

| Opção | Função |
|---|---|
| Pasta dos documentos | Onde ficam os PDFs e as planilhas das escalas |
| Pasta dos backups | Onde ficam os backups (`.json`), em subpastas por ano |
| Organização | Subpastas por cliente (empresa), por rotina (setor), por ano, por mês e por semana (semana em que o arquivo foi gerado) |

Exemplo: `Escalas Clientes / Mercado Bom Preço / Padaria / 2026 / 12 - Dezembro / Escala_EF-202612-001_Dezembro_2026.pdf`.

A escolha de pastas funciona no **Google Chrome** e no **Microsoft Edge** do computador. Nos outros navegadores e no celular, os arquivos vão para a pasta de downloads, com a organização no nome do arquivo. Na primeira gravação de cada sessão, o navegador pode pedir para confirmar o acesso à pasta.

**Backup semanal:** a cada 7 dias, ao abrir o EscalaFlow, aparece a janela **"Hora do backup semanal"** perguntando se você deseja fazer o backup. **Sim, fazer backup** grava na pasta dos backups; **Lembrar amanhã** adia por um dia.

![Diretório](images/tela-diretorio.jpg)

![Lembrete semanal de backup](images/tela-lembrete-backup.jpg)

**Mesmos dados no computador e no celular**

> [!IMPORTANT]
> O computador e o celular **não se sincronizam sozinhos**: cada aparelho guarda os próprios dados. Para que o uso no celular seja idêntico ao do PC (e vice-versa), faça o backup em um e restaure no outro.

1. No aparelho com as alterações mais recentes, abra **Backup** e toque em **Baixar backup**.
2. Envie o arquivo ao outro aparelho (e-mail, WhatsApp, Google Drive, cabo USB).
3. No outro aparelho, abra **Backup › Restaurar backup** e selecione o arquivo.

Vale nos dois sentidos: **do PC para o celular** e **do celular para o PC**. Repita sempre que fizer alterações e restaure sempre a partir do aparelho mais atualizado, porque a restauração substitui os dados.

![Backup](images/tela-backup.jpg)

[← Anterior](#capítulo-20-armazenamento-de-documentos) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-22-funcionamento-offline)

## Capítulo 22: Funcionamento offline

Depois de aberto uma vez com internet, o EscalaFlow fica guardado no aparelho e funciona sem conexão: cadastros, montagem, validação, prévia, PDF e planilhas. Quando houver internet, o aplicativo busca atualizações automaticamente.

Somente a foto do criador, na tela **Sobre**, e o primeiro download do modelo de IA dependem de internet. Depois de baixado, o assistente de IA também funciona offline.

**Atualizações**

O EscalaFlow se atualiza sozinho **sempre que é fechado e aberto de novo** (e também quando você volta ao app instalado no celular), desde que haja internet. Ele confere o arquivo de versão publicado e, se houver versão nova, recarrega na hora. Se um formulário estiver aberto, a atualização espera a próxima abertura. Sem internet, abre a versão guardada no aparelho. Depois de uma atualização, aparece a janela **"EscalaFlow atualizado"** com o que mudou na versão. O histórico completo fica em **Sobre › Novidades**.

![Janela de novidades](images/tela-novidades.jpg)

[← Anterior](#capítulo-21-backup-e-restauração) · [↑ Sumário](#sumário) · [Próximo →](#capítulo-23-solução-de-problemas)

## Capítulo 23: Solução de problemas

| Situação | O que fazer |
|---|---|
| Aviso "não é possível manter os dados legíveis em A4" | Use **A3 em paisagem** ou emita escalas separadas por setor |
| Aviso de que não cabe nem em A3 | Divida a escala por setor ou equipe |
| O botão **Instalar agora** não aparece | Siga o passo a passo manual da sua plataforma. No iPhone, use o Safari |
| A impressão saiu em várias páginas ou cortada | Imprima o PDF em **tamanho real (100%)**, no papel e na orientação indicados na prévia |
| Mensagem de espaço insuficiente | Gere um backup e use uma logomarca menor |
| Os dados sumiram | Restaure o último backup ([Capítulo 21](#capítulo-21-backup-e-restauração)) |
| Alertas que não se aplicam ao seu caso | Os alertas seguem a regra geral da CLT; confira acordos e convenções coletivas |
| A IA avançada não ativa | O assistente funciona mesmo sem ela. Para a IA avançada, use Chrome ou Edge atualizados no computador (WebGPU) |
| Erro de memória ao ativar a IA | Escolha o modelo **Leve** e feche outras abas |
| A IA baixa o modelo de novo a cada uso | Falta espaço no computador para guardá-lo: libere espaço em disco ou use o modelo **Leve** |
| Prévia demora no celular | Aguarde a mensagem "Gerando documento…" desaparecer; escalas grandes levam alguns segundos |

[← Anterior](#capítulo-22-funcionamento-offline) · [↑ Sumário](#sumário) · [Central de documentação](README.md)
