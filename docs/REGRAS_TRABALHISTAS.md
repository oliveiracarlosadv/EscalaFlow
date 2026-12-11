# Regras trabalhistas

[← Central de documentação](README.md)

Validações aplicadas pelo EscalaFlow a cada alteração da escala. Código: `src/lib/validacao.js`.

> [!WARNING]
> Os alertas são ferramenta de apoio à conferência. Não substituem a análise jurídica do caso concreto, nem as regras de convenções e acordos coletivos, nem decisões judiciais aplicáveis à categoria.

> [!IMPORTANT]
> Qualquer alteração nas regras jurídicas deve atualizar este documento.

## Índice

- [Como as horas são calculadas](#como-as-horas-são-calculadas)
- [Regras verificadas](#regras-verificadas)
- [Níveis de alerta](#níveis-de-alerta)
- [Alcance e limitações](#alcance-e-limitações)
- [Regras não verificadas](#regras-não-verificadas)

## Como as horas são calculadas

- Duração do dia = saída − entrada (se a saída for menor ou igual à entrada, considera-se que a jornada termina no dia seguinte).
- Horas trabalhadas = duração − intervalo cadastrado do trabalhador.
- Apenas células **TRABALHO** contam horas. FOLGA, COMP., FERIADO, FÉRIAS e AFAST. contam como dia sem trabalho.

## Regras verificadas

| # | Regra | Condição do alerta | Fundamento | Nível |
|---|---|---|---|---|
| 1 | Jornada diária | Mais de 10h trabalhadas (8h + 2h extras); no 12x36, mais de 12h | CLT, art. 59, *caput*; art. 59-A | erro |
| 2 | Interjornada | Menos de 11h entre o fim de uma jornada e o início da seguinte (dias consecutivos) | CLT, art. 66 | erro |
| 3 | Descanso semanal | 7 dias consecutivos de TRABALHO | CLT, art. 67; Lei 605/1949; OJ 410 da SDI-1 do TST | erro |
| 4 | Jornada semanal | Mais de 44h na semana (segunda a domingo); não se aplica ao 12x36 | CF, art. 7º, XIII | aviso |

## Níveis de alerta

| Nível | Apresentação |
|---|---|
| erro | Faixa vermelha na lista de alertas |
| aviso | Faixa laranja na lista de alertas |

Em ambos os casos a célula do dia envolvido recebe contorno vermelho no editor e o nome do trabalhador mostra a quantidade de alertas.

## Alcance e limitações

- A análise considera apenas os dias do mês da escala. A primeira semana parcial é avaliada isoladamente.
- A jornada semanal é calculada por semana civil (segunda a domingo) dentro do mês.
- O regime 12x36 pressupõe autorização por acordo individual escrito, convenção ou acordo coletivo (art. 59-A); o sistema não verifica a existência desse instrumento.

## Regras não verificadas

As validações abaixo são **FUTURA IMPLEMENTAÇÃO**:

- Intervalo intrajornada mínimo conforme a duração da jornada (CLT, art. 71).
- Folga coincidente com domingo, ao menos uma vez a cada três semanas, no comércio (Lei 10.101/2000, art. 6º, parágrafo único) ou na periodicidade definida em norma coletiva.
- Regras específicas de convenções e acordos coletivos.
- Trabalho noturno e hora noturna reduzida (CLT, art. 73).
- Banco de horas e limites de compensação (CLT, art. 59, §§ 2º, 5º e 6º).
