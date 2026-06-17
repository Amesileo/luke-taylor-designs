// ─── About page ───────────────────────────────────────────────────────
// Renders the About single type: bio, headshot and services.

import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { getAbout, mediaUrl } from './api';

async function load(): Promise<void> {
  const container = document.getElementById('about-content');
  if (!container) return;

  try {
    const about = await getAbout();
    const headshot = mediaUrl(about.headshot, 'medium');
    const bioHtml = about.bio ? DOMPurify.sanitize(marked.parse(about.bio) as string) : '';
    const services = Array.isArray(about.services) ? about.services : [];

    const servicesHtml = services.length
      ? `<div class="about__services">
           <p class="about__services-label">/ what I do</p>
           <ul role="list">
             ${services
               .map(
                 (s) => `
               <li class="service">
                 <h3 class="service__title">${DOMPurify.sanitize(s.title ?? '')}</h3>
                 <p class="service__desc">${DOMPurify.sanitize(s.description ?? '')}</p>
               </li>`,
               )
               .join('')}
           </ul>
         </div>`
      : '';

    container.innerHTML = `
      <div class="about__intro">
        ${
          headshot
            ? `<div class="about__photo"><img src="${headshot}" alt="Luke Taylor" /></div>`
            : `<div class="about__photo about__photo--placeholder">
                <span class="placeholder__label">Placeholder</span>
                <span class="placeholder__note">Add headshot in Strapi</span>
              </div>`
        }
        <div class="about__bio">${bioHtml}</div>
      </div>
      ${servicesHtml}
    `;
  } catch (err) {
    container.innerHTML =
      '<p class="empty">Couldn\'t load this page. Make sure the CMS is running.</p>';
    console.error(err);
  }
}

void load();
