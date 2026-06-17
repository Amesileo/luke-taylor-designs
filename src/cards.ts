// ─── Project card markup ──────────────────────────────────────────────
// Shared between the home page (featured) and the work grid so the card
// only lives in one place.

import DOMPurify from 'dompurify';
import { mediaUrl, type Project } from './api';

/// Build a single project card. `index` drives the editorial index number.
export function projectCard(project: Project, index: number): string {
  const cover = mediaUrl(project.cover, 'medium');
  const accent = project.accent || '#ff2d6b';
  const num = String(index + 1).padStart(2, '0');
  const disciplines = (project.disciplines ?? [])
    .map((d) => DOMPurify.sanitize(d.name))
    .join(' · ');

  const media = cover
    ? `<img class="work-card__img" src="${cover}" alt="${DOMPurify.sanitize(project.cover?.alternativeText ?? project.title)}" loading="lazy" />`
    : `<div class="work-card__placeholder" style="--accent:${accent}">
        <span class="placeholder__label">Placeholder</span>
        <span class="placeholder__note">Add image in Strapi</span>
        <span class="placeholder__name">${DOMPurify.sanitize(project.title)}</span>
      </div>`;

  return `
    <a class="work-card" href="case-study.html?slug=${encodeURIComponent(project.slug)}" style="--accent:${accent}">
      <div class="work-card__media">
        <span class="work-card__index">${num}</span>
        ${media}
      </div>
      <div class="work-card__body">
        <h3 class="work-card__title">${DOMPurify.sanitize(project.title)}</h3>
        ${disciplines ? `<p class="work-card__tags">${disciplines}</p>` : ''}
        ${project.summary ? `<p class="work-card__summary">${DOMPurify.sanitize(project.summary)}</p>` : ''}
        <span class="work-card__cta">View case study →</span>
      </div>
    </a>
  `;
}

export function renderCards(projects: Project[]): string {
  return projects.map((p, i) => projectCard(p, i)).join('');
}
