// ============================================================
//  RENDU HTML (v3)
//  Construit la page à partir de content.js.
// ============================================================

// Échappe le texte avant de l'insérer dans le HTML.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const arrowDown = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>`;
const closeIcon = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;

const fmt = (n) => n.toLocaleString('fr-FR').replace(/ /g, ' ');

// Nombre qui compte quand il entre à l'écran (voir effects.js). Le texte
// final est déjà dans la page : sans JavaScript, il s'affiche tel quel.
const counter = (n) =>
  `<span class="count" data-count="${n.value}" data-suffix="${esc(n.suffix || '')}">${fmt(n.value)}${esc(n.suffix || '')}</span>`;

// --- Index, progression et barre fixe --------------------------
function renderIndex(tree) {
  const item = (it) => `
      <li>
        <a href="#${esc(it.id)}" data-index="${esc(it.id)}">
          <span class="index-label">${esc(it.label)}</span>
          <span class="index-short">${esc(it.short || it.label)}</span>
        </a>
        ${
          it.children?.length
            ? `<ol class="index-sub">${it.children
                .map((c) => `<li><a href="#${esc(c.id)}" data-index="${esc(c.id)}" data-parent="${esc(it.id)}">${esc(c.label)}</a></li>`)
                .join('')}</ol>`
            : ''
        }
      </li>`;
  return `<nav class="index" aria-label="Sommaire">
      <div class="progress" aria-hidden="true"><span class="progress-fill"></span></div>
      <ol>${tree.map(item).join('')}</ol>
    </nav>`;
}

function renderTopbar(t, contact, name) {
  return `
  <header class="topbar">
    <a class="topbar-name" href="#accueil">${esc(name)}</a>
    <div class="topbar-actions">
      <button class="pill pill-quick magnetic" type="button" data-open="quick">${esc(t.quick)}</button>
      <a class="pill magnetic" href="${esc(contact.cv)}" download>${esc(t.cv)}<span class="sr-only"> (PDF)</span></a>
      <a class="pill pill-primary magnetic" href="#contact">${esc(t.contact)}</a>
    </div>
  </header>`;
}

// En-tête commun : grand titre (révélé mot par mot) et introduction.
const sectionHead = (id, title, intro) => `
    <header class="section-head">
      <h2 id="${esc(id)}-titre" class="section-title" data-split>${esc(title)}</h2>
      ${intro ? `<p class="section-intro" data-rise>${esc(intro)}</p>` : ''}
    </header>`;

// Prénom et nom sur deux lignes, sans mise en avant d'un mot.
// avoid-ai-design-ignore: SD5
function renderHero(h) {
  const [first, ...rest] = h.name.split(' ');
  return `
  <section id="accueil" class="hero" aria-labelledby="hero-name" data-ambiance="accueil">
    <div class="hero-text">
      <h1 id="hero-name" class="hero-name" data-reveal aria-label="${esc(h.name)}"><span data-scramble>${esc(first)}</span> <span data-scramble>${esc(rest.join(' '))}</span></h1>
      <p class="hero-tagline" data-reveal>${esc(h.tagline)}</p>
      <p class="hero-context" data-reveal>${esc(h.context)}</p>
      <div class="hero-actions" data-reveal>
        <a class="hero-start" href="${esc(h.start.target)}">${esc(h.start.label)} ${arrowDown}</a>
      </div>
    </div>
  </section>`;
}

