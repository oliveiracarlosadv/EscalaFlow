# Changelog

[← Central de documentação](README.md)

Alterações relevantes do EscalaFlow. Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [0.1.0] - 2026-12-11

Primeira versão.

### Adicionado

- Estrutura React + Vite, com tela fixa e layout responsivo (menu lateral no computador, barra inferior no celular).
- Cadastro de empresas com logomarca, setores e trabalhadores (nome completo obrigatório).
- Regimes 5x2, 6x1, jornada de 6 horas, 12x36 e personalizado, com valores sugeridos.
- Motor de montagem automática com feriados nacionais (incluindo 20 de novembro e Sexta-feira Santa).
- Editor da escala com códigos TRABALHO, FOLGA, COMP., FERIADO, FÉRIAS e AFAST.
- Esquemas de cores: suave, folgas em destaque, acessível (daltonismo) e preto e branco.
- Anotações por dia e por trabalhador no dia, com marcação na grade e seção OBSERVAÇÕES no documento.
- Validação trabalhista: jornada diária, interjornada, sete dias consecutivos e 44h semanais.
- Motor de diagramação em folha única paisagem, com níveis de compactação e sugestão de A3.
- PDF com prévia fiel (pdf.js), impressão, XLSX (ExcelJS) e ODS.
- PWA: manifesto, ícones, service worker, guia de instalação por plataforma e funcionamento offline.
- Backup e restauração em JSON.
- Manual do usuário dentro do app e tela Sobre.
- Ícone do EscalaFlow.
- Central de documentação em `docs/`.
