# Exportação de documentos

[← Central de documentação](README.md)

Como o EscalaFlow encaixa a escala em uma única folha e gera PDF, XLSX e ODS.

## Índice

- [Requisitos do documento](#requisitos-do-documento)
- [Motor de diagramação](#motor-de-diagramação)
- [Níveis de compactação](#níveis-de-compactação)
- [A4, A3 e avisos](#a4-a3-e-avisos)
- [PDF](#pdf)
- [Prévia e impressão](#prévia-e-impressão)
- [XLSX](#xlsx)
- [ODS](#ods)
- [Esquemas de cores](#esquemas-de-cores)
- [Anotações no documento](#anotações-no-documento)
- [Exemplos](#exemplos)

## Requisitos do documento

- Uma única página, orientação paisagem, A4 por padrão e A3 quando necessário.
- Fonte Arial (Helvetica no PDF, métrica equivalente), preferencialmente 12 pt.
- Margens reduzidas (20 pt, cerca de 7 mm).
- Trabalhadores nas linhas e dias nas colunas; nome completo e função em destaque.
- Cabeçalho: logomarca, nome fantasia, razão social, CNPJ, setor, título **ESCALA DE TRABALHO**, mês/ano e data de emissão.
- Rodapé: legenda, responsável com campo de assinatura, ciência dos trabalhadores (opcional), data de emissão e número da escala.

## Motor de diagramação

Código: `src/lib/diagramacao.js`, função `diagramar`.

1. Mede os textos com as métricas da Arial (canvas do navegador).
2. Calcula a área útil: página − margens − cabeçalho (64 pt) − rodapé (74 pt) − bloco de observações.
3. Testa combinações em ordem de preferência:
   - **1ª passada (confortável):** fonte dos nomes de 12 a 9 pt;
   - **2ª passada (mínima):** de 8,5 a 7,5 pt;
   - em cada fonte: níveis de compactação 0 → 2; fonte das células até 3 pt menor que a dos nomes (mínimo 6,5 pt); nomes e funções em uma linha ou, se preciso, em até duas.
4. A primeira combinação em que largura e altura cabem é usada. A sobra de altura é distribuída como respiro entre as linhas.

| Limite | Valor |
|---|---|
| Fonte preferida | 12 pt |
| Fonte mínima dos nomes | 7,5 pt |
| Fonte mínima das células | 6,5 pt |
| Linhas máximas por nome/função | 2 |
| Coluna TRABALHADOR | até 26% da largura |
| Coluna FUNÇÃO | até 17% da largura |

## Níveis de compactação

| Nível | Célula de trabalho | Outros códigos |
|---|---|---|
| 0 | `08-17h` em uma linha | `FOLGA`, `COMP.`, `FERIADO`, `FÉRIAS`, `AFAST.` |
| 1 | `08h` / `17h` em duas linhas | rótulos completos |
| 2 | Coluna **HORÁRIO** com o turno predominante; dias nesse turno mostram `T`; outros horários em duas linhas | `F`, `C`, `FER`, `FÉR`, `AF` |

A legenda do rodapé acompanha o nível usado.

## A4, A3 e avisos

| Situação | Comportamento |
|---|---|
| Cabe em A4 | Documento A4 |
| Não cabe legível em A4, cabe em A3 | Aviso e botão **Usar A3 em paisagem** |
| Não cabe nem em A3 | Aviso para dividir a escala por setor; a prévia usa o limite mínimo de fonte |

Referências medidas com dados de demonstração (dezembro, 31 dias, com coluna de ciência): 10 trabalhadores cabem em A4 com nomes em 10 pt; 30 trabalhadores exigem A3 (nomes em 8,5 pt).

## PDF

Código: `src/pdf/EscalaPDF.jsx` (@react-pdf/renderer). Página com tamanho exato do papel, `wrap={false}` (sem quebra de página), hifenização desativada, fundo branco. Fins de semana e feriados recebem fundo cinza claro no cabeçalho e nas células de trabalho.

## Prévia e impressão

`src/pages/Visualizar.jsx` gera o PDF em memória e o desenha num `<canvas>` com pdf.js. Por isso a prévia é o próprio arquivo, e a impressão reproduz exatamente o que se vê.

- **Computador:** **Imprimir** carrega o PDF num iframe oculto e abre a caixa de impressão.
- **Celular:** abre o PDF no visualizador do sistema.
- **Ampliar prévia** aumenta a escala 2,5 vezes com rolagem lateral.

## XLSX

Código: `src/export/xlsx.js` (ExcelJS), a partir do modelo comum `src/export/planilha.js`.

- Fonte Arial, cores, bordas, células mescladas no cabeçalho e no rodapé.
- Logomarca como imagem.
- Configuração de impressão: paisagem, A4 (`paperSize 9`) ou A3 (`8`), ajuste em 1 × 1 página, margens estreitas, área de impressão definida.
- Anotações individuais também como comentário da célula.

## ODS

Código: `src/export/ods.js`. O arquivo OpenDocument 1.2 é montado diretamente (`content.xml`, `styles.xml`, `meta.xml`, `META-INF/manifest.xml`) e compactado com JSZip, com `mimetype` sem compressão na primeira posição.

- Estilos de célula equivalentes ao XLSX.
- Layout de página paisagem A4/A3, margens de 7 mm, escala para 1 × 1 página.
- Logomarca em `Pictures/` ancorada na primeira célula.

> [!NOTE]
> A estrutura do ODS foi validada (XML bem formado e pacote correto), mas a abertura no LibreOffice ainda não foi conferida visualmente. Ver [ROADMAP.md](ROADMAP.md).

## Esquemas de cores

Definidos em `ESQUEMAS` (`src/lib/codes.js`) e aplicados por `tiposDoEsquema`. Valem para editor, PDF, XLSX e ODS.

| Código | Suave | Folgas em destaque | Acessível | Preto e branco |
|---|---|---|---|---|
| FOLGA | `#E3F1E6` | `#2E7D32` | `#56B4E9` | `#BDBDBD` |
| COMP. | `#E1ECF8` | `#1565C0` | `#F0E442` | `#E3E3E3` |
| FERIADO | `#FCEFD9` | `#F59E0B` | `#E69F00` | `#9E9E9E` |
| FÉRIAS | `#EEE6F6` | `#7E57C2` | `#CC79A7` | `#D4D4D4` |
| AFAST. | `#F6E3E3` | `#C62828` | `#D55E00` | `#6E6E6E` |

## Anotações no documento

Código: `src/lib/notas.js`. As anotações são numeradas por data. O número aparece em vermelho no canto da célula (anotação individual) ou do cabeçalho do dia (anotação do dia), e o texto completo fica na seção **OBSERVAÇÕES**, acima do rodapé. A altura dessa seção é descontada da área da tabela antes da diagramação, mantendo a folha única.

## Exemplos

Documentos reais gerados pelo sistema, com dados fictícios:

**A4, 10 trabalhadores, esquema suave**

![Escala em A4](images/exemplo-escala-a4.png)

**A4, folgas em destaque, com anotações**

![Escala com folgas em destaque](images/exemplo-escala-folgas-destaque.png)

**A3, 30 trabalhadores**

![Escala em A3](images/exemplo-escala-a3.png)

PDF de exemplo: [exemplo-escala-a4.pdf](images/exemplo-escala-a4.pdf).
