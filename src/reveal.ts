// ─── Scroll reveal ────────────────────────────────────────────────────
// Lightweight IntersectionObserver that adds `is-visible` to any element
// (or its direct children, for [data-reveal] containers) as it scrolls in.

export function initReveal(): void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const targets: Element[] = [];
  document.querySelectorAll('[data-reveal]').forEach((container) => {
    const children = Array.from(container.children);
    if (children.length) targets.push(...children);
    else targets.push(container);
  });

  // Only handle elements not already revealed (initReveal may run again
  // after async content renders).
  const fresh = targets.filter((el) => !el.classList.contains('is-visible'));

  if (prefersReduced) {
    fresh.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  fresh.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.transitionDelay = `${(i % 4) * 70}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );

  fresh.forEach((el) => observer.observe(el));
}
