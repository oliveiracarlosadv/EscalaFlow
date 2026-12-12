# Segurança e LGPD

[← Central de documentação](README.md)

## Índice

- [Dados tratados](#dados-tratados)
- [Onde os dados ficam](#onde-os-dados-ficam)
- [Comunicação externa](#comunicação-externa)
- [Papéis na LGPD](#papéis-na-lgpd)
- [Boas práticas para quem usa](#boas-práticas-para-quem-usa)
- [Riscos conhecidos](#riscos-conhecidos)
- [Melhorias planejadas](#melhorias-planejadas)

## Dados tratados

| Titular | Dados |
|---|---|
| Empresa | Nome fantasia, razão social, CNPJ, logomarca |
| Trabalhador | Nome completo, função, setor, horários, folgas, situação (ativo/inativo), sexo e data de amamentação (opcionais) |
| Escala | Marcações por dia (incluindo FÉRIAS e AFAST.), anotações livres e faltas (falta ou falta justificada) |
| Responsável | Nome do responsável pela elaboração |
| Pastas (Diretório) | Referência às pastas escolhidas, no IndexedDB do aparelho; os arquivos gravados ficam no computador do usuário |
| Gestor (Perfil do Gestor) | Tipo (pessoa ou empresa), nome completo, CPF ou CNPJ, e-mail, telefone, endereço e logo ou foto |

O sistema não pede CPF, endereço, dados de saúde ou documentos. Mesmo assim, marcações de **afastamento** e o texto livre das **anotações** podem revelar informações sensíveis (por exemplo, motivo médico). Recomenda-se não registrar diagnósticos ou detalhes de saúde nas anotações.

## Onde os dados ficam

- Exclusivamente no `localStorage` do navegador do aparelho em uso.
- Nenhum dado é enviado a servidores do EscalaFlow (não existe servidor de aplicação).
- PDF, XLSX e ODS são gerados no próprio aparelho.
- Backups são arquivos JSON **sem criptografia**, baixados pelo usuário.

## Comunicação externa

| Requisição | Quando | Dados enviados |
|---|---|---|
| Arquivos do aplicativo | Ao abrir o app, a partir do endereço onde ele está publicado | Nenhum dado do usuário |
| Foto do criador (`github.com`) | Ao abrir a tela **Sobre** | Nenhum dado do usuário; o GitHub recebe o endereço IP e o navegador, como em qualquer acesso |
| Modelo da IA no computador, Qwen ou Llama (`huggingface.co` e `raw.githubusercontent.com`) | Somente ao ativar a IA no computador pela primeira vez | Nenhum dado do usuário; apenas o download dos arquivos do modelo |
| IA pela internet: Claude (`api.anthropic.com`), GPT (`api.openai.com`) ou Gemini (`generativelanguage.googleapis.com`) | Somente se o usuário escolher essa opção em **Configurações** e informar a própria chave de API, a cada mensagem ao assistente | A grade da escala aberta (nomes, setores, horários, folgas, alertas e horas) e o pedido; a chave vai só ao provedor escolhido |

O assistente da escala funciona sem internet e sem IA externa. Se o Ollama do computador estiver liberado, a comunicação vai apenas para `localhost:11434`, no próprio computador. A conversa fica gravada na própria escala (no aparelho e nos backups).

Nas opções padrão (sem IA, Qwen ou Llama no computador), os nomes, horários e pedidos **não** são enviados a nenhum servidor. Com Claude, GPT ou Gemini, a escala aberta vai ao provedor escolhido pelo próprio usuário, que é avisado na tela de Configurações e no assistente. A chave de API fica em `localStorage` (`escalaflow:config`), separada dos dados, e **não** entra no backup. Ver [ASSISTENTE_IA.md](ASSISTENTE_IA.md).

## Papéis na LGPD

Ao usar o EscalaFlow, a **empresa usuária** é a controladora dos dados dos seus trabalhadores (Lei 13.709/2018, art. 5º, VI). O tratamento para elaborar escalas se apoia, em regra, na execução do contrato de trabalho e no cumprimento de obrigação legal (art. 7º, II e V). Como o software não recebe nem armazena dados em servidor próprio, o desenvolvedor não atua como operador dos dados inseridos.

Direitos dos titulares (acesso, correção, eliminação) são atendidos pela empresa usuária, que pode editar ou excluir cadastros e escalas a qualquer momento.

## Boas práticas para quem usa

1. Proteja o aparelho com senha ou biometria; o app não tem login.
2. Guarde os backups em local com acesso restrito.
3. Não use computadores compartilhados sem limpar os dados do site ao final.
4. Exclua trabalhadores desligados quando os dados não forem mais necessários.
5. Distribua a escala impressa ou em PDF apenas a quem precisa dela.

## Riscos conhecidos

| Risco | Mitigação atual |
|---|---|
| Acesso por quem usa o mesmo aparelho | Bloqueio do aparelho pelo usuário |
| Perda de dados ao limpar o navegador | Backup em JSON |
| Backup sem criptografia | Guardar em local seguro |
| Conteúdo de terceiros na tela Sobre | Limitado a uma imagem pública; ausente offline |

## Melhorias planejadas

**FUTURA IMPLEMENTAÇÃO:** login com senha local, backup criptografado com senha, registro de alterações (quem alterou o quê e quando) e opção para ocultar a foto externa da tela Sobre.
