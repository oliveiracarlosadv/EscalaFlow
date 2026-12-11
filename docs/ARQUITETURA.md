# Arquitetura

[← Central de documentação](README.md)

## Índice

- [Visão geral](#visão-geral)
- [Camadas](#camadas)
- [Fluxo de dados](#fluxo-de-dados)
- [Navegação](#navegação)
- [Decisões de projeto](#decisões-de-projeto)
- [Limitações conhecidas](#limitações-conhecidas)

## Visão geral

O EscalaFlow é uma **aplicação de página única (SPA)** em React, compilada pelo Vite em arquivos estáticos. Não há servidor de aplicação nem banco de dados remoto: toda a lógica roda no navegador, e os dados ficam no `localStorage`. Um service worker torna o aplicativo instalável e utilizável offline.

```mermaid
flowchart LR
  U[Usuário] --> UI[Telas React<br/>src/pages]
  UI --> ST[Estado global<br/>useStore]
  ST <--> LS[(localStorage<br/>escalaflow:v1)]
  UI --> MO[Motor de escalas<br/>lib/motor.js]
  UI --> VA[Validação<br/>lib/validacao.js]
  UI --> DG[Diagramação<br/>lib/diagramacao.js]
  DG --> PDF[PDF<br/>pdf/EscalaPDF.jsx]
  DG --> PL[Planilhas<br/>export/planilha.js]
  PL --> X[XLSX]
  PL --> O[ODS]
  PDF --> PV[Prévia na tela<br/>pdf.js]
  SW[Service worker<br/>public/sw.js] -.cache.-> UI
```

## Camadas

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Estrutura e navegação | `src/App.jsx`, `src/lib/rotas.js` | Layout fixo, menus, rotas por hash |
| Telas | `src/pages/` | Interação com o usuário |
| Componentes | `src/components/` | Ícones, modal, campos, guia de instalação |
| Domínio | `src/lib/` | Dados, datas, códigos, motor, validação, anotações, diagramação |
| Documentos | `src/pdf/`, `src/export/` | PDF, XLSX e ODS |
| Plataforma | `public/` | Manifest, ícones, service worker |

As regras de negócio (`src/lib`) são funções puras, sem dependência de React, o que permite testá-las ou reutilizá-las fora da interface.

## Fluxo de dados

1. `useStore` (`src/lib/store.js`) carrega o estado do `localStorage` ao iniciar e grava a cada alteração.
2. As telas recebem o estado e a função `atualizar`, que aplica mudanças imutáveis.
3. Ao criar uma escala, `gerarEscala` (`lib/motor.js`) preenche as células do mês.
4. O editor calcula alertas com `validarEscala` (`lib/validacao.js`) a cada renderização.
5. Na visualização, `diagramar` (`lib/diagramacao.js`) calcula o layout da folha única. O mesmo resultado alimenta:
   - `EscalaPDF` (react-pdf), cujo arquivo é desenhado na tela com pdf.js (a prévia é o próprio PDF);
   - `montarPlanilha`, base comum de `gerarXlsx` e `gerarOds`.

## Navegação

A navegação usa o fragmento da URL (`#/pagina/id/sub`), o que funciona em hospedagem estática e offline sem configuração de servidor.

| Rota | Tela |
|---|---|
| `#/inicio` | Painel inicial |
| `#/empresa` | Empresas e setores |
| `#/equipe` | Trabalhadores |
| `#/escalas` | Lista de escalas |
| `#/escalas/<id>` | Editor da escala |
| `#/escalas/<id>/visualizar` | Prévia e exportação |
| `#/backup`, `#/manual`, `#/sobre`, `#/mais` | Telas auxiliares |

A tela de visualização é carregada sob demanda (`React.lazy`), pois concentra as bibliotecas de PDF e planilhas.

## Decisões de projeto

| Decisão | Motivo |
|---|---|
| Sem back-end | Uso imediato, custo zero, dados sob controle do usuário |
| Prévia renderizando o próprio PDF | Garante que impressão e prévia sejam idênticas |
| Diagramação calculada antes da renderização | Permite garantir folha única e decidir A4/A3 com antecedência |
| Helvetica no PDF | Fonte padrão do PDF, com métricas compatíveis com Arial, sem embutir arquivo de fonte |
| ODS escrito diretamente (XML + JSZip) | Controle de estilos, página e logomarca sem dependência extra |
| Rotas por hash | Compatível com qualquer hospedagem estática e com o modo offline |

## Limitações conhecidas

- Os dados não são sincronizados entre aparelhos (use o backup).
- Não há controle de acesso por usuário.
- A validação considera apenas o mês da escala; não olha o último dia do mês anterior.

Planejamento em [ROADMAP.md](ROADMAP.md).