// --- Qui je suis : le texte, et un ticket de caisse à côté -----
// Le ticket résume le texte : chaque étape s'imprime quand on lit le
// paragraphe qui lui correspond (reveal.js). On peut le faire pivoter.
function renderReceipt(r) {
  const row = (x) =>
    `<p class="receipt-row${x.total ? ' is-total' : ''}"><span class="receipt-k">${esc(x.k)}</span><span class="receipt-dots"></span><span class="receipt-v">${esc(x.v)}</span></p>`;
  const last = r.steps.length - 1;
  return `
    <div class="split-visual receipt-zone" aria-hidden="true">
      <div class="receipt-stage">
        <div class="receipt" data-receipt>
          <div class="receipt-paper">
            <p class="receipt-head">${esc(r.head)}</p>
            <p class="receipt-sub">${esc(r.sub)}</p>
            <p class="receipt-rule"></p>
            ${r.steps
              .map(
                (st, i) => `<div class="receipt-step" data-step="${i}">
                  ${i === last ? '<p class="receipt-rule"></p>' : ''}
                  ${st.map(row).join('')}
                  ${i === last ? `<p class="receipt-rule"></p><p class="receipt-quote">${esc(r.quote)}</p><p class="receipt-code"></p>` : ''}
                </div>`,
              )
              .join('')}
          </div>
          <span class="receipt-shine"></span>
        </div>
      </div>
      <p class="receipt-hint">${esc(r.hint)}</p>
    </div>`;
}

function renderPresentation(p) {
  const [lead, ...rest] = p.text;
  return `
  <section id="presentation" class="presentation split" aria-labelledby="presentation-titre" data-ambiance="presentation">
    <div class="split-text veil">
      ${sectionHead('presentation', p.title)}
      <p class="presentation-quote presentation-p" data-rise data-para="0">${esc(lead)}</p>
      ${rest.map((t, i) => `<p class="presentation-p" data-rise data-para="${i + 1}">${esc(t)}</p>`).join('')}
    </div>
    ${renderReceipt(p.receipt)}
  </section>`;
}

// --- Expériences : visuel propre à chaque panneau --------------
function houseSvg() {
  // Maison en fil de fer : murs, toit, fenêtres, porte, isolation,
  // panneaux. Chaque partie se dessine au scroll (experiences.js).
  const rungs = Array.from({ length: 7 }, (_, i) => `<line class="h-iso" x1="${70 + i * 30}" y1="150" x2="${50 + i * 30}" y2="270"/>`).join('');
  // La maison 3D (house3d.js) prend la place du dessin dès qu'elle est
  // prête ; le dessin reste si WebGL manque.
  return `
  <div class="house-wrap">
  <div class="house3d" aria-hidden="true"></div>
  <svg class="house" viewBox="0 0 320 300" aria-hidden="true">
    <g fill="none" stroke-linejoin="round">
      <path class="h-wall" d="M50 150 V270 H270 V150"/>
      <path class="h-roof" d="M30 160 L160 50 L290 160"/>
      <path class="h-chimney" d="M220 100 V65 H245 V122"/>
      <rect class="h-win" x="80" y="175" width="45" height="40"/>
      <rect class="h-win" x="195" y="175" width="45" height="40"/>
      <path class="h-door" d="M140 270 V215 H180 V270"/>
      <g class="h-isos">${rungs}</g>
      <path class="h-glaze" d="M102 175 V215 M80 195 H125 M217 175 V215 M195 195 H240"/>
      <path class="h-panels" d="M175 72 L250 135 M195 89 L270 152 M160 82 L235 145"/>
    </g>
  </svg>
  </div>
  <div class="dpe" aria-hidden="true">
    ${['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((l, i) => `<span class="dpe-bar dpe-${l}" style="--w:${45 + i * 8}%">${l}</span>`).join('')}
    <span class="dpe-arrow"></span>
  </div>`;
}

function callsVisual(n) {
  // Journal d'appels illustratif : les lignes reprennent les colonnes du
  // vrai tableau (statut, commentaire, relance) sans aucune donnée.
  const rows = Array.from(
    { length: 7 },
    (_, i) => `<li class="call-row"><span class="call-dot s${i % 3}"></span><span class="bar w${i % 4}"></span><span class="bar short"></span></li>`,
  ).join('');
  return `
  <div class="calls" aria-hidden="true">
    <div class="calls-head"><span>Statut</span><span>Commentaire</span><span>Relance</span></div>
    <ol class="calls-list">${rows}</ol>
    <p class="calls-total">≈&nbsp;<span class="calls-count" data-to="${n.value}">0</span> appels</p>
  </div>`;
}

