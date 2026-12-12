# Central de documentação do EscalaFlow

<img src="images/icone-escalaflow.svg" alt="" width="56" height="56" align="right">

Índice de toda a documentação do projeto. Os documentos são navegáveis diretamente no GitHub.

[← Voltar ao README principal](../README.md)

---

## Apresentação

| Documento | Descrição |
|---|---|
| [README principal](../README.md) | Portal de entrada do projeto |
| [Página inicial do EscalaFlow](https://oliveiracarlosadv.github.io/EscalaFlow/) | Apresentação, imagens e manuais |
| [Abrir o app](https://oliveiracarlosadv.github.io/EscalaFlow/app/) | O EscalaFlow pronto para usar |
| [Visão geral do projeto](../README.md) | O que é o EscalaFlow e para quem |
| [Funcionalidades](../README.md#-o-que-ele-faz) | Recursos implementados |
| [Assistente da escala](ASSISTENTE_IA.md) | Conversa para ajustar a escala; IA avançada opcional |

## Manual do usuário

| Tema | Link |
|---|---|
| Manual completo | [MANUAL_USUARIO.md](MANUAL_USUARIO.md) |
| Instalação do aplicativo | [Capítulo 1: Primeiros passos](MANUAL_USUARIO.md#capítulo-1-primeiros-passos) |
| Configuração | [Capítulo 3: Configuração inicial](MANUAL_USUARIO.md#capítulo-3-configuração-inicial) |
| Cadastro de empresas | [Capítulo 4](MANUAL_USUARIO.md#capítulo-4-cadastro-de-empresas) |
| Cadastro de trabalhadores | [Capítulo 5](MANUAL_USUARIO.md#capítulo-5-cadastro-de-trabalhadores) |
| Montagem de escalas | [Capítulo 8](MANUAL_USUARIO.md#capítulo-8-criação-de-escalas) |
| Exportação | [Capítulo 18](MANUAL_USUARIO.md#capítulo-18-exportação-em-pdf) e [Capítulo 19](MANUAL_USUARIO.md#capítulo-19-exportação-em-excel-e-libreoffice) |
| Backup | [Capítulo 21](MANUAL_USUARIO.md#capítulo-21-backup-e-restauração) |

## Documentação técnica

| Documento | Descrição |
|---|---|
| [Arquitetura](ARQUITETURA.md) | Camadas, fluxo de dados e decisões |
| [Banco de dados](BANCO_DE_DADOS.md) | Modelo de dados persistido no navegador |
| [Motor de escalas](MOTOR_ESCALAS.md) | Regras de montagem automática |
| [Regras trabalhistas](REGRAS_TRABALHISTAS.md) | Validações e fundamentos legais |
| [Exportação de documentos](EXPORTACAO_DOCUMENTOS.md) | Diagramação em folha única, PDF, XLSX e ODS |
| [Funcionamento offline](ARMAZENAMENTO_OFFLINE.md) | PWA, service worker e cache |
| [Assistente da escala](ASSISTENTE_IA.md) | Regras em português, ações, IA avançada e salvaguardas |
| [Segurança](SEGURANCA_E_LGPD.md) | Privacidade e LGPD |

## Desenvolvimento

| Documento | Descrição |
|---|---|
| [Estrutura do projeto](ESTRUTURA_PROJETO.md) | Pastas e arquivos |
| [Instalação para desenvolvedores](INSTALACAO.md) | Ambiente, comandos e publicação |
| [Contribuição](CONTRIBUICAO.md) | Fluxo de trabalho e padrões |
| [Roadmap](ROADMAP.md) | Próximas etapas |
| [Changelog](CHANGELOG.md) | Histórico de versões |
| [Histórico de solicitações](HISTORICO_SOLICITACOES.md) | Pedidos feitos e o que foi executado |

## Imagens

As capturas em [`images/`](images/) são telas reais do aplicativo, com dados fictícios de demonstração.

---

## Regras de atualização da documentação

1. Toda nova funcionalidade implementada deve ter sua documentação atualizada.
2. Alterações na arquitetura devem refletir-se na documentação técnica.
3. Alterações nas regras de distribuição devem atualizar o [MOTOR_ESCALAS.md](MOTOR_ESCALAS.md).
4. Alterações nas regras jurídicas devem atualizar o [REGRAS_TRABALHISTAS.md](REGRAS_TRABALHISTAS.md).
5. Alterações no modelo de dados devem atualizar o [BANCO_DE_DADOS.md](BANCO_DE_DADOS.md).
6. Novos módulos devem ser incluídos neste índice.
7. Funcionalidades removidas devem ser retiradas dos manuais.
8. Recursos planejados não podem ser apresentados como implementados; usar a marcação **FUTURA IMPLEMENTAÇÃO**.
9. O [CHANGELOG.md](CHANGELOG.md) deve registrar as alterações relevantes.
10. Os links internos devem ser verificados sempre que a documentação for modificada.
