# Changelog

[← Central de documentação](README.md)

Alterações relevantes do EscalaFlow. Formato inspirado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem [SemVer](https://semver.org/lang/pt-BR/).

## [0.3.0] - 2026-12-11

### Adicionado

- **Perfil do Gestor** (menu e botão no canto superior direito): gestor pessoa ou empresa, com nome completo, CPF/CNPJ (com máscara), e-mail, telefone, endereço e logo. O nome é sugerido como responsável nas novas escalas e o perfil entra no backup.
- **Assistente de IA com Ollama**: se o Llama (ou outro modelo) já estiver instalado no computador pelo Ollama, o EscalaFlow usa ele, sem download. Orientação para liberar o endereço do app (`OLLAMA_ORIGINS`) e para baixar o Llama (`ollama pull llama3.2`).
- **Aviso de uso no computador e no celular** (Início, Backup, Perfil e manuais): backup em um aparelho e restauração no outro, nos dois sentidos.
- **Janela de novidades**: ao abrir o app depois de uma atualização, mostra o que mudou. Histórico em Sobre › Novidades.

### Alterado

- O app procura uma versão nova a cada abertura.

## [0.2.0] - 2026-12-11

### Adicionado

- Splash screen no computador, com o crédito "Criado por Carlos A. A. Oliveira".
- Assistente de IA gratuito com Llama 3.2 (3B ou 1B) rodando no navegador (WebLLM/WebGPU): pedidos em português, revisão das alterações com contagem de alertas e opção de desfazer.
- Página inicial do EscalaFlow e publicação automática no GitHub Pages (página inicial na raiz, app em `/app`).
- README com botões de acesso à página inicial e ao app.

### Corrigido

- A atualização do service worker não apaga mais caches que não sejam do próprio app (preserva o modelo de IA). Cache renomeado para `escalaflow-v3`.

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
