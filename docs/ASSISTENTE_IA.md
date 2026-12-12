# Assistente da escala

[← Central de documentação](README.md)

Caixa de conversa no editor da escala (botão **Assistente**). O gestor escreve em português e o EscalaFlow propõe as alterações, que só entram na grade depois de **Aplicar** e só ficam gravadas com **Salvar escala**.

## Como funciona

```mermaid
flowchart LR
  P[Pedido em português] --> R{Regras do EscalaFlow<br/>src/lib/conversa.js}
  R -- entendeu --> A[Ações]
  R -- pergunta --> T[Resposta com dados da escala]
  R -- não entendeu --> I{IA avançada ativa?}
  I -- sim --> J[IA traduz o pedido em ações JSON]
  J --> A
  I -- não --> E[Exemplos e opção de guardar como anotação]
  A --> X[EscalaFlow executa, compensa e confere a CLT]
  X --> V[Proposta: alterações + alertas antes/depois]
  V --> G[Aplicar → rascunho da grade → Salvar escala]
```

1. **Regras (sempre disponíveis, sem download).** Reconhecem nomes (inclusive só o primeiro nome, pedindo o completo quando há dois iguais), dias ("dia 24", "dias 10 e 11", "do dia 10 ao 20", "24/12", "a partir do dia 26", "até o dia 10", "aos sábados", "véspera de Natal", "a semana toda depois do Natal") e horários ("das 10h às 18h").
2. **Ações.** `folga`, `folga_semana` (escolhe o melhor dia da semana), `trabalho`, `substituir`, `trocar` (move o dia de uma pessoa), `permutar` (duas pessoas trocam), `horario`, `ferias`, `afastamento`, `compensacao`, `liberar`, `semana_folga`, `semana_trabalho`, `minimo`, `corrigir`, `remontar` e `nota`.
3. **Compensação.** Ao dar folga, o EscalaFlow converte outra folga da mesma semana em trabalho (e vice-versa), escolhendo o dia que não cria alerta. Se toda opção criar alerta, a folga fica a mais e o assistente avisa.
4. **Perguntas.** Quem trabalha, folga ou está de férias em um dia; horas por pessoa (semana e mês); folgas de alguém; alertas; dias com menos gente.
5. **Revisão e cálculos** (`src/lib/analise.js`). `revisarEscala` dá nota de 0 a 10 com seções (regras, cobertura por setor, horas, domingos) e comandos sugeridos; `calcular` gera tabelas de horas, horas extras, cobertura, domingos e folgas.
6. **Otimização.** `otimizarEscala` faz busca local: troca uma folga por um dia de trabalho na mesma semana (horas iguais) e aceita só trocas que reduzem o custo (alertas pesam 1000 a 3000; depois desequilíbrio entre dias, falta do mínimo e domingos). Mexe só em quem tem folga automática, salvo "incluindo folgas fixas". "Corrigir" ainda refaz linhas com alerta e garante o fim de semana de folga do mês.
7. **Grupos e vários pedidos.** Setores, "todos", "mulheres", "homens", "12x36"; pedidos separados por ponto e vírgula, quebra de linha ou "e depois" viram uma proposta só. "Desfazer" aplica o inverso da última proposta aplicada.
8. **Anotações.** "Anotar no dia 24: inventário" grava nas observações do documento (sem dia: dia 1, para todos).

A conversa é salva na própria escala (últimas 40 mensagens), entra no backup e pode ser apagada pelo ícone de lixeira.

## IA avançada (opcional)

Para pedidos mais livres, o assistente usa um modelo de linguagem **que roda no computador**:

| Origem | Quando é usada |
|---|---|
| Ollama do computador (`localhost:11434`) | Automaticamente, se estiver rodando e liberar o endereço do site |
| Qwen 2.5 3B (ou 1.5B, se faltar espaço) via WebLLM/WebGPU | Ao tocar em **Ativar IA avançada**; download único de 1 a 1,9 GB, guardado no navegador e carregado sozinho nas próximas vezes |

A IA **não altera a escala**: só traduz o pedido em ações do catálogo acima (JSON com esquema), que o EscalaFlow valida e executa. Propostas vindas da IA trazem o aviso "confira os dias". Cada pedido é enviado sem o histórico da conversa, porque respostas anteriores confundem modelos pequenos.

Não há nenhuma instrução de Terminal: se o Ollama não aceitar o site, ele é simplesmente ignorado.

## Salvaguardas

- Nada é aplicado sem o gestor ver a lista de alterações e os alertas antes e depois.
- Férias e afastamentos não são alterados por folga/trabalho.
- O que é aplicado vai para o rascunho da grade, com **Descartar**.
- Nenhum dado sai do computador.