function gaugeVisual(n) {
  return `
  <div class="gauge" aria-hidden="true">
    <div class="gauge-track"><span class="gauge-fill"></span></div>
    <div class="gauge-scale"><span>0 €</span><span>650 €</span><span>1&nbsp;300 €</span></div>
    <p class="gauge-value">Lots réunis&nbsp;: <span class="gauge-count" data-to="${n.value}">${fmt(n.value)}</span>&nbsp;€</p>
  </div>`;
}

function renderPanel(e, i) {
  const visual = e.visual === 'house' ? houseSvg() : e.visual === 'calls' ? callsVisual(e.number) : gaugeVisual(e.number);
  return `
  <article id="${esc(e.id)}" class="panel panel-${esc(e.side)}" aria-labelledby="${esc(e.id)}-titre" data-panel="${i}">
    <div class="panel-text">
      <p class="panel-when">${esc(e.when)}</p>
      <h3 id="${esc(e.id)}-titre" class="panel-title">${esc(e.role)}</h3>
      <p class="panel-where">${esc(e.where)}</p>
      <p class="panel-hook">${esc(e.hook)}</p>
      <p class="panel-result">${esc(e.number.prefix)}${counter(e.number)}${esc(e.number.after)}</p>
      <button class="button magnetic" type="button" data-open="case-${esc(e.id)}">Voir le cas complet</button>
    </div>
    <div class="panel-visual">
      <div class="panel-number-zone" aria-hidden="true"></div>
      <p class="panel-caption">${esc(e.caption)}</p>
      <div class="panel-anim">${visual}</div>
    </div>
  </article>`;
}

