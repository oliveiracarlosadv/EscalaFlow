# Motor de escalas

[← Central de documentação](README.md)

Regras usadas para montar automaticamente uma escala mensal. Código: `src/lib/motor.js`.

> [!IMPORTANT]
> Qualquer alteração nas regras de distribuição deve atualizar este documento.

## Índice

- [Entrada e saída](#entrada-e-saída)
- [Regra por regime](#regra-por-regime)
- [Feriados](#feriados)
- [Preservação de lançamentos](#preservação-de-lançamentos)
- [Valores sugeridos por regime](#valores-sugeridos-por-regime)
- [Numeração das escalas](#numeração-das-escalas)
- [O que o motor não faz](#o-que-o-motor-não-faz)

## Entrada e saída

```js
gerarEscala(escala, trabalhadores, { marcarFeriados = true, preservarAusencias = true })
// → { [trabalhadorId]: { 'AAAA-MM-DD': { tipo, entrada?, saida? } } }
```

O motor percorre todos os dias do mês (`diasDoMes`) e decide cada célula com `celulaPadrao`.

## Regra por regime

| Regime | Regra |
|---|---|
| 5x2, 6x1, 6h, personalizada | Dia da semana contido em `folgas` → **FOLGA**. Senão, feriado nacional (se habilitado) → **FERIADO**. Senão → **TRABALHO** com o horário do cadastro |
| 12x36 | Diferença em dias entre a data e `inicioCiclo`: par → **TRABALHO**; ímpar → **FOLGA**. Funciona para datas anteriores e posteriores ao início e mantém a alternância entre meses |

A folga semanal tem precedência sobre o feriado: um feriado que cai no dia de folga aparece como **FOLGA**.

## Feriados

`feriadosNacionais(ano)` em `src/lib/dates.js` retorna os feriados nacionais:

| Data | Feriado |
|---|---|
| 01/01 | Confraternização Universal |
| Sexta-feira Santa | Calculada a partir da Páscoa (algoritmo de Meeus/Jones/Butcher) |
| 21/04 | Tiradentes |
| 01/05 | Dia do Trabalho |
| 07/09 | Independência do Brasil |
| 12/10 | Nossa Senhora Aparecida |
| 02/11 | Finados |
| 15/11 | Proclamação da República |
| 20/11 | Dia Nacional de Zumbi e da Consciência Negra (Lei 14.759/2023) |
| 25/12 | Natal |

Pontos facultativos (Carnaval, Corpus Christi) e feriados estaduais e municipais **não** são incluídos. No 12x36 os feriados não são marcados (art. 59-A, parágrafo único, da CLT).

## Preservação de lançamentos

Com `preservarAusencias = true` (padrão no editor), células já marcadas como **FÉRIAS**, **AFAST.** ou **COMP.** são mantidas ao remontar a escala. As demais são recalculadas.

## Valores sugeridos por regime

Definidos em `REGIMES` (`src/lib/codes.js`) e aplicados ao escolher o regime no cadastro:

| Regime | Entrada | Saída | Intervalo | Folgas |
|---|---|---|---|---|
| 5x2 | 08:00 | 17:00 | 60 min | sábado e domingo |
| 6x1 | 08:00 | 16:20 | 60 min | domingo |
| Jornada de 6 horas | 08:00 | 14:15 | 15 min | domingo |
| 12x36 | 07:00 | 19:00 | 60 min | alternadas |
| Personalizada | 08:00 | 17:00 | 60 min | domingo |

## Numeração das escalas

`proximoNumeroEscala` (`src/lib/store.js`) gera `EF-AAAAMM-NNN`, sequencial por empresa e mês de referência.

## O que o motor não faz

As funções abaixo são **FUTURA IMPLEMENTAÇÃO**:

- Escolher os dias de folga para garantir cobertura mínima por dia ou por função.
- Rodízio de folgas aos domingos (ex.: Lei 10.101/2000, art. 6º, parágrafo único, para o comércio).
- Considerar o último dia do mês anterior na sequência de dias trabalhados.
- Feriados estaduais e municipais.
