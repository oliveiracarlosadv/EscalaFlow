# Assistente de IA (Llama)

[← Central de documentação](README.md)

O assistente usa o **Llama 3.2** (modelo aberto da Meta) rodando **dentro do navegador**, para sugerir ajustes na escala a partir de pedidos em português.

## Índice

- [Como funciona](#como-funciona)
- [Requisitos](#requisitos)
- [Modelos disponíveis](#modelos-disponíveis)
- [Fluxo de uso](#fluxo-de-uso)
- [O que é enviado ao modelo](#o-que-é-enviado-ao-modelo)
- [Formato da resposta](#formato-da-resposta)
- [Salvaguardas](#salvaguardas)
- [Privacidade](#privacidade)
- [Código](#código)
- [Limitações](#limitações)

## Como funciona

```mermaid
flowchart LR
  P[Pedido do gestor] --> C[montarMensagens<br/>contexto da escala]
  C --> L[Llama 3.2<br/>WebLLM + WebGPU<br/>em um Web Worker]
  L --> R[interpretarResposta<br/>JSON → alterações válidas]
  R --> V[validarEscala<br/>alertas antes × depois]
  V --> U{Usuário revisa}
  U -->|Aplicar| E[Escala atualizada<br/>com opção de desfazer]
  U -->|Descartar| P
```

A IA **não altera nada sozinha**: ela devolve uma lista de alterações, que o usuário revisa e aplica.

## Requisitos

| Item | Requisito |
|---|---|
| Navegador | Google Chrome ou Microsoft Edge atualizados (WebGPU). Outros navegadores com WebGPU também podem funcionar |
| Placa de vídeo | Memória de vídeo conforme o modelo (tabela abaixo) |
| Internet | Apenas no primeiro uso, para baixar o modelo |

Sem WebGPU e sem Ollama, o assistente informa que não pode rodar; o restante do app funciona normalmente.

## Llama já instalado no computador (Ollama)

Se o computador já tem o Llama instalado pelo [Ollama](https://ollama.com), o EscalaFlow **usa esse modelo e não baixa outro**. Ao abrir o assistente, o app consulta `http://localhost:11434/api/tags` (limite de 1,5 s):

| Situação | O que o assistente mostra |
|---|---|
| Ollama com modelos | Cada modelo aparece como **Já instalado · sem download**; um modelo Llama é pré-selecionado |
| Ollama sem modelos | Sugere `ollama pull llama3.2` |
| Ollama bloqueando o endereço do app | Explica como liberar (abaixo) |
| Sem Ollama | Usa os modelos do navegador (WebLLM) |

Com o Ollama, os pedidos vão para `localhost:11434/api/chat` (no próprio computador), com resposta em JSON validada pelo mesmo esquema. Funciona mesmo sem WebGPU.

**Liberar o app no Ollama.** Por segurança, o Ollama só atende endereços autorizados (endereços `localhost` são aceitos por padrão). Para usar a versão publicada, autorize uma vez e reinicie o Ollama:

```bash
# Mac
launchctl setenv OLLAMA_ORIGINS "https://oliveiracarlosadv.github.io"
```

```bat
:: Windows (Prompt de Comando)
setx OLLAMA_ORIGINS "https://oliveiracarlosadv.github.io"
```

## Modelos disponíveis

| Modelo | Uso | Download | Memória de vídeo |
|---|---|---|---|
| Llama 3.2 3B Instruct (q4f16) | Recomendado | cerca de 1,8 GB | 2,3 GB |
| Llama 3.2 1B Instruct (q4f16) | Leve | cerca de 0,7 GB | 0,9 GB |

Os arquivos vêm do repositório público `mlc-ai` no Hugging Face e ficam no Cache Storage do navegador (`webllm/model`, `webllm/config`, `webllm/wasm`). O download pode ser interrompido e retomado.

**Espaço de armazenamento.** Antes do download, o assistente consulta o espaço que o navegador reserva para o site (`navigator.storage.estimate()`). Se não couber, ele avisa, pré-seleciona o modelo **Leve** e explica que o modelo funcionará, mas poderá ser baixado de novo a cada uso. Ao ativar, o app pede armazenamento persistente (`navigator.storage.persist()`), para que o navegador não apague o modelo quando faltar espaço.

## Fluxo de uso

1. No editor da escala, clique em **Assistente IA**.
2. Escolha o modelo e clique em **Baixar e ativar IA** (ou **Ativar IA**, se já baixado ou já instalado no Ollama).
3. Escreva o pedido ou escolha uma sugestão pronta e clique em **Pedir sugestão**.
4. Revise a lista de alterações (dia, trabalhador, de → para) e a contagem de alertas trabalhistas antes e depois.
5. **Aplicar** grava as alterações; uma faixa no editor oferece **Desfazer**.

![Ativação do assistente](images/tela-ia-ativar.jpg)

## O que é enviado ao modelo

Código: `montarMensagens` em `src/lib/assistente.js`. O contexto contém:

- mês, número de dias, dia da semana do dia 1, domingos, sábados e feriados nacionais;
- para cada trabalhador: código (`T1`, `T2`…), nome, função, regime e horário padrão;
- os dias que **não** são trabalho, agrupados por código (F, C, H, V, A), e dias com horário diferente;
- os alertas trabalhistas atuais;
- o pedido do gestor.

Códigos usados na conversa: `T` trabalho, `F` folga, `C` compensação, `H` feriado, `V` férias, `A` afastamento.

## Formato da resposta

```json
{
  "explicacao": "Folga para Ana no dia 24, com trabalho no domingo 27.",
  "alteracoes": [
    { "t": "T1", "dia": 24, "codigo": "F" },
    { "t": "T1", "dia": 27, "codigo": "T" }
  ]
}
```

A geração usa `response_format: json_object` (saída restrita a JSON) e temperatura 0,2.

## Salvaguardas

`interpretarResposta` descarta e lista ao usuário:

- trabalhadores inexistentes;
- dias fora do mês;
- códigos desconhecidos;
- horários inválidos, substituídos pelo horário padrão.

Alterações que não mudam nada são omitidas; se houver duas para a mesma célula, vale a última. Antes de aplicar, a escala simulada passa pela [validação trabalhista](REGRAS_TRABALHISTAS.md).

## Privacidade

O modelo roda no aparelho. **Nenhum dado da escala é enviado** a servidores: a única comunicação externa é o download dos arquivos do modelo. Ver [SEGURANCA_E_LGPD.md](SEGURANCA_E_LGPD.md).

## Código

| Arquivo | Função |
|---|---|
| `src/lib/assistente.js` | Contexto, interpretação da resposta e aplicação (funções puras) |
| `src/ia/motor.js` | Carregamento do modelo, progresso, geração e interrupção |
| `src/ia/llm.worker.js` | Web Worker que executa o modelo |
| `src/components/AssistenteIA.jsx` | Janela do assistente |
| `src/pages/EditorEscala.jsx` | Botão, aplicação e desfazer |

O módulo da IA é carregado somente quando o assistente é aberto.

## Limitações

- Modelos pequenos podem propor alterações incompletas ou que não atendem todo o pedido. Por isso a revisão é obrigatória.
- Escalas muito grandes podem exceder o contexto do modelo (4.096 *tokens*); nesse caso, divida por setor.
- Em computadores com pouco espaço livre em disco, o navegador reduz a cota do site e o modelo pode não ficar guardado.
- A qualidade da resposta melhora com pedidos objetivos, citando nomes e dias.
