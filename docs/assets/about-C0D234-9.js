import{c as e,i as t,n}from"./main-DQbN7HF8.js";import{t as r}from"./marked.esm-Ccg6WR5l.js";async function i(){let i=document.getElementById(`about-content`);if(i)try{let a=await t(),o=e(a.headshot,`medium`),s=a.bio?n.sanitize(r.parse(a.bio)):``,c=Array.isArray(a.services)?a.services:[],l=c.length?`<div class="about__services">
           <p class="about__services-label">/ what I do</p>
           <ul role="list">
             ${c.map(e=>`
               <li class="service">
                 <h3 class="service__title">${n.sanitize(e.title??``)}</h3>
                 <p class="service__desc">${n.sanitize(e.description??``)}</p>
               </li>`).join(``)}
           </ul>
         </div>`:``;i.innerHTML=`
      <div class="about__intro">
        ${o?`<div class="about__photo"><img src="${o}" alt="Luke Taylor" /></div>`:`<div class="about__photo about__photo--placeholder">
                <span class="placeholder__label">Placeholder</span>
                <span class="placeholder__note">Add headshot in Strapi</span>
              </div>`}
        <div class="about__bio">${s}</div>
      </div>
      ${l}
    `}catch(e){i.innerHTML=`<p class="empty">Couldn't load this page. Make sure the CMS is running.</p>`,console.error(e)}}i();