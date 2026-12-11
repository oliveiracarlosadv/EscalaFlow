# Instalação para desenvolvedores

[← Central de documentação](README.md)

## Índice

- [Requisitos](#requisitos)
- [Obter o código](#obter-o-código)
- [Desenvolvimento](#desenvolvimento)
- [Versão de produção](#versão-de-produção)
- [Publicação](#publicação)
- [Instalação pelo usuário final](#instalação-pelo-usuário-final)
- [Problemas comuns](#problemas-comuns)

## Requisitos

| Ferramenta | Versão |
|---|---|
| Node.js | 20.19+ ou 22.12+ (exigência do Vite 8) |
| npm | o que acompanha o Node.js |
| Git | qualquer versão recente |

## Obter o código

```bash
git clone https://github.com/oliveiracarlosadv/EscalaFlow.git
```

```bash
cd EscalaFlow
```

```bash
npm install
```

## Desenvolvimento

```bash
npm run dev
```

Abre em `http://localhost:5173` com recarga automática. Nesse modo o service worker **não** é registrado.

## Versão de produção

```bash
npm run build
```

Gera a pasta `dist/` com arquivos estáticos. Para testar localmente, incluindo instalação e modo offline:

```bash
npm run preview
```

Abre em `http://localhost:4173`.

## Publicação

O conteúdo de `dist/` pode ser publicado em qualquer hospedagem estática. A configuração `base: './'` (em `vite.config.js`) permite publicar na raiz de um domínio ou em subpasta, como no GitHub Pages.

> [!IMPORTANT]
> A instalação como aplicativo e o service worker exigem **HTTPS** (ou `localhost`).

**FUTURA IMPLEMENTAÇÃO:** fluxo de publicação automática (por exemplo, GitHub Actions para GitHub Pages). Ainda não há endereço público oficial.

## Instalação pelo usuário final

O passo a passo para instalar o app no Android, iPhone/iPad e computador está no aplicativo (botão **Instalar app**) e no [Capítulo 1 do manual](MANUAL_USUARIO.md#capítulo-1-primeiros-passos).

## Problemas comuns

| Problema | Solução |
|---|---|
| `npm run dev` informa versão do Node incompatível | Atualize o Node.js para 20.19+ ou 22.12+ |
| Alterações não aparecem na versão de produção | Limpe os dados do site ou altere o nome do cache em `public/sw.js` e `src/main.jsx` |
| Aviso de pacote grande no build | Esperado: o módulo de PDF/planilhas é grande e é carregado sob demanda |
| Pasta sincronizada (Google Drive, OneDrive) lenta | `node_modules` tem milhares de arquivos; prefira manter o projeto fora de pastas sincronizadas ou excluir `node_modules` da sincronização |
