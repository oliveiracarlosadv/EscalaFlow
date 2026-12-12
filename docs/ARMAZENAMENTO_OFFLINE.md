# Armazenamento e funcionamento offline

[← Central de documentação](README.md)

## Índice

- [Visão geral](#visão-geral)
- [Aplicativo instalável (PWA)](#aplicativo-instalável-pwa)
- [Service worker](#service-worker)
- [Primeira visita](#primeira-visita)
- [Dados do usuário](#dados-do-usuário)
- [Atualizações](#atualizações)
- [Testes realizados](#testes-realizados)

## Visão geral

| Camada | Onde fica | Código |
|---|---|---|
| Arquivos do aplicativo (HTML, JS, CSS, ícones, worker do pdf.js) | Cache Storage `escalaflow-v3` | `public/sw.js`, `src/main.jsx` |
| Modelo da IA avançada (opcional) | Cache Storage `webllm/model`, `webllm/config`, `webllm/wasm` | WebLLM ([ASSISTENTE_IA.md](ASSISTENTE_IA.md)) |
| Dados (empresas, trabalhadores, escalas) | `localStorage`, chave `escalaflow:v1` | `src/lib/store.js` |

## Aplicativo instalável (PWA)

- `public/manifest.webmanifest`: nome, cores, `display: standalone`, ícones 192/512 px e ícone *maskable*.
- `index.html`: `theme-color`, `apple-touch-icon` e metadados para iOS.
- `src/components/Instalar.jsx`:
  - captura o evento `beforeinstallprompt` (Chrome, Edge, Android) e mostra **Instalar agora**;
  - detecta a plataforma e mostra o passo a passo de Android, iPhone/iPad (Safari) ou computador;
  - esconde o botão quando o app já está instalado (`display-mode: standalone`).

## Service worker

Registrado apenas na versão compilada (`import.meta.env.PROD`), para não interferir na recarga automática do desenvolvimento.

| Requisição | Estratégia |
|---|---|
| Navegação (abrir páginas) | Rede primeiro; sem rede, `index.html` do cache |
| Demais arquivos do mesmo endereço | Cache primeiro, com atualização em segundo plano |
| Endereços externos | Não interceptados |

A busca no cache usa `ignoreVary: true`, necessário porque o servidor pode responder com `Vary: Origin` e os scripts de módulo são requisitados com esse cabeçalho.

## Primeira visita

Na primeira visita, os arquivos são baixados antes de o service worker assumir o controle. Para que o app funcione offline já a partir dessa visita, `src/main.jsx`, 2,5 segundos após o carregamento:

1. importa antecipadamente o módulo de visualização (PDF e planilhas), que é carregado sob demanda;
2. grava no cache todos os arquivos do mesmo endereço já baixados (`performance.getEntriesByType('resource')`).

## Dados do usuário

- Ficam somente no navegador e endereço em uso; não há sincronização.
- Limpar os dados do site, usar navegação anônima ou desinstalar o app pode apagar as informações.
- O backup em JSON ([Capítulo 21 do manual](MANUAL_USUARIO.md#capítulo-21-backup-e-restauração)) é a forma de cópia e transferência.
- Em caso de falta de espaço, o app mostra um aviso no topo do conteúdo.

## Atualizações

Ao publicar nova versão, altere o nome do cache (`CACHE` em `public/sw.js` e em `src/main.jsx`) para que os arquivos antigos sejam removidos na ativação. A limpeza apaga apenas caches com prefixo `escalaflow-`: os caches do modelo de IA (1 a 2 GB) são preservados.

Depois de baixado, o assistente de IA também funciona offline.

## Testes realizados

Com a versão de produção servida localmente (`npm run preview`):

1. Primeira visita: service worker ativo e 10 arquivos em cache, incluindo o módulo de exportação e o worker do pdf.js.
2. Servidor desligado e página recarregada: o app abriu normalmente.
3. Ainda offline: a prévia do PDF foi gerada e os botões de exportação ficaram disponíveis.

## Atualização a cada abertura

Cada publicação gera `versao.json` (`{ versao, build }`). O app (`src/lib/atualizacao.js`) consulta esse arquivo sem cache ao abrir, ao voltar a ficar visível (`visibilitychange`, `pageshow`) e ao reconectar (`online`). Se o `build` publicado for diferente do carregado, o app recarrega. A página é sempre buscada da rede com `cache: 'no-store'` pelo service worker, e `versao.json` nunca passa pelo cache. Com um formulário (janela) aberto, a recarga espera a próxima abertura; uma marca no `sessionStorage` impede recargas em laço. Sem internet, vale a versão guardada no aparelho.

