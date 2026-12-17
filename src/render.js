// ============================================================
//  RENDU HTML
//  Construit la page à partir de content.js.
// ============================================================

// Échappe le texte avant de l'insérer dans le HTML.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Flèche dessinée (pas de caractère Unicode en guise d'icône).
const arrowDown = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>`;

function renderIndex(items) {
  const links = items
    .map(
      (it) => `
      <li>
        <a href="#${esc(it.id)}" data-index="${esc(it.id)}">
          <span class="index-num">${it.num ? esc(it.num) : ''}</span>
          <span class="index-label">${esc(it.label)}</span>
          <span class="index-short">${esc(it.num || it.short || it.label)}</span>
        </a>
      </li>`,
    )
    .join('');
  return `<nav class="index" aria-label="Sommaire"><ol>${links}</ol></nav>`;
}

function renderHero(h) {
  return `
  <section id="accueil" class="hero" aria-labelledby="hero-name">
    <div class="hero-text">
      <h1 id="hero-name" class="hero-name" data-reveal>${esc(h.name)}</h1>
      <p class="hero-tagline" data-reveal>${esc(h.tagline)}</p>
      <p class="hero-context" data-reveal>${esc(h.context)}</p>
      <div class="hero-actions" data-reveal>
        <a class="hero-start" href="${esc(h.start.target)}">${esc(h.start.label)} ${arrowDown}</a>
        <a class="hero-contact" href="${esc(h.contact.target)}">${esc(h.contact.label)}</a>
      </div>
    </div>
  </section>`;
}

// Met en évidence les emplacements [À COMPLÉTER …] dans un texte.
const withTodo = (s) => esc(s).replace(/\[À (COMPLÉTER|CONFIRMER)[^\]]*\]/g, (m) => `<span class="todo">${m}</span>`);

const list = (items) => `<ul>${items.map((t) => `<li>${withTodo(t)}</li>`).join('')}</ul>`;

// Une étape de transition : zone de scroll où le nuage change de forme.
// `step` est l'indice de la forme dans la séquence globale du nuage.
function renderStep(s, step) {
  const caption = s.caption
    ? `<div class="step-caption">
         <p class="step-text">${s.caption.sr ? `<span class="sr-only">${esc(s.caption.sr)} </span>` : ''}${esc(s.caption.text)}</p>
       </div>`
    : '';
  return `<div class="chapter-step" data-step="${step}">${caption}</div>`;
}

function renderCase(c, id) {
  const k = c.case;
  const cycle = k.cycle
    ? `<div class="case-row case-cycle">
         <h4>Le cycle commercial</h4>
         <ol>${k.cycle.map((x) => `<li><strong>${esc(x.stage)}</strong> ${withTodo(x.text)}</li>`).join('')}</ol>
       </div>`
    : '';
  const proof = k.proof
    ? `<figure class="case-proof">
         <img src="${esc(k.proof.src)}" alt="${esc(k.proof.alt)}" loading="lazy" decoding="async">
         <figcaption>${esc(k.proof.caption)}</figcaption>
       </figure>`
    : '';
  const actions = [...c.did, ...(k.extra || [])];
  return `
    <div class="case" id="${esc(id)}-case" data-case inert>
      <div class="case-inner">
        <dl class="case-grid">
          <div class="case-row"><dt>Contexte</dt><dd>${withTodo(k.context)}</dd></div>
          <div class="case-row"><dt>Mission</dt><dd>${withTodo(k.mission)}</dd></div>
          <div class="case-row"><dt>Ce que j'ai fait</dt><dd>${list(actions)}</dd></div>
          <div class="case-row"><dt>Résultat</dt><dd class="case-result">${withTodo(k.result)}</dd></div>
          <div class="case-row"><dt>Compétences</dt><dd>${k.skills.map(esc).join(', ')}</dd></div>
        </dl>
        ${cycle}
        ${proof}
      </div>
    </div>`;
}

function renderChapter(c, firstStep, next) {
  const where = [c.company, c.place].filter(Boolean).join(', ');
  const when = [c.duration, c.period].filter(Boolean).map(withTodo).join(', ');
  const caseBlock = c.case
    ? `<button class="case-toggle" type="button" aria-expanded="false" aria-controls="${esc(c.id)}-case">
         <span data-label-open>Ouvrir l'étude de cas</span><span data-label-close hidden>Fermer l'étude de cas</span>
       </button>
       ${renderCase(c, c.id)}`
    : '';
  const nextLink = next
    ? `<a class="chapter-next" href="#${esc(next.id)}">Suivant : ${esc(next.label)} ${arrowDown}</a>`
    : '';

  return `
  <section id="${esc(c.id)}" class="chapter${c.next ? ' chapter-upcoming' : ''}" aria-labelledby="${esc(c.id)}-titre">
    ${c.steps.map((s, i) => renderStep(s, firstStep + i)).join('')}
    <div class="chapter-body">
      <header class="chapter-head">
        <h2 id="${esc(c.id)}-titre">${esc(c.role)}</h2>
        <p class="chapter-where">${esc(where)}</p>
        ${when ? `<p class="chapter-when">${when}</p>` : ''}
      </header>
      <div class="chapter-did">
        ${c.next ? '' : `<h3>Ce que j'ai fait</h3>`}
        ${list(c.did)}
      </div>
      <div class="chapter-more">
        ${caseBlock}
        ${nextLink}
      </div>
    </div>
  </section>`;
}

// --- Niveau 2 : grille « Ce qui m'a construit » ---------------
const img = (i, sizes) =>
  `<img src="${esc(i.src)}" alt="${esc(i.alt)}" width="${i.w}" height="${i.h}" sizes="${sizes}" loading="lazy" decoding="async">`;

// Carte d'expérience : la compétence transférable passe en premier
// visuellement (CSS), mais le titre reste en tête pour la lecture.
function renderJob(j) {
  return `
    <article class="tile tile-job tile-${esc(j.size)}">
      <h3>${esc(j.role)}</h3>
      <p class="tile-meta">${esc(j.where)}<br>${withTodo(j.period)}</p>
      <p class="tile-skill">${esc(j.skill)}</p>
    </article>`;
}

function renderProject(p) {
  const link = p.link
    ? `<a class="tile-link" href="${esc(p.link.href)}" target="_blank" rel="noopener">${esc(p.link.label)}<span class="sr-only"> (nouvel onglet)</span></a>`
    : '';
  return `
    <article class="tile tile-project tile-${esc(p.size)}${p.image ? ' has-image' : ''}">
      ${p.image ? `<figure class="tile-media">${img(p.image, '(min-width: 900px) 40vw, 100vw')}</figure>` : ''}
      <div class="tile-text">
        <h4>${esc(p.title)}</h4>
        <p class="tile-meta">${esc(p.role)}</p>
        <p>${esc(p.text)}</p>
        ${link}
      </div>
    </article>`;
}

function renderEngagement(e) {
  return `
    <article class="tile tile-engagement${e.image ? ' has-image' : ' tile-compact'}">
      ${e.image ? `<figure class="tile-media">${img(e.image, '(min-width: 900px) 30vw, 100vw')}</figure>` : ''}
      <div class="tile-text">
        <h4>${esc(e.title)}</h4>
        <p>${esc(e.text)}</p>
      </div>
    </article>`;
}

function renderBuilt(b) {
  return `
  <section id="construit" class="built" aria-labelledby="construit-titre">
    <h2 id="construit-titre">${esc(b.title)}</h2>

    <div class="bento bento-jobs">
      ${b.jobs.map(renderJob).join('')}
      <div class="tile tile-todo">${list(b.todo)}</div>
    </div>

    <h3 class="built-sub">${esc(b.projectsTitle)}</h3>
    <div class="bento bento-projects">${b.projects.map(renderProject).join('')}</div>

    <h3 class="built-sub">${esc(b.engagementsTitle)}</h3>
    <div class="bento bento-engagements">${b.engagements.map(renderEngagement).join('')}</div>

    <h3 class="built-sub">${esc(b.interestsTitle)}</h3>
    <ul class="interests">
      ${b.interests
        .map((i) => `<li><span class="interest-name">${esc(i.name)}</span>${i.detail ? ` <span class="interest-detail">${esc(i.detail)}</span>` : ''}</li>`)
        .join('')}
    </ul>
  </section>`;
}

// --- Niveau 3 : le socle --------------------------------------
// Quatre boutons de même taille ; chacun ouvre son détail sous la rangée.
function renderSocle(s, step) {
  const blocks = s.blocks
    .map(
      (b) => `
      <li>
        <button class="block" type="button" aria-expanded="false" aria-controls="socle-${esc(b.id)}">
          <span class="block-years">${esc(b.years)}</span>
          <span class="block-title">${esc(b.title)}</span>
          <span class="block-quote">«&nbsp;${esc(b.quote)}&nbsp;»</span>
        </button>
      </li>`,
    )
    .join('');
  const panels = s.blocks
    .map(
      (b) => `
      <div class="block-detail" id="socle-${esc(b.id)}" hidden>
        <p class="block-detail-title">${esc(b.title)}, ${esc(b.years)}</p>
        <ul>${b.details.map((d) => `<li>${withTodo(d)}</li>`).join('')}</ul>
      </div>`,
    )
    .join('');

  return `
  <section id="socle" class="socle" aria-labelledby="socle-titre">
    ${renderStep(s.step, step)}
    <div class="socle-body">
      <h2 id="socle-titre">${esc(s.title)}</h2>
      <ol class="blocks">${blocks}</ol>
      <div class="block-details">${panels}</div>
      <dl class="band">
        ${s.band.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}
      </dl>
    </div>
  </section>`;
}

// --- 06 : contact ---------------------------------------------
function renderContact(c) {
  return `
  <section id="contact" class="contact" aria-labelledby="contact-titre">
    <h2 id="contact-titre">${esc(c.title)}</h2>
    <div class="contact-actions">
      <a class="button button-primary" href="mailto:${esc(c.email)}">${esc(c.cta)}</a>
      <a class="button" href="${esc(c.cv)}" download>${esc(c.cvLabel)}<span class="sr-only"> (PDF)</span></a>
      <span class="contact-note">${withTodo(c.cvNote)}</span>
    </div>
    <ul class="contact-list">
      <li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
      <li><a href="${esc(c.phoneHref)}">${esc(c.phone)}</a></li>
      <li><a href="${esc(c.linkedin)}" target="_blank" rel="noopener">${esc(c.linkedinLabel)}<span class="sr-only"> (LinkedIn, nouvel onglet)</span></a></li>
    </ul>
    <footer class="site-footer"><p>${esc(c.footer)}</p></footer>
  </section>`;
}

// Chapitres du Niveau 1. La forme 0 du nuage est le portrait de
// l'accueil, donc les étapes des chapitres commencent à 1.
function renderChapters(content) {
  const order = content.index.map((it) => it.id);
  let step = 1;
  return content.chapters
    .map((c) => {
      const nextId = order[order.indexOf(c.id) + 1];
      const next = content.index.find((it) => it.id === nextId);
      const html = renderChapter(c, step, next);
      step += c.steps.length;
      return html;
    })
    .join('');
}

// Indice de la forme « socle » : après le portrait et toutes les étapes.
const socleStep = (content) => 1 + content.chapters.reduce((n, c) => n + c.steps.length, 0);

export function renderSite(root, content) {
  document.title = content.meta.title;
  root.innerHTML = `
    ${renderIndex(content.index)}
    <main id="contenu">
      ${renderHero(content.hero)}
      ${renderChapters(content)}
      ${renderBuilt(content.built)}
      ${renderSocle(content.socle, socleStep(content))}
      ${renderContact(content.contact)}
    </main>`;
}
