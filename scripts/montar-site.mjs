// Monta o site do GitHub Pages em _site/:
//   _site/        → página inicial (site/index.html)
//   _site/app/    → o aplicativo (dist/, gerado por "vite build")
//   _site/img/    → imagens usadas na página inicial (de docs/images)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

if (!existsSync('dist/index.html')) {
  console.error('Rode "npm run build" antes (pasta dist/ não encontrada).');
  process.exit(1);
}
rmSync('_site', { recursive: true, force: true });
mkdirSync('_site/img', { recursive: true });
cpSync('site', '_site', { recursive: true });
cpSync('dist', '_site/app', { recursive: true });
for (const img of ['tela-editor.jpg', 'tela-ia-ativar.jpg', 'exemplo-escala-a4.png', 'celular-inicio.jpg', 'celular-editor.jpg']) {
  cpSync(`docs/images/${img}`, `_site/img/${img}`);
}
writeFileSync('_site/.nojekyll', '');
console.log('Site montado em _site/ (página inicial + /app).');
