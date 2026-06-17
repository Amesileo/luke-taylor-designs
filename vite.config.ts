import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Resolve everything relative to this config file so the project builds/serves
// correctly regardless of the process working directory.
const root = dirname(fileURLToPath(import.meta.url));

function htmlIncludes(): Plugin {
  return {
    name: 'html-includes',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--\s*@include\s+"([^"]+)"\s*-->/g, (_, file) => {
          return readFileSync(resolve(root, file), 'utf-8');
        });
      },
    },
  };
}

// Demo build (GitHub Pages) sets these:
//   VITE_BASE      → repo subpath, e.g. /luke-taylor-designs/
//   VITE_DATA_MODE → "static" to read the bundled snapshot instead of Strapi
const base = process.env.VITE_BASE || '/';
const dataMode = process.env.VITE_DATA_MODE || '';

export default defineConfig({
  root,
  plugins: [htmlIncludes()],
  base,

  // Surface the data mode to client code (shell VITE_* vars aren't otherwise
  // exposed to import.meta.env).
  define: {
    'import.meta.env.VITE_DATA_MODE': JSON.stringify(dataMode),
  },

  build: {
    outDir: process.env.VITE_OUTDIR || 'dist',
    emptyOutDir: true,

    rollupOptions: {
      input: [
        'index.html',
        'work.html',
        'case-study.html',
        'about.html',
        'contact.html',
      ].map((f) => resolve(root, f)),
    },
  },

  server: {
    port: 5174,
  },
});
