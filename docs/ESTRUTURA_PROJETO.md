# Estrutura do projeto

[← Central de documentação](README.md)

```text
EscalaFlow/
├── index.html                  Página de entrada, metadados PWA e ícones
├── package.json                Dependências e scripts
├── vite.config.js              Configuração do Vite (base relativa './')
├── site/index.html             Página inicial publicada no GitHub Pages
├── scripts/montar-site.mjs     Monta _site/ (página inicial + /app)
├── .github/workflows/pages.yml Publicação automática no GitHub Pages
├── public/
│   ├── manifest.webmanifest    Manifesto do aplicativo instalável
│   ├── sw.js                   Service worker (cache offline)
│   ├── icon.svg                Ícone vetorial
│   ├── icon-192.png            Ícone 192 px
│   ├── icon-512.png            Ícone 512 px
│   ├── icon-maskable.svg       Ícone com área segura (Android)
│   ├── icon-maskable-512.png   Ícone maskable 512 px
│   └── apple-touch-icon.png    Ícone para iPhone/iPad
├── src/
│   ├── main.jsx                Inicialização do React e registro do service worker
│   ├── App.jsx                 Estrutura fixa, menus e rotas
│   ├── styles.css              Estilos e responsividade
│   ├── components/
│   │   ├── ui.jsx              Ícones, Campo, Modal, Vazio, download, aviso
│   │   ├── Instalar.jsx        Botão e guia de instalação por plataforma
│   │   └── AssistenteIA.jsx    Caixa de conversa do assistente da escala
│   ├── ia/
│   │   ├── motor.js            IA avançada opcional (WebLLM/Ollama)
│   │   └── llm.worker.js       Web Worker que executa o modelo
│   ├── pages/
│   │   ├── Inicio.jsx          Painel e primeiros passos
│   │   ├── Empresa.jsx         Empresas, logomarca e setores
│   │   ├── Equipe.jsx          Trabalhadores e jornadas
│   │   ├── Escalas.jsx         Lista e criação de escalas
│   │   ├── EditorEscala.jsx    Grade, códigos, cores, anotações e alertas
│   │   ├── Visualizar.jsx      Prévia, papel, impressão e exportações
│   │   ├── Backup.jsx          Backup e restauração
│   │   ├── Manual.jsx          Manual resumido dentro do app
│   │   ├── Sobre.jsx           Informações do app e do criador
│   │   └── Mais.jsx            Menu "Mais" do celular
│   ├── lib/
│   │   ├── store.js            Estado global, localStorage, backup, numeração
│   │   ├── dates.js            Calendário, feriados nacionais, horas
│   │   ├── codes.js            Códigos de célula, regimes, esquemas de cores
│   │   ├── motor.js            Montagem automática da escala
│   │   ├── validacao.js        Alertas trabalhistas
│   │   ├── notas.js            Anotações por dia e por célula
│   │   ├── conversa.js         Assistente: entende pedidos, executa ações, IA avançada
│   │   ├── diagramacao.js      Encaixe em folha única (A4/A3)
│   │   └── rotas.js            Navegação por hash
│   ├── pdf/
│   │   └── EscalaPDF.jsx       Documento PDF (react-pdf)
│   └── export/
│       ├── planilha.js         Modelo comum das planilhas
│       ├── xlsx.js             Exportação Excel (ExcelJS)
│       └── ods.js              Exportação LibreOffice (OpenDocument)
└── docs/                       Documentação e imagens
```

## Scripts

| Comando | Ação |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Compila para `dist/` |
| `npm run preview` | Serve a pasta `dist/` localmente |
| `npm run build:site` | Monta o site do GitHub Pages em `_site/` |

## Onde alterar o quê

| Quero alterar… | Arquivo |
|---|---|
| Horários e folgas sugeridos por regime | `src/lib/codes.js` (`REGIMES`) |
| Cores e rótulos dos códigos | `src/lib/codes.js` (`TIPOS`, `ESQUEMAS`) |
| Regras de montagem | `src/lib/motor.js` |
| Regras de validação | `src/lib/validacao.js` |
| Limites de fonte, margens e papel | `src/lib/diagramacao.js` |
| Aparência do PDF | `src/pdf/EscalaPDF.jsx` |
| Feriados | `src/lib/dates.js` (`feriadosNacionais`) |
