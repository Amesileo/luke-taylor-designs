// ─── Strapi API layer ─────────────────────────────────────────────
// Single source of truth for talking to Strapi: base URL, fetch helper,
// media-URL resolution, and the shared content-type interfaces.
// Mirrors the fetch pattern from the WJCD project but centralised so the
// page modules don't each redeclare the URL and interfaces.

export const STRAPI_URL: string =
  (import.meta.env.VITE_STRAPI_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:1337';

// Static-snapshot mode: read bundled JSON + local images instead of Strapi.
// Used for the GitHub Pages demo (no backend). Set at build time.
const STATIC = import.meta.env.VITE_DATA_MODE === 'static';

// ─── Media ─────────────────────────────────────────────────────────

export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
}

export interface StrapiImage {
  url: string;
  alternativeText: string | null;
  width: number;
  height: number;
  formats: {
    thumbnail?: StrapiImageFormat;
    small?: StrapiImageFormat;
    medium?: StrapiImageFormat;
    large?: StrapiImageFormat;
  } | null;
}

/// Resolve a (possibly relative) media path to a usable URL.
/// - Absolute URLs (e.g. Cloudinary) are returned as-is.
/// - Static mode: local `/uploads/…` are served from the app base (Pages subpath).
/// - Live mode: local paths are prefixed with the Strapi origin.
export function mediaUrl(image: StrapiImage | null | undefined, size?: keyof NonNullable<StrapiImage['formats']>): string | null {
  if (!image) return null;
  const path =
    (size && image.formats?.[size]?.url) || image.url;
  if (!path) return null;
  if (path.startsWith('http')) return path;
  if (STATIC) return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
  return `${STRAPI_URL}${path}`;
}

// ─── Content types ──────────────────────────────────────────────────

export interface Discipline {
  id: number;
  documentId: string;
  name: string;
  slug: string;
}

export interface Project {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  client: string | null;
  year: string | null;
  role: string | null;
  summary: string | null;
  body: string | null;
  accent: string | null;
  featured: boolean;
  order: number | null;
  external_url: string | null;
  credits: string | null;
  cover: StrapiImage | null;
  gallery: StrapiImage[] | null;
  disciplines: Discipline[] | null;
}

export interface ServiceItem {
  title: string;
  description: string;
}

export interface About {
  id: number;
  documentId: string;
  bio: string | null;
  email: string | null;
  instagram: string | null;
  linkedin: string | null;
  latest_obsession: string | null;
  services: ServiceItem[] | null;
  headshot: StrapiImage | null;
}

// ─── Fetch helper ────────────────────────────────────────────────────

interface StrapiResponse<T> {
  data: T;
}

/// GET a Strapi endpoint and return the unwrapped `data`.
/// `path` is everything after `/api/`, e.g. `projects?populate=*`.
export async function strapiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${STRAPI_URL}/api/${path}`);
  if (!res.ok) throw new Error(`Strapi HTTP ${res.status} for /api/${path}`);
  const json: StrapiResponse<T> = await res.json();
  return json.data;
}

// ─── Static snapshot ─────────────────────────────────────────────────
// In demo (static) mode the whole dataset is read from a bundled JSON file
// produced by `npm run snapshot` while Strapi is running.

interface Snapshot {
  projects: Project[];
  disciplines: Discipline[];
  about: About;
}

let snapshotCache: Snapshot | null = null;
async function loadSnapshot(): Promise<Snapshot> {
  if (!snapshotCache) {
    const mod = await import('./data/snapshot.json');
    snapshotCache = (mod.default ?? mod) as unknown as Snapshot;
  }
  return snapshotCache;
}

const bySortOrder = (a: Project, b: Project) => (a.order ?? 0) - (b.order ?? 0);

// ─── Typed convenience calls ─────────────────────────────────────────

export async function getProjects(): Promise<Project[]> {
  if (STATIC) return [...(await loadSnapshot()).projects].sort(bySortOrder);
  return strapiFetch<Project[]>('projects?populate=cover&populate=disciplines&sort=order:asc');
}

export async function getFeaturedProjects(): Promise<Project[]> {
  if (STATIC)
    return (await loadSnapshot()).projects.filter((p) => p.featured).sort(bySortOrder);
  return strapiFetch<Project[]>(
    'projects?filters[featured][$eq]=true&populate=cover&populate=disciplines&sort=order:asc',
  );
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (STATIC)
    return (await loadSnapshot()).projects.find((p) => p.slug === slug) ?? null;
  const data = await strapiFetch<Project[]>(
    `projects?filters[slug][$eq]=${encodeURIComponent(slug)}&populate=cover&populate=gallery&populate=disciplines`,
  );
  return data[0] ?? null;
}

export async function getDisciplines(): Promise<Discipline[]> {
  if (STATIC)
    return [...(await loadSnapshot()).disciplines].sort((a, b) => a.name.localeCompare(b.name));
  return strapiFetch<Discipline[]>('disciplines?sort=name:asc');
}

export async function getAbout(): Promise<About> {
  if (STATIC) return (await loadSnapshot()).about;
  return strapiFetch<About>('about?populate=headshot');
}

export interface SubmissionPayload {
  name: string;
  email: string;
  message: string;
}

/// POST a contact submission to Strapi. In static (demo) mode there's no
/// backend, so it resolves without sending — the form still shows success.
export async function createSubmission(payload: SubmissionPayload): Promise<void> {
  if (STATIC) return;
  const res = await fetch(`${STRAPI_URL}/api/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: payload }),
  });
  if (!res.ok) throw new Error(`Strapi HTTP ${res.status} on submission`);
}
