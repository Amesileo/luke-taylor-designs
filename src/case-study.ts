// ─── Case study (detail) page ─────────────────────────────────────────
// Reads ?slug= from the URL, fetches the single project and renders its
// body markdown + gallery. Markdown render mirrors WJCD's blog-post page.

import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { getProjectBySlug, mediaUrl, type Project } from './api';

function meta(label: string, value: string | null): string {
  if (!value) return '';
  return `
    <div class="cs-meta__item">
      <dt>${DOMPurify.sanitize(label)}</dt>
      <dd>${DOMPurify.sanitize(value)}</dd>
    </div>`;
}

function gallery(project: Project): string {
  const images = project.gallery ?? [];
  if (!images.length) {
    return `<div class="cs-gallery">
      <div class="cs-gallery__placeholder">
        <span class="placeholder__label">Placeholder</span>
        <span class="placeholder__note">Add gallery images in Strapi</span>
      </div>
    </div>`;
  }
  const figures = images
    .map((img) => {
      const url = mediaUrl(img, 'large');
      if (!url) return '';
      return `<figure class="cs-gallery__item"><img src="${url}" alt="${DOMPurify.sanitize(
        img.alternativeText ?? project.title,
      )}" loading="lazy" /></figure>`;
    })
    .join('');
  return `<div class="cs-gallery">${figures}</div>`;
}

async function load(): Promise<void> {
  const container = document.getElementById('case-study');
  if (!container) return;

  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) {
    container.innerHTML =
      '<p class="empty">Project not found. <a href="work.html">Back to work</a></p>';
    return;
  }

  try {
    const p = await getProjectBySlug(slug);
    if (!p) {
      container.innerHTML =
        '<p class="empty">Project not found. <a href="work.html">Back to work</a></p>';
      return;
    }

    document.title = `${p.title} · Luke Taylor`;
    const accent = p.accent || '#ff2d6b';
    const cover = mediaUrl(p.cover, 'large');
    const tags = (p.disciplines ?? []).map((d) => DOMPurify.sanitize(d.name)).join(' · ');
    const bodyHtml = p.body ? DOMPurify.sanitize(marked.parse(p.body) as string) : '';

    container.style.setProperty('--accent', accent);
    container.innerHTML = `
      <a href="work.html" class="cs-back">← Back to work</a>

      <header class="cs-header">
        ${tags ? `<p class="cs-header__tags">${tags}</p>` : ''}
        <h1 class="cs-header__title">${DOMPurify.sanitize(p.title)}</h1>
        ${p.summary ? `<p class="cs-header__summary">${DOMPurify.sanitize(p.summary)}</p>` : ''}
      </header>

      ${
        cover
          ? `<div class="cs-cover"><img src="${cover}" alt="${DOMPurify.sanitize(
              p.cover?.alternativeText ?? p.title,
            )}" /></div>`
          : `<div class="cs-cover cs-cover--placeholder">
              <span class="placeholder__label">Placeholder</span>
              <span class="placeholder__note">Add image in Strapi</span>
              <span class="placeholder__name">${DOMPurify.sanitize(p.title)}</span>
            </div>`
      }

      ${gallery(p)}

      <dl class="cs-meta">
        ${meta('Client', p.client)}
        ${meta('Year', p.year)}
        ${meta('Role', p.role)}
        ${
          p.external_url
            ? `<div class="cs-meta__item"><dt>Live</dt><dd><a href="${p.external_url}" target="_blank" rel="noopener">Visit ↗</a></dd></div>`
            : ''
        }
      </dl>

      <div class="cs-body">${bodyHtml}</div>

      ${p.credits ? `<p class="cs-credits">${DOMPurify.sanitize(p.credits)}</p>` : ''}

      <div class="cs-next">
        <a href="contact.html" class="button button--accent">Start a project like this</a>
      </div>
    `;
  } catch (err) {
    container.innerHTML =
      '<p class="empty">Couldn\'t load this project. <a href="work.html">Back to work</a></p>';
    console.error(err);
  }
}

void load();
