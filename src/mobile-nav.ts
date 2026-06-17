// ─── Mobile Navigation Controller ────────────────────────────────
// Handles open/close of the mobile slide-in menu panel + active links.
// Initialised in main.ts.

export class MobileNav {
  private menu!: HTMLElement;
  private openBtn!: HTMLButtonElement;
  private closeBtn!: HTMLButtonElement;
  private backdrop!: HTMLElement;
  private isOpen = false;

  constructor() {
    const menu = document.querySelector<HTMLElement>('.nav-mobile-menu');
    const openBtn = document.querySelector<HTMLButtonElement>('.nav-mobile button');
    const closeBtn = document.querySelector<HTMLButtonElement>('.nav-mobile-menu__close');
    const backdrop = document.querySelector<HTMLElement>('.nav-mobile-menu__backdrop');

    if (!menu || !openBtn || !closeBtn || !backdrop) return;

    this.menu = menu;
    this.openBtn = openBtn;
    this.closeBtn = closeBtn;
    this.backdrop = backdrop;

    this.setActiveLinks();
    this.bindEvents();
  }

  private setActiveLinks(): void {
    const current = window.location.pathname.replace(/\/$/, '') || '/';

    const mark = (selector: string, activeClass: string) => {
      document.querySelectorAll<HTMLAnchorElement>(selector).forEach((link) => {
        const href = new URL(link.href).pathname.replace(/\/$/, '') || '/';
        const isActive = href === '/' ? current === '/' : current.startsWith(href);
        link.classList.toggle(activeClass, isActive);
      });
    };

    mark('.nav__link', 'nav__link--active');
    mark('.nav-mobile-menu__link', 'nav-mobile-menu__link--active');
  }

  private open(): void {
    this.isOpen = true;
    this.menu.classList.add('is-open');
    this.openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    this.closeBtn.focus();
  }

  private close(): void {
    this.isOpen = false;
    this.menu.classList.remove('is-open');
    this.openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    this.openBtn.focus();
  }

  private bindEvents(): void {
    this.openBtn.addEventListener('click', () => this.open());
    this.closeBtn.addEventListener('click', () => this.close());
    this.backdrop.addEventListener('click', () => this.close());

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });

    this.menu
      .querySelectorAll<HTMLAnchorElement>('.nav-mobile-menu__link')
      .forEach((link) => link.addEventListener('click', () => this.close()));

    // Trap focus inside the panel while open
    this.menu.addEventListener('keydown', (e) => {
      if (!this.isOpen || e.key !== 'Tab') return;
      const focusable = this.menu.querySelectorAll<HTMLElement>(
        'button, a, input, [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }
}
