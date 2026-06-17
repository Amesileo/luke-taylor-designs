// ─── Contact form ─────────────────────────────────────────────────────
// POSTs to Strapi's submissions endpoint with inline validation + feedback.
// Adapts the FormController pattern from the WJCD project.

import { createSubmission } from './api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function init(): void {
  const form = document.querySelector<HTMLFormElement>('.contact-form');
  if (!form) return;

  const result = form.querySelector<HTMLElement>('.form-result')!;
  const btn = form.querySelector<HTMLButtonElement>('[type="submit"]');
  const emailInput = form.querySelector<HTMLInputElement>('input[type="email"]');

  if (emailInput) {
    emailInput.addEventListener('blur', () => {
      if (emailInput.value && !EMAIL_RE.test(emailInput.value.trim())) {
        emailInput.setCustomValidity('Please enter a valid email address (e.g. you@example.com)');
        emailInput.reportValidity();
      } else {
        emailInput.setCustomValidity('');
      }
    });
    emailInput.addEventListener('input', () => emailInput.setCustomValidity(''));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
    };

    if (btn) {
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = 'Sending…';
      btn.disabled = true;
    }
    result.className = 'form-result';
    result.textContent = '';

    try {
      await createSubmission(payload);
      result.className = 'form-result form-result--success is-visible';
      result.textContent = "Thank you. Your message is on its way, I'll be in touch soon.";
      form.reset();
    } catch (err) {
      result.className = 'form-result form-result--error is-visible';
      result.textContent =
        'Something went wrong. Please try again, or email ltt1602@gmail.com directly.';
      console.error(err);
    } finally {
      if (btn) {
        btn.removeAttribute('aria-busy');
        btn.textContent = 'Send message';
        btn.disabled = false;
      }
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}

init();
