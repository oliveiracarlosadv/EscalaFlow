<p align="center">
  <img src="docs/images/icone-escalaflow.svg" alt="Ícone do EscalaFlow" width="112" height="112">
</p>

<h1 align="center">EscalaFlow</h1>

<p align="center"><strong>Gestão inteligente de jornadas</strong></p>

<p align="center">
  Aplicativo web instalável (PWA) para montar, validar e imprimir escalas de trabalho mensais em folha única.
</p>

<p align="center">
  <a href="docs/README.md">Central de documentação</a> ·
  <a href="docs/MANUAL_USUARIO.md">Manual do usuário</a> ·
  <a href="docs/INSTALACAO.md">Instalação</a> ·
  <a href="docs/ROADMAP.md">Roadmap</a>
</p>

---

## Índice

- [Sobre o projeto](#sobre-o-projeto)
- [Objetivos](#objetivos)
- [Público-alvo](#público-alvo)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Como utilizar](#como-utilizar)
- [Manual do usuário](#manual-do-usuário)
- [Funcionamento offline](#funcionamento-offline)
- [Organização multiempresa](#organização-multiempresa)
- [Montagem automática de escalas](#montagem-automática-de-escalas)
- [Validação trabalhista](#validação-trabalhista)
- [Exportação de documentos](#exportação-de-documentos)
- [Armazenamento local e backup](#armazenamento-local-e-backup)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Documentação técnica](#documentação-técnica)
- [Roadmap](#roadmap)
- [Contribuição](#contribuição)
- [Contato](#contato)

---

## Sobre o projeto

O **EscalaFlow** é um aplicativo web, em português, que roda inteiramente no navegador. O gestor cadastra empresa, setores e trabalhadores, e o sistema monta a escala do mês conforme o regime de jornada de cada pessoa (5x2, 6x1, 6 horas, 12x36 ou personalizada). A escala pode ser ajustada célula a célula, recebe alertas automáticos de pontos sensíveis da legislação trabalhista e é emitida como documento profissional de **uma única folha em paisagem**, em PDF, Excel (XLSX) ou LibreOffice (ODS).

<p align="center">
  <img src="docs/images/tela-editor.jpg" alt="Editor da escala com folgas em destaque" width="760">
</p>

<p align="center">
  <img src="docs/images/exemplo-escala-a4.png" alt="Documento gerado: escala de dezembro de 2026 em A4 paisagem" width="760">
  <br><sub>Documento real gerado pelo sistema (dados fictícios).</sub>
</p>

## Objetivos

- Reduzir o tempo gasto para montar escalas mensais.
- Produzir um documento de leitura imediata: quem trabalha, em qual função, em qual horário e quando folga.
- Apontar, ainda na montagem, situações que merecem conferência à luz da CLT.
- Funcionar no computador e no celular, inclusive sem internet, sem exigir servidor.

## Público-alvo

Gestores de equipes e profissionais de RH de empresas que trabalham com escalas (comércio, serviços, indústria, saúde, condomínios e similares).

## Funcionalidades

| Recurso | Situação |
|---|---|
| Cadastro de várias empresas (nome fantasia, razão social, CNPJ, logomarca) | Implementado |
| Cadastro de setores/equipes | Implementado |
| Cadastro de trabalhadores com nome completo, função, setor e jornada | Implementado |
| Regimes 5x2, 6x1, jornada de 6 horas, 12x36 e personalizado | Implementado |
| Montagem automática da escala mensal, com feriados nacionais | Implementado |
| Edição célula a célula: TRABALHO, FOLGA, COMP., FERIADO, FÉRIAS, AFAST. | Implementado |
| Anotações livres por dia ou por trabalhador no dia | Implementado |
| Esquemas de cores (suave, folgas em destaque, acessível, preto e branco) | Implementado |
| Alertas de validação trabalhista | Implementado |
| Documento em página única A4 paisagem, com sugestão de A3 | Implementado |
| Exportação PDF, XLSX e ODS; impressão; prévia fiel | Implementado |
| Instalação como aplicativo (PWA) e uso offline | Implementado |
| Backup e restauração em arquivo JSON | Implementado |
| Manual do usuário dentro do aplicativo | Implementado |
| Contas de usuário, login e sincronização em nuvem | FUTURA IMPLEMENTAÇÃO |
| Distribuição de folgas por cobertura mínima da equipe | FUTURA IMPLEMENTAÇÃO |
| Banco de horas e controle de compensação | FUTURA IMPLEMENTAÇÃO |

## Tecnologias

| Tecnologia | Versão | Uso |
|---|---|---|
| [React](https://react.dev) | 19.3 | Interface |
| [Vite](https://vite.dev) | 8.4 | Servidor de desenvolvimento e compilação |
| [@react-pdf/renderer](https://react-pdf.org) | 4.9 | Geração do PDF |
| [pdfjs-dist](https://mozilla.github.io/pdf.js/) | 6.5 | Desenho da prévia do PDF na tela |
| [ExcelJS](https://github.com/exceljs/exceljs) | 4.4 | Geração do XLSX |
| [JSZip](https://stuk.github.io/jszip/) | 3.10 | Empacotamento do ODS |
| Service Worker + Web App Manifest | — | Instalação e uso offline |
| `localStorage` do navegador | — | Armazenamento dos dados |

Não há back-end, banco de dados em servidor nem serviços pagos.

## Requisitos

- **Para usar:** navegador moderno (Chrome, Edge, Safari ou Firefox atualizados).
- **Para desenvolver:** [Node.js](https://nodejs.org) 20.19 ou superior (ou 22.12+) e npm.

## Instalação

```bash
git clone https://github.com/oliveiracarlosadv/EscalaFlow.git
```

```bash
cd EscalaFlow
```

```bash
npm install
```

Iniciar em modo de desenvolvimento (http://localhost:5173):

```bash
npm run dev
```

Gerar a versão de produção na pasta `dist/` e testá-la localmente:

```bash
npm run build
```

```bash
npm run preview
```

> [!NOTE]
> O service worker (instalação e uso offline) só é registrado na versão de produção (`npm run build`). Detalhes em [docs/INSTALACAO.md](docs/INSTALACAO.md).

## Como utilizar

1. Cadastre a empresa em **Empresa** (nome fantasia, razão social, CNPJ e logomarca).
2. Cadastre setores, se quiser emitir escalas por equipe.
3. Cadastre os trabalhadores em **Trabalhadores**, com regime, horários e folgas.
4. Em **Escalas**, crie a escala do mês: o sistema a monta automaticamente.
5. Ajuste células, anote ocorrências e confira os alertas.
6. Em **Visualizar e exportar**, confira a prévia e baixe PDF, XLSX ou ODS, ou imprima.

## Manual do usuário

O passo a passo completo, com imagens reais das telas, está em **[docs/MANUAL_USUARIO.md](docs/MANUAL_USUARIO.md)**. Uma versão resumida está dentro do aplicativo, no menu **Manual**.

## Funcionamento offline

Depois da primeira visita à versão publicada, o aplicativo fica guardado no aparelho pelo service worker e abre sem internet, inclusive a geração de PDF e planilhas. O botão **Instalar app** ensina a instalar no Android, no iPhone/iPad e no computador. Veja [docs/ARMAZENAMENTO_OFFLINE.md](docs/ARMAZENAMENTO_OFFLINE.md).

## Organização multiempresa

Várias empresas podem ser cadastradas no mesmo aparelho. A empresa ativa é escolhida no seletor da barra superior, e setores, trabalhadores e escalas ficam vinculados a ela.

## Montagem automática de escalas

Ao criar a escala, cada trabalhador recebe o mês preenchido conforme seu regime: folgas semanais fixas (5x2, 6x1, 6 horas, personalizada) ou alternância trabalho/descanso a partir da data de início do ciclo (12x36). Feriados nacionais podem ser marcados automaticamente. As regras estão em [docs/MOTOR_ESCALAS.md](docs/MOTOR_ESCALAS.md).

## Validação trabalhista

O sistema aponta: jornada diária acima do limite (art. 59 e 59-A da CLT), intervalo interjornada menor que 11 horas (art. 66), sete dias seguidos sem descanso (art. 67; OJ 410 da SDI-1/TST) e jornada semanal acima de 44 horas (art. 7º, XIII, da Constituição). Os alertas são apoio à conferência e **não substituem análise jurídica**. Veja [docs/REGRAS_TRABALHISTAS.md](docs/REGRAS_TRABALHISTAS.md).

## Exportação de documentos

A escala é diagramada para caber em **uma única folha paisagem**. O motor ajusta colunas e tipografia (preferência por fonte 12, nunca abaixo de limites mínimos de legibilidade). Se não couber legível em A4, o sistema avisa e oferece A3. A prévia na tela é o próprio PDF, e o XLSX e o ODS reproduzem a mesma estrutura. Veja [docs/EXPORTACAO_DOCUMENTOS.md](docs/EXPORTACAO_DOCUMENTOS.md).

## Armazenamento local e backup

Os dados ficam no `localStorage` do navegador, somente no aparelho em uso. Em **Backup** é possível baixar um arquivo `.json` e restaurá-lo em outro aparelho. Veja [docs/BANCO_DE_DADOS.md](docs/BANCO_DE_DADOS.md).

## Segurança e privacidade

Nenhum dado de empresa ou trabalhador é enviado a servidores: tudo é processado no navegador. A única requisição externa é a foto do criador na tela **Sobre**, carregada do GitHub. Veja [docs/SEGURANCA_E_LGPD.md](docs/SEGURANCA_E_LGPD.md).

## Estrutura do projeto

```text
EscalaFlow/
├── index.html              Página de entrada
├── public/                 Ícones, manifest e service worker
├── src/
│   ├── App.jsx             Estrutura e navegação
│   ├── components/         Componentes de interface e guia de instalação
│   ├── pages/              Telas do aplicativo
│   ├── lib/                Regras: dados, motor, validação, diagramação
│   ├── pdf/                Documento PDF
│   └── export/             Exportação XLSX e ODS
└── docs/                   Documentação
```

Descrição arquivo a arquivo em [docs/ESTRUTURA_PROJETO.md](docs/ESTRUTURA_PROJETO.md).

## Documentação técnica

| Documento | Conteúdo |
|---|---|
| [Arquitetura](docs/ARQUITETURA.md) | Visão geral, camadas e fluxo de dados |
| [Estrutura do projeto](docs/ESTRUTURA_PROJETO.md) | Pastas e arquivos |
| [Banco de dados](docs/BANCO_DE_DADOS.md) | Modelo de dados no `localStorage` |
| [Motor de escalas](docs/MOTOR_ESCALAS.md) | Regras de montagem automática |
| [Regras trabalhistas](docs/REGRAS_TRABALHISTAS.md) | Validações e fundamentos legais |
| [Exportação de documentos](docs/EXPORTACAO_DOCUMENTOS.md) | Diagramação em página única, PDF, XLSX e ODS |
| [Armazenamento offline](docs/ARMAZENAMENTO_OFFLINE.md) | PWA, service worker e cache |
| [Segurança e LGPD](docs/SEGURANCA_E_LGPD.md) | Privacidade e tratamento de dados |

## Roadmap

Planejamento em [docs/ROADMAP.md](docs/ROADMAP.md) e histórico em [docs/CHANGELOG.md](docs/CHANGELOG.md).

## Contribuição

Leia [docs/CONTRIBUICAO.md](docs/CONTRIBUICAO.md) antes de propor alterações. Toda mudança de funcionalidade deve vir acompanhada da atualização da documentação.

## Contato

Projeto criado por **Carlos Alexandre Albuquerque Oliveira**, da Lex Tecnologias.

- GitHub: [@oliveiracarlosadv](https://github.com/oliveiracarlosadv)
- Site: [oliveiracarlos.adv.br](https://oliveiracarlos.adv.br)
