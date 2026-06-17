// ─── Static snapshot generator ────────────────────────────────────────
// Captures the current Strapi content as JSON and copies the locally-stored
// uploads into the front end, so the site can be built and hosted fully
// static (e.g. GitHub Pages) with no backend. Run with Strapi running:
//   npm run snapshot
import { mkdir, writeFile, cp, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STRAPI = (process.env.VITE_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');

async function get(path) {
  const res = await fetch(`${STRAPI}/api/${path}`);
  if (!res.ok) throw new Error(`Strapi HTTP ${res.status} for /api/${path}`);
  return (await res.json()).data;
}

async function main() {
  console.log(`[snapshot] reading from ${STRAPI} …`);

  const [projects, disciplines, about] = await Promise.all([
    get('projects?populate=cover&populate=gallery&populate=disciplines&sort=order:asc'),
    get('disciplines?sort=name:asc'),
    get('about?populate=headshot'),
  ]);

  const snapshot = { projects, disciplines, about };

  const dataFile = resolve(web, 'src/data/snapshot.json');
  await mkdir(dirname(dataFile), { recursive: true });
  await writeFile(dataFile, JSON.stringify(snapshot, null, 2));
  console.log(
    `[snapshot] wrote ${projects.length} projects, ${disciplines.length} disciplines, about → src/data/snapshot.json`,
  );

  // Copy locally-stored uploads into the static build.
  const src = resolve(web, '../cms/public/uploads');
  const dest = resolve(web, 'public/uploads');
  try {
    await access(src);
    await cp(src, dest, { recursive: true });
    console.log('[snapshot] copied cms/public/uploads → web/public/uploads');
  } catch {
    console.warn('[snapshot] no cms/public/uploads found — skipping image copy');
  }

  console.log('[snapshot] done.');
}

main().catch((err) => {
  console.error('[snapshot] failed:', err.message);
  process.exit(1);
});
