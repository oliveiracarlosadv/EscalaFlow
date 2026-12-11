# Contribuição

[← Central de documentação](README.md)

## Índice

- [Antes de começar](#antes-de-começar)
- [Fluxo de trabalho](#fluxo-de-trabalho)
- [Padrões de código](#padrões-de-código)
- [Checklist do pull request](#checklist-do-pull-request)
- [Documentação](#documentação)

## Antes de começar

1. Leia a [Arquitetura](ARQUITETURA.md) e a [Estrutura do projeto](ESTRUTURA_PROJETO.md).
2. Prepare o ambiente conforme [INSTALACAO.md](INSTALACAO.md).
3. Para mudanças grandes, abra uma *issue* descrevendo a proposta.

## Fluxo de trabalho

1. Crie um *branch* a partir de `main`, com nome descritivo (ex.: `feature/rodizio-domingos`).
2. Faça commits pequenos, com mensagens no imperativo em português (ex.: "Adiciona rodízio de domingos").
3. Teste no computador e no celular (viewport de 375 px), incluindo a prévia e as três exportações.
4. Rode `npm run build` e confira se não há erros.
5. Abra o *pull request* descrevendo o que mudou e como foi testado.

## Padrões de código

- Interface e textos em português brasileiro.
- Regras de negócio em `src/lib/`, como funções puras, sem React.
- Telas em `src/pages/`; componentes reutilizáveis em `src/components/`.
- Datas sempre no formato ISO `AAAA-MM-DD` internamente; exibição em `DD/MM/AAAA`.
- Novos campos no modelo de dados devem ser opcionais e ter valor padrão no código.
- Comentários curtos explicando o *porquê*, especialmente em regras jurídicas.

## Checklist do pull request

- [ ] A funcionalidade funciona no computador e no celular.
- [ ] O documento continua em folha única (teste com 10 e 30 trabalhadores).
- [ ] PDF, XLSX e ODS refletem a mudança, quando aplicável.
- [ ] Dados antigos continuam abrindo.
- [ ] Documentação atualizada.

## Documentação

Siga as [regras de atualização da documentação](README.md#regras-de-atualização-da-documentação). Em resumo: toda mudança de funcionalidade, regra de distribuição, regra jurídica ou modelo de dados atualiza o documento correspondente e o [CHANGELOG.md](CHANGELOG.md).
