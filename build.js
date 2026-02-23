const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const isWatch = process.argv.includes('--watch');

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy manifest
fs.copyFileSync('manifest.json', path.join(distDir, 'manifest.json'));

// Inline CSS + JS into HTML for Figma's plugin sandbox
// (Figma loads ui.html as an inline string, so relative paths don't work)
function inlineHtml() {
  const css = fs.existsSync('dist/ui.css') ? fs.readFileSync('dist/ui.css', 'utf8') : '';
  const js = fs.existsSync('dist/ui.js') ? fs.readFileSync('dist/ui.js', 'utf8') : '';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${js}</script>
</body>
</html>`;
  fs.writeFileSync('dist/ui.html', html);
  console.log('Inlined CSS + JS into dist/ui.html');
}

// Build Tailwind CSS
execSync('npx tailwindcss -i ./src/styles/globals.css -o ./dist/ui.css', { stdio: 'inherit' });

const commonOptions = {
  bundle: true,
  platform: 'browser',
  format: 'iife',
  sourcemap: isWatch,
  minify: !isWatch,
};

// Plugin main thread — must target ES2017 (Figma sandbox / JavaScriptCore)
const codeOptions = {
  ...commonOptions,
  entryPoints: ['src/code.ts'],
  outfile: 'dist/code.js',
  target: 'es2017',
};

// Plugin UI — runs in a modern browser iframe, can target ES2020
const uiOptions = {
  ...commonOptions,
  entryPoints: ['src/ui.tsx'],
  outfile: 'dist/ui.js',
  target: 'es2020',
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': isWatch ? '"development"' : '"production"',
  },
};

if (isWatch) {
  Promise.all([
    esbuild.context(codeOptions).then(ctx => ctx.watch()),
    esbuild.context(uiOptions).then(ctx => ctx.watch()),
  ]).then(() => {
    console.log('Watching for changes...');
    // Inline once after initial build delay
    setTimeout(() => inlineHtml(), 3000);
  });
} else {
  Promise.all([
    esbuild.build(codeOptions),
    esbuild.build(uiOptions),
  ])
    .then(() => {
      inlineHtml();
      console.log('Build complete!');
    })
    .catch(() => process.exit(1));
}
