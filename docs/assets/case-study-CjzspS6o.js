import{c as e,n as t,o as n}from"./main-DQbN7HF8.js";import{t as r}from"./marked.esm-Ccg6WR5l.js";function i(e,n){return n?`
    <div class="cs-meta__item">
      <dt>${t.sanitize(e)}</dt>
      <dd>${t.sanitize(n)}</dd>
    </div>`:``}function a(n){let r=n.gallery??[];return r.length?`<div class="cs-gallery">${r.map(r=>{let i=e(r,`large`);return i?`<figure class="cs-gallery__item"><img src="${i}" alt="${t.sanitize(r.alternativeText??n.title)}" loading="lazy" /></figure>`:``}).join(``)}</div>`:`<div class="cs-gallery">
      <div class="cs-gallery__placeholder">
        <span class="placeholder__label">Placeholder</span>
        <span class="placeholder__note">Add gallery images in Strapi</span>
      </div>
    </div>`}async function o(){let o=document.getElementById(`case-study`);if(!o)return;let s=new URLSearchParams(window.location.search).get(`slug`);if(!s){o.innerHTML=`<p class="empty">Project not found. <a href="work.html">Back to work</a></p>`;return}try{let c=await n(s);if(!c){o.innerHTML=`<p class="empty">Project not found. <a href="work.html">Back to work</a></p>`;return}document.title=`${c.title} · Luke Taylor`;let l=c.accent||`#ff2d6b`,u=e(c.cover,`large`),d=(c.disciplines??[]).map(e=>t.sanitize(e.name)).join(` · `),f=c.body?t.sanitize(r.parse(c.body)):``;o.style.setProperty(`--accent`,l),o.innerHTML=`
      <a href="work.html" class="cs-back">← Back to work</a>

      <header class="cs-header">
        ${d?`<p class="cs-header__tags">${d}</p>`:``}
        <h1 class="cs-header__title">${t.sanitize(c.title)}</h1>
        ${c.summary?`<p class="cs-header__summary">${t.sanitize(c.summary)}</p>`:``}
      </header>

      ${u?`<div class="cs-cover"><img src="${u}" alt="${t.sanitize(c.cover?.alternativeText??c.title)}" /></div>`:`<div class="cs-cover cs-cover--placeholder">
              <span class="placeholder__label">Placeholder</span>
              <span class="placeholder__note">Add image in Strapi</span>
              <span class="placeholder__name">${t.sanitize(c.title)}</span>
            </div>`}

      ${a(c)}

      <dl class="cs-meta">
        ${i(`Client`,c.client)}
        ${i(`Year`,c.year)}
        ${i(`Role`,c.role)}
        ${c.external_url?`<div class="cs-meta__item"><dt>Live</dt><dd><a href="${c.external_url}" target="_blank" rel="noopener">Visit ↗</a></dd></div>`:``}
      </dl>

      <div class="cs-body">${f}</div>

      ${c.credits?`<p class="cs-credits">${t.sanitize(c.credits)}</p>`:``}

      <div class="cs-next">
        <a href="contact.html" class="button button--accent">Start a project like this</a>
      </div>
    `}catch(e){o.innerHTML=`<p class="empty">Couldn't load this project. <a href="work.html">Back to work</a></p>`,console.error(e)}}o();