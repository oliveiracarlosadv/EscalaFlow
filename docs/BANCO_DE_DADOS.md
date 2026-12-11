# Banco de dados

[← Central de documentação](README.md)

O EscalaFlow não usa banco de dados em servidor. Todo o estado é um único objeto JSON gravado no `localStorage` do navegador.

## Índice

- [Armazenamento](#armazenamento)
- [Estrutura raiz](#estrutura-raiz)
- [Empresa](#empresa)
- [Setor](#setor)
- [Trabalhador](#trabalhador)
- [Escala](#escala)
- [Célula](#célula)
- [Backup](#backup)
- [Versionamento e migrações](#versionamento-e-migrações)

## Armazenamento

| Item | Valor |
|---|---|
| Chave | `escalaflow:v1` |
| Formato | JSON |
| Código | `src/lib/store.js` |
| Escopo | Por navegador e por endereço (origem) |
| Limite | O do navegador para `localStorage` (em geral, cerca de 5 MB) |

## Estrutura raiz

```json
{
  "versao": 1,
  "empresaAtivaId": "uuid",
  "empresas": [],
  "setores": [],
  "trabalhadores": [],
  "escalas": []
}
```

## Empresa

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (UUID) | Identificador |
| `nomeFantasia` | string | Obrigatório |
| `razaoSocial` | string | |
| `cnpj` | string | Com máscara `00.000.000/0000-00` |
| `responsavel` | string | Sugerido em novas escalas |
| `logo` | string \| null | Data URL PNG (máx. 480 px) |
| `logoLargura`, `logoAltura` | number | Dimensões da logomarca em pixels |

## Setor

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | |
| `empresaId` | string | Empresa a que pertence |
| `nome` | string | |

## Trabalhador

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | |
| `empresaId` | string | |
| `nome` | string | Nome completo (mínimo duas palavras) |
| `funcao` | string | Função ou cargo |
| `setorId` | string \| null | |
| `regime` | `'5x2' \| '6x1' \| '6h' \| '12x36' \| 'personalizada'` | |
| `entrada`, `saida` | string `HH:MM` | Horário padrão |
| `intervalo` | number | Minutos descontados da jornada |
| `folgas` | number[] | Dias da semana de folga (0 = domingo … 6 = sábado) |
| `inicioCiclo` | string `AAAA-MM-DD` | Primeiro dia de trabalho (12x36) |
| `ativo` | boolean | Inativos não entram em novas escalas |

## Escala

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | |
| `empresaId` | string | |
| `numero` | string | `EF-AAAAMM-NNN`, sequencial por empresa e mês |
| `ano`, `mes` | number | Mês de referência (1–12) |
| `setorId` | string \| null | `null` = todos os setores |
| `responsavel` | string | Responsável pela elaboração |
| `ciencia` | boolean | Inclui coluna de ciência/assinatura |
| `papel` | `'A4' \| 'A3'` | Papel escolhido |
| `esquema` | `'suave' \| 'destaque' \| 'acessivel' \| 'cinza'` | Esquema de cores |
| `criadaEm` | string `AAAA-MM-DD` | |
| `trabalhadorIds` | string[] | Ordem das linhas |
| `celulas` | objeto | `celulas[trabalhadorId]['AAAA-MM-DD'] = Célula` |
| `notasDia` | objeto | `notasDia['AAAA-MM-DD'] = texto` |
| `notasCel` | objeto | `notasCel[trabalhadorId]['AAAA-MM-DD'] = texto` |

## Célula

```json
{ "tipo": "TRABALHO", "entrada": "08:00", "saida": "17:00" }
```

`tipo` pode ser `TRABALHO`, `FOLGA`, `COMP`, `FERIADO`, `FERIAS` ou `AFAST`. Apenas `TRABALHO` tem horários.

## Backup

O backup (`exportarBackup`) é o estado completo acrescido de `aplicacao` e `geradoEm`. A restauração (`validarEstado`) confere se as coleções são listas e substitui todo o estado.

## Versionamento e migrações

O campo `versao` e o sufixo da chave (`v1`) identificam o formato. Campos novos são opcionais e têm valor padrão no código (por exemplo, `esquema` ausente equivale a `suave`), de modo que dados antigos continuam válidos. Uma mudança incompatível deve criar nova versão da chave e uma rotina de migração em `store.js`, e ser registrada neste documento e no [CHANGELOG.md](CHANGELOG.md).
