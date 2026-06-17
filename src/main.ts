import './assets/styles/main.scss';
import { MobileNav } from './mobile-nav';
import { initReveal } from './reveal';
import { getFeaturedProjects, getAbout } from './api';
import { renderCards } from './cards';

// ─── Home: featured work ──────────────────────────────────────────────
async function loadFeatured(): Promise<void> {
  const container = document.getElementById('featured-work');
  if (!container) return; // only on the home page

  try {
    const projects = await getFeaturedProjects();
    if (!projects.length) {
      container.innerHTML = '<p class="empty">No featured work yet. Check back soon.</p>';
      return;
    }
    container.innerHTML = renderCards(projects.slice(0, 3));
    initReveal();
  } catch (err) {
    container.innerHTML =
      '<p class="empty">Couldn\'t load work right now. Make sure the CMS is running.</p>';
    console.error(err);
  }
}

// ─── Nav: latest obsession ────────────────────────────────────────────
// Client-editable "Latest obsession" tag under the logo. Shows the value
// from Strapi, or keeps the "Placeholder" default until one is set.
async function loadObsession(): Promise<void> {
  const tags = document.querySelectorAll<HTMLElement>('[data-obsession-tag]');
  if (!tags.length) return;
  try {
    const about = await getAbout();
    const text = about.latest_obsession?.trim();
    if (text) {
      document
        .querySelectorAll<HTMLElement>('[data-obsession]')
        .forEach((el) => (el.textContent = text));
    }
  } catch (err) {
    console.error(err); // Strapi unreachable — fall back to the placeholder text
  } finally {
    tags.forEach((el) => el.removeAttribute('hidden'));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MobileNav();
  initReveal();

  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  void loadObsession();
  void loadFeatured();
});