// Flèche précédente ou suivante, pour la galerie et l'image agrandie.
function navButton(dir, label, cls) {
  const d = dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7';
  return `<button class="${cls} ${cls}-${dir}" type="button" data-step="${dir === 'prev' ? -1 : 1}" aria-label="${label}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
}

// Le cas complet, dans une fenêtre plein écran (dialog natif).
function renderCaseDialog(e) {
  const k = e.case;
  const missions = k.missions
    ? `<ul>${k.missions.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`
    : `<ol class="cycle">${k.cycle.map((c) => `<li><strong>${esc(c.stage)}</strong><span>${esc(c.text)}</span></li>`).join('')}</ol>`;
  // Les preuves en galerie : une grande image visible tout de suite,
  // des flèches et des vignettes pour passer de l'une à l'autre sans
  // rien fermer (effects.js). Un clic sur l'image l'agrandit.
  const items = k.proofs || [];
  const main = items[0];
  const multi = items.length > 1;
  const thumb = (p, i) => `<li>
          <button class="proof-thumb" type="button" data-item data-index="${i}" aria-current="${i === 0}" data-src="${esc(p.src)}" data-alt="${esc(p.alt)}" data-says="${esc(p.says)}" data-caption="${esc(p.caption)}">
            <img src="${esc(p.src)}" alt="" loading="lazy" decoding="async">
            <span class="proof-thumb-label">${esc(p.label || p.caption)}</span>
          </button>
        </li>`;
  const proof = main
    ? `<figure class="proof" data-viewer>
        <div class="proof-stage">
          <button class="proof-frame" type="button" data-zoom>
            <img src="${esc(main.src)}" alt="${esc(main.alt)}" decoding="async">
            <span class="sr-only">Agrandir la preuve</span>
          </button>
          ${multi ? `${navButton('prev', 'Preuve précédente', 'proof-nav')}${navButton('next', 'Preuve suivante', 'proof-nav')}` : ''}
        </div>
        <figcaption>
          <p class="proof-label">Ce que ça prouve${multi ? `<span class="proof-count">1 / ${items.length}</span>` : ''}</p>
          <p class="proof-says" aria-live="polite">${esc(main.says)}</p>
          <p class="proof-caption">${esc(main.caption)}</p>
        </figcaption>
        ${multi ? `<ul class="proof-strip" aria-label="Toutes les preuves">${items.map(thumb).join('')}</ul>` : ''}
      </figure>`
    : '';
  return `
  <dialog class="sheet" id="case-${esc(e.id)}" aria-labelledby="case-${esc(e.id)}-titre">
    <div class="sheet-inner">
      <button class="sheet-close" type="button" data-close>${closeIcon}<span class="sr-only">Fermer</span></button>
      <p class="panel-when">${esc(e.when)}</p>
      <h3 id="case-${esc(e.id)}-titre" class="sheet-title">${esc(e.role)}</h3>
      <p class="panel-where">${esc(e.where)}</p>
      <div class="case-layout">
        <dl class="case-grid">
          <div class="case-row"><dt>Contexte</dt><dd>${esc(k.context)}</dd></div>
          <div class="case-row"><dt>${esc(k.missionsTitle)}</dt><dd>${missions}</dd></div>
          <div class="case-row"><dt>Résultat</dt><dd class="case-result">${esc(k.result)}</dd></div>
          <div class="case-row"><dt>Ce que ça m'a appris</dt><dd><ul class="skills">${k.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></dd></div>
        </dl>
        ${proof}
      </div>
    </div>
  </dialog>`;
}

function renderExperiences(s, list) {
  return `
  <section id="experiences" class="experiences" aria-labelledby="experiences-titre" data-ambiance="experiences">
    <div class="group-head">${sectionHead('experiences', s.title, s.intro)}</div>
    <div class="h-pin">
      <div class="h-track">${list.map(renderPanel).join('')}</div>
      <div class="h-dots" aria-hidden="true">${list.map(() => '<span></span>').join('')}</div>
    </div>
  </section>`;
}

// --- Ce qui m'a construit ------------------------------------

function renderBuiltCard(c) {
  if (c.kind === 'engagement') {
    return `
    <article class="tile tile-engagement" data-stop="${esc(c.stop)}">
      <h3>${esc(c.role)}</h3>
      <ul class="tile-list">${c.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="pile" data-pile>
        ${c.pile
          .map(
            (p, i) => `<figure class="pile-card" style="--i:${i}" data-src="${esc(p.src)}" data-alt="${esc(p.alt)}" data-caption="${esc(p.caption)}">
              <img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async">
              <figcaption>${esc(p.caption)}</figcaption>
            </figure>`,
          )
          .join('')}
        <div class="pile-actions">
          <button class="pile-next" type="button">Feuilleter<span class="sr-only">, voir le visuel suivant</span></button>
          <button class="pile-zoom" type="button">Agrandir<span class="sr-only"> le visuel du dessus</span></button>
        </div>
      </div>
    </article>`;
  }
  return `
    <article class="tile tile-job" data-stop="${esc(c.stop)}">
      <h3>${esc(c.role)}</h3>
      <p class="tile-meta">${esc(c.where)}${c.period ? `<br>${esc(c.period)}` : ''}</p>
      <p class="tile-skill"><span>Ce que ça m'apporte pour la vente</span> ${esc(c.skill)}</p>
    </article>`;
}

// Les lieux en une ligne : chaque ville s'allume avec la carte qui en
// parle (reveal.js). Remplace l'ancienne carte de la métropole.
function renderLine(stops) {
  return `
  <ol class="metro-line" aria-label="Les lieux de mon parcours, tous dans la métropole lilloise">
    ${stops
      .map(
        (p) => `<li class="metro-stop" data-stop="${esc(p.id)}">
          <span class="metro-dot" aria-hidden="true"></span>
          <span class="metro-name">${esc(p.name)}</span>
          <span class="metro-note">${esc(p.note)}</span>
        </li>`,
      )
      .join('')}
  </ol>`;
}

function renderBuilt(b, s) {
  const jobs = b.cards.filter((c) => c.kind === 'job');
  const engagement = b.cards.find((c) => c.kind === 'engagement');
  return `
  <section id="construit" class="built" aria-labelledby="construit-titre" data-ambiance="construit">
    ${sectionHead('construit', s.title, s.intro)}
    <div class="built-body">
      ${renderLine(b.map)}
      <div class="built-cards">
        <div class="built-jobs">${jobs.map(renderBuiltCard).join('')}</div>
        ${engagement ? renderBuiltCard(engagement) : ''}
      </div>
    </div>
  </section>`;
}

// --- Formation : le socle --------------------------------------
// Une compétence : un bouton si sa preuve existe, sinon du texte. Les
// preuves en fichier sont vérifiées au chargement (effects.js).
function renderSkill(m) {
  if (!m.proof) return `<li><span class="skill">${esc(m.label)}</span></li>`;
  const hint = `<span class="skill-hint" aria-hidden="true">Voir la preuve</span>`;
  if (m.proof === 'project') return `<li><button type="button" class="skill has-proof" data-proof-project>${esc(m.label)}${hint}</button></li>`;
  if (m.proof.startsWith('case-')) return `<li><button type="button" class="skill has-proof" data-open="${esc(m.proof)}">${esc(m.label)}${hint}</button></li>`;
  const verify = m.verify ? ` data-href="${esc(m.verify)}"` : '';
  return `<li><span class="skill" data-proof-file="${esc(m.proof)}" data-label="${esc(m.label)}"${verify}>${esc(m.label)}</span></li>`;
}

function renderFormation(so, s) {
  const p = so.project;
  return `
  <section id="formation" class="socle" aria-labelledby="formation-titre" data-ambiance="formation">
    ${sectionHead('formation', s.title, s.intro)}
    <ol class="stack">
      ${so.blocks
        .map(
          (b) => `<li class="stack-block">
            <p class="stack-years">${esc(b.years)}</p>
            <div>
              <h3 class="stack-title">${esc(b.title)}</h3>
              <p class="stack-where">${esc(b.where)}</p>
            </div>
            <p class="stack-quote">${esc(b.quote)}</p>
          </li>`,
        )
        .join('')}
    </ol>
    <dl class="band">
      ${so.band.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.text)}</dd></div>`).join('')}
    </dl>
    <div class="skills-board">
      <div class="skills-head">
        <h3 class="built-sub">${esc(so.skillsTitle)}</h3>
        <p class="skills-hint">${esc(so.skillsHint)}</p>
      </div>
      ${so.skills
        .map(
          (g, gi) => `<div class="skill-group" data-group="skills-${gi}">
            <h4 class="skill-group-title">${esc(g.group)}</h4>
            <ul class="skill-list">${g.items.map(renderSkill).join('')}</ul>
          </div>`,
        )
        .join('')}
    </div>
    <h3 class="built-sub">${esc(so.projectsTitle)}</h3>
    <article class="project">
      <button class="project-media tilt" type="button" data-lightbox data-caption="${esc(p.title)}">
        <img src="${esc(p.image.src)}" alt="${esc(p.image.alt)}" width="${p.image.w}" height="${p.image.h}" loading="lazy" decoding="async">
        <span class="sr-only">Agrandir la slide</span>
      </button>
      <div class="project-text">
        <h4>${esc(p.title)}</h4>
        <p class="tile-meta">${esc(p.role)}</p>
        <p>${esc(p.text)}</p>
        <a class="tile-link" href="${esc(p.link.href)}" target="_blank" rel="noopener">${esc(p.link.label)}<span class="sr-only"> (nouvel onglet)</span></a>
      </div>
    </article>
    <ul class="other-projects">${so.otherProjects.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  </section>`;
}

// --- En dehors des cours ---------------------------------------
// Problème d'échecs : l'échiquier est dessiné par puzzle.js, à partir
// de la position donnée dans content.js.
function renderPuzzle(pz) {
  return `<div class="puzzle" hidden>
      <div class="board" role="group" aria-label="Échiquier, mat en un coup"></div>
      <div class="puzzle-side">
        <h4 class="puzzle-title">${esc(pz.title)}</h4>
        <p class="puzzle-prompt">${esc(pz.prompt)}</p>
        <p class="puzzle-msg" role="status" aria-live="polite"></p>
        <div class="puzzle-explain" hidden>${pz.explain.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
        <div class="puzzle-actions">
          <button class="puzzle-btn puzzle-retry" type="button" hidden>${esc(pz.retry)}</button>
          <button class="puzzle-btn puzzle-solve" type="button">${esc(pz.solve)}</button>
          <button class="puzzle-btn puzzle-close" type="button">${esc(pz.close)}</button>
        </div>
      </div>
    </div>`;
}

function renderPassions(list, s, pz) {
  return `
  <section id="passions" class="passions" aria-labelledby="passions-titre" data-ambiance="passions">
    ${sectionHead('passions', s.title, s.intro)}
    <ul class="passions-grid">
      ${list
        .map(
          (i) => `<li class="passion${i.puzzle ? ' has-puzzle' : ''}">
            <div class="passion-stage" data-model="${esc(i.model)}" role="img" aria-label="Objet 3D : ${esc(i.name)}, à faire tourner en le glissant"></div>
            ${i.puzzle ? renderPuzzle(pz) : ''}
            <div class="passion-text">
              <h3>${esc(i.name)}</h3>
              ${i.detail ? `<p class="passion-detail">${counter(i.detail)}${esc(i.detail.after)}</p>` : ''}
              <p class="passion-reveals"><span>Ce que ça dit de moi</span> ${esc(i.reveals)}</p>
              ${i.puzzle ? `<button class="puzzle-open" type="button">${esc(pz.open)}</button>` : ''}
            </div>
          </li>`,
        )
        .join('')}
    </ul>
    <p class="passions-hint">Glisser un objet pour le faire tourner.</p>
  </section>`;
}

// --- Où je vais ------------------------------------------------
// Une étape de transition : zone de scroll où le nuage change de forme.
function renderStep(n, caption) {
  return `<div class="chapter-step" data-step="${n}">
      <div class="step-caption">
        <div class="step-zone" aria-hidden="true"></div><p class="step-text"><span class="sr-only">${esc(caption.sr)} </span>${esc(caption.text)}</p></div>
    </div>`;
}

function renderNext(s, list) {
  return `
  <section id="ensuite" class="group" aria-labelledby="ensuite-titre" data-ambiance="ensuite">
    <div class="group-head">${sectionHead('ensuite', s.title, s.intro)}</div>
    ${list
      .map(
        (c) => `
      <section id="${esc(c.id)}" class="chapter" aria-labelledby="${esc(c.id)}-titre">
        <header class="chapter-head veil">
          <p class="chapter-big" data-scramble-on-view>${esc(c.big)}</p>
          <h3 id="${esc(c.id)}-titre">${esc(c.title)}</h3>
          ${c.hook ? `<p class="chapter-hook">${esc(c.hook)}</p>` : ''}
          <p class="chapter-text">${esc(c.text)}</p>
          ${c.cta ? `<p class="chapter-cta"><a class="button button-primary magnetic" href="${esc(c.cta.href)}">${esc(c.cta.label)}</a></p>` : ''}
        </header>
        ${c.shape ? renderStep(1, c.caption) : ''}
      </section>`,
      )
      .join('')}
  </section>`;
}

// --- Contact ---------------------------------------------------
function renderContact(c) {
  return `
  <section id="contact" class="contact" aria-labelledby="contact-titre" data-ambiance="contact">
    ${sectionHead('contact', c.title, c.intro)}
    <div class="contact-actions">
      <a class="button button-primary magnetic" href="mailto:${esc(c.email)}">${esc(c.cta)}</a>
      <a class="button magnetic" href="${esc(c.cv)}" download>${esc(c.cvLabel)}<span class="sr-only"> (PDF)</span></a>
    </div>
    <ul class="contact-list">
      <li>
        <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>
        <button class="copy" type="button" data-copy="${esc(c.email)}" data-done="${esc(c.copied)}">${esc(c.copy)}</button>
      </li>
      <li><a href="${esc(c.phoneHref)}">${esc(c.phone)}</a></li>
      <li><a href="${esc(c.linkedin)}" target="_blank" rel="noopener">${esc(c.linkedinLabel)}<span class="sr-only"> (LinkedIn, nouvel onglet)</span></a></li>
    </ul>
    <footer class="site-footer"><p>${esc(c.footer)}</p></footer>
  </section>`;
}

// --- Fenêtres : version 30 secondes, preuve agrandie -----------
function renderQuick(q, contact) {
  return `
  <dialog class="sheet sheet-quick" id="quick" aria-labelledby="quick-titre">
    <div class="sheet-inner">
      <button class="sheet-close" type="button" data-close>${closeIcon}<span class="sr-only">Fermer</span></button>
      <h2 id="quick-titre" class="sheet-title">${esc(q.title)}</h2>
      <dl class="quick-grid">
        ${q.rows
          .map(
            (r) => `<div><dt>${esc(r.label)}</dt><dd>${
              r.list ? `<ul>${r.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : esc(r.text)
            }</dd></div>`,
          )
          .join('')}
      </dl>
      <div class="contact-actions">
        <a class="button button-primary" href="mailto:${esc(contact.email)}">${esc(contact.cta)}</a>
        <a class="button" href="${esc(contact.cv)}" download>${esc(contact.cvLabel)}<span class="sr-only"> (PDF)</span></a>
        <button class="button button-ghost" type="button" data-close>${esc(q.full)}</button>
      </div>
    </div>
  </dialog>`;
}

const renderLightbox = () => `
  <dialog class="lightbox" id="lightbox" aria-label="Preuve agrandie">
    <button class="sheet-close" type="button" data-close>${closeIcon}<span class="sr-only">Fermer</span></button>
    <figure>
      <div class="lightbox-stage">
        <div class="lightbox-pan" data-pan><img alt="" draggable="false"></div>
        <div class="lightbox-zoom">
          <button type="button" data-zoom-step="-1" aria-label="Dézoomer"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
          <button type="button" data-zoom-step="1" aria-label="Zoomer"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M12 5v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        </div>
        ${navButton('prev', 'Preuve précédente', 'lightbox-nav')}${navButton('next', 'Preuve suivante', 'lightbox-nav')}
      </div>
      <figcaption><p class="lightbox-says"></p><p class="proof-caption"></p><a class="tile-link lightbox-link" href="#" target="_blank" rel="noopener" hidden>Vérifier ce badge sur Claude Academy<span class="sr-only"> (nouvel onglet)</span></a><p class="lightbox-count"></p></figcaption>
    </figure>
  </dialog>`;

/**
 * Construit la page. Renvoie les formes du nuage, par groupe, dans
 * l'ordre du scroll : [[300+, 1600, 1 300 €], [KAM 2030]].
 */
export function renderSite(root, content) {
  const S = content.sections;
  const tree = [
    { id: 'accueil', label: 'Accueil' },
    { id: 'presentation', label: S.presentation.title, short: S.presentation.short },
    {
      id: 'experiences',
      label: S.experiences.title,
      short: S.experiences.short,
      children: content.experiences.map((e) => ({ id: e.id, label: e.label })),
    },
    { id: 'construit', label: S.construit.title, short: S.construit.short },
    { id: 'formation', label: S.formation.title, short: S.formation.short },
    { id: 'passions', label: S.passions.title, short: S.passions.short },
    { id: 'ensuite', label: S.ensuite.title, short: S.ensuite.short, children: content.next.map((c) => ({ id: c.id, label: c.label })) },
    { id: 'contact', label: content.contact.short, short: content.contact.short },
  ];

  document.title = content.meta.title;
  root.innerHTML = `
    ${renderTopbar(content.topbar, content.contact, content.hero.name)}
    ${renderIndex(tree)}
    <main id="contenu">
      ${renderHero(content.hero)}
      ${renderPresentation(S.presentation)}
      ${renderExperiences(S.experiences, content.experiences)}
      ${renderBuilt(content.built, S.construit)}
      ${renderFormation(content.socle, S.formation)}
      ${renderPassions(content.interests, S.passions, content.puzzle)}
      ${renderNext(S.ensuite, content.next)}
      ${renderContact(content.contact)}
    </main>
    ${content.experiences.map(renderCaseDialog).join('')}
    ${renderQuick(content.quick, content.contact)}
    ${renderLightbox()}
    <div class="cursor" aria-hidden="true"></div>`;

  return [
    content.experiences.map((e) => ({ shape: e.shape, color: 'rose', slot: e.side })),
    content.next.filter((c) => c.shape).map((c) => ({ shape: c.shape, color: 'violet', slot: 'right' })),
  ];
}