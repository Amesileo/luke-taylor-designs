// ─── Work page ────────────────────────────────────────────────────────
// Loads all projects + disciplines, renders the grid and the filter chips.
// Filter logic adapts the toggle pattern from the WJCD blog page.

import { getProjects, getDisciplines, type Project, type Discipline } from './api';
import { renderCards } from './cards';
import { initReveal } from './reveal';

let allProjects: Project[] = [];
let disciplines: Discipline[] = [];
let activeFilters: string[] = []; // discipline slugs

function shouldShow(project: Project): boolean {
  if (activeFilters.length === 0) return true;
  const slugs = (project.disciplines ?? []).map((d) => d.slug);
  return activeFilters.some((f) => slugs.includes(f));
}

function renderGrid(): void {
  const grid = document.getElementById('work-grid');
  if (!grid) return;
  const visible = allProjects.filter(shouldShow);
  grid.innerHTML = visible.length
    ? renderCards(visible)
    : '<p class="empty">No projects match those filters.</p>';
  initReveal();
}

function renderFilters(): void {
  const container = document.getElementById('work-filters');
  if (!container) return;

  const buttons = disciplines
    .map(
      (d) =>
        `<button class="filter-chip" data-filter="${d.slug}" type="button">${d.name}</button>`,
    )
    .join('');

  container.innerHTML = `<button class="filter-chip is-active" data-filter="" type="button">All</button>${buttons}`;

  container.querySelectorAll<HTMLButtonElement>('.filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.filter ?? '';

      if (key === '') {
        activeFilters = [];
      } else if (activeFilters.includes(key)) {
        activeFilters = activeFilters.filter((k) => k !== key);
      } else {
        activeFilters = [...activeFilters, key];
      }

      // Reflect state on chips
      container.querySelectorAll<HTMLButtonElement>('.filter-chip').forEach((b) => {
        const k = b.dataset.filter ?? '';
        b.classList.toggle(
          'is-active',
          k === '' ? activeFilters.length === 0 : activeFilters.includes(k),
        );
      });

      renderGrid();
    });
  });
}

async function init(): Promise<void> {
  const grid = document.getElementById('work-grid');
  try {
    [allProjects, disciplines] = await Promise.all([getProjects(), getDisciplines()]);
    renderFilters();
    renderGrid();
  } catch (err) {
    if (grid)
      grid.innerHTML =
        '<p class="empty">Couldn\'t load work right now. Make sure the CMS is running.</p>';
    console.error(err);
  }
}

void init();
