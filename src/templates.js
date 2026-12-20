import {
  site,
  projects,
  services,
  processSteps,
  clients,
} from "./data.js";

/* ------------------------------------------------------------------ */
/*  Icons & small helpers                                              */
/* ------------------------------------------------------------------ */

export const starIcon = `<svg class="icon icon--star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 0c.9 6.9 4.2 10.2 12 12-7.8 1.8-11.1 5.1-12 12-.9-6.9-4.2-10.2-12-12C7.8 10.2 11.1 6.9 12 0Z" fill="currentColor"/></svg>`;

export const arrowIcon = `<svg class="icon icon--arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 19 19 5M8.5 5H19v10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const arrowLeftIcon = `<svg class="icon icon--arrow-left" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const arrowUpIcon = `<svg class="icon icon--arrow-up" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function pad(number) {
  return String(number).padStart(2, "0");
}

export function stripTags(value = "") {
  return String(value).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

/**
 * Builds a masked, line-by-line heading for the motion system.
 * Every line is wrapped in .motion-line-mask > .motion-line.
 */
export function splitHeading(lines, options = {}) {
  const {
    tag = "h2",
    id = "",
    className = "",
    manual = false,
    attrs = "",
  } = options;
  const plain = lines.map(stripTags).join(" ");
  const inner = lines
    .map(
      (line) =>
        `<span class="motion-line-mask" aria-hidden="true"><span class="motion-line">${line}</span></span>`
    )
    .join("");

  return `<${tag}${id ? ` id="${id}"` : ""} class="split-lines${className ? ` ${className}` : ""}" data-motion-text="lines"${
    manual ? " data-motion-manual" : ""
  }${attrs ? ` ${attrs}` : ""} aria-label="${escapeHtml(plain)}">${inner}</${tag}>`;
}

/* ------------------------------------------------------------------ */
/*  Header, mobile menu & footer                                       */
/* ------------------------------------------------------------------ */

const navItems = [
  { key: "work", label: "Work", href: "/work/" },
  { key: "studio", label: "Studio", href: "/studio/" },
  { key: "contact", label: "Contact", href: "/contact/" },
];

export function renderHeader(active = "") {
  const links = navItems
    .map(
      (item) =>
        `<a class="site-nav__link${active === item.key ? " is-active" : ""}" href="${item.href}"${
          active === item.key ? ' aria-current="page"' : ""
        }>${item.label}</a>`
    )
    .join("");

  return `<header class="site-header" data-header>
  <div class="site-header__inner">
    <a class="brand" href="/" aria-label="Nocturne — Home" data-cursor-label="Home">
      <span class="brand__mark" aria-hidden="true">${starIcon}</span>
      <span class="brand__word">NOCTURNE</span>
    </a>
    <nav class="site-nav" aria-label="Primary">${links}</nav>
    <div class="site-header__actions">
      <a class="header-cta" href="/contact/" data-magnetic="0.16" data-cursor-label="Say hello">
        <span>Start a project</span>${arrowIcon}
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
        <span class="menu-toggle__label">Menu</span>
        <span class="menu-toggle__icon" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>`;
}

export function renderMobileMenu(active = "") {
  const menuItems = [
    { key: "work", label: "Work", href: "/work/", note: "Selected films & campaigns" },
    { key: "studio", label: "Studio", href: "/studio/", note: "People, process, point of view" },
    { key: "contact", label: "Contact", href: "/contact/", note: "Start a project" },
  ];

  const socials = site.socials
    .map(
      (social) =>
        `<a href="${social.href}" target="_blank" rel="noopener noreferrer">${social.label}</a>`
    )
    .join("");

  return `<div class="mobile-menu" id="mobile-menu" data-menu role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden="true" inert>
  <div class="mobile-menu__inner">
    <p class="mobile-menu__kicker"><span>Nocturne</span><span>Menu — ${new Date().getFullYear()}</span></p>
    <nav class="mobile-menu__nav" aria-label="Mobile primary">
      ${menuItems
        .map(
          (item, index) => `<a class="mobile-menu__link${active === item.key ? " is-active" : ""}" href="${item.href}" data-menu-link>
        <span class="mobile-menu__num">${pad(index + 1)}</span>
        <span class="mobile-menu__label">${item.label}</span>
        <span class="mobile-menu__note">${item.note}</span>
      </a>`
        )
        .join("")}
    </nav>
    <div class="mobile-menu__foot">
      <div>
        <span class="mobile-menu__label-small">New business</span>
        <a href="mailto:${site.email}">${site.email}</a>
      </div>
      <div>
        <span class="mobile-menu__label-small">Follow</span>
        <div class="mobile-menu__socials">${socials}</div>
      </div>
      <p class="mobile-menu__places">Paris — New York<br>Est. 2016</p>
    </div>
  </div>
</div>`;
}

export function renderFooter(options = {}) {
  const {
    withCta = true,
    ctaKicker = "Have a project in mind?",
    ctaLines = ["Have a story", "worth <em>telling?</em>"],
    ctaNote = "Tell us what keeps you up at night. We usually reply within two working days.",
  } = options;

  const cta = withCta
    ? `<section class="footer-cta" aria-labelledby="cta-title">
      <div class="container footer-cta__inner">
        <div class="footer-cta__copy">
          <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">✦</span> ${ctaKicker}</p>
          ${splitHeading(ctaLines, { id: "cta-title", className: "footer-cta__title display" })}
          <p class="footer-cta__note" data-reveal="fade-up">${ctaNote}</p>
        </div>
        <a class="circle-cta" href="/contact/" data-magnetic="0.22" data-cursor-label="Start a project" aria-label="Start a project">
          <span class="circle-cta__inner">
            <span class="circle-cta__text">Start a<br>project</span>
            ${arrowIcon}
          </span>
        </a>
      </div>
    </section>`
    : "";

  const socials = site.socials
    .map(
      (social) =>
        `<li><a href="${social.href}" target="_blank" rel="noopener noreferrer" data-cursor-label="Open">${social.label} ${arrowIcon}</a></li>`
    )
    .join("");

  return `<footer class="site-footer scene-dark" data-footer>
  ${cta}
  <div class="footer-main container">
    <div class="footer-brand">
      <a class="brand brand--footer" href="/" aria-label="Nocturne — Home" data-cursor-label="Home">
        <span class="brand__mark" aria-hidden="true">${starIcon}</span>
        <span class="brand__word">NOCTURNE</span>
      </a>
      <p>An independent film &amp; motion studio. We make stories that linger after the lights go out.</p>
      <p class="footer-brand__places">Paris, FR — New York, US</p>
    </div>
    <div class="footer-col">
      <h2 class="footer-col__title">Explore</h2>
      <ul class="footer-col__list">
        <li><a href="/work/" data-cursor-label="View">Selected work</a></li>
        <li><a href="/studio/" data-cursor-label="View">The studio</a></li>
        <li><a href="/contact/" data-cursor-label="View">Start a project</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h2 class="footer-col__title">Connect</h2>
      <ul class="footer-col__list">
        <li><a href="mailto:${site.email}" data-cursor-label="Email">${site.email}</a></li>
        <li><a href="mailto:${site.pressEmail}" data-cursor-label="Email">${site.pressEmail}</a></li>
        ${socials}
      </ul>
    </div>
    <div class="footer-col footer-col--studios">
      <h2 class="footer-col__title">Studios</h2>
      <address class="footer-col__address">
        <span>Paris</span>
        14 Rue de la Fonderie<br>75011 Paris, France
      </address>
      <address class="footer-col__address">
        <span>New York</span>
        47 Bergen Street<br>Brooklyn, NY 11201
      </address>
    </div>
  </div>
  <div class="footer-legal container">
    <span>© ${new Date().getFullYear()} Nocturne Studio. All rights reserved.</span>
    <span class="footer-clocks">
      <span>Paris <time data-clock="paris">--:--</time></span>
      <span>New York <time data-clock="ny">--:--</time></span>
    </span>
    <a class="footer-top" href="#top" data-cursor-label="Back to top">Back to top ${arrowUpIcon}</a>
  </div>
</footer>`;
}

/* ------------------------------------------------------------------ */
/*  Home — hero                                                        */
/* ------------------------------------------------------------------ */

function renderHero() {
  return `<section class="hero scene-dark" data-hero data-mouse-parallax aria-labelledby="hero-title">
  <div class="hero__ambient" aria-hidden="true"></div>
  <div class="hero__bg-word" aria-hidden="true" data-hero-depth data-mouse-depth="0.014">NOCTURNE</div>

  <div class="hero__media" data-hero-media>
    <span class="hero__glow" aria-hidden="true" data-hero-depth data-mouse-depth="-0.024"></span>
    <img class="hero__img" src="/images/hero-dancer.webp" width="1500" height="2002" alt="A dancer in a flowing white dress suspended mid-movement against a black stage" fetchpriority="high" decoding="async" data-hero-image data-hero-depth data-mouse-depth="-0.012">
  </div>

  <div class="hero__inner container">
    <div class="hero__copy">
      <p class="hero__eyebrow" data-hero-animate>
        <span class="dot" aria-hidden="true"></span>
        Independent film &amp; motion studio
        <span class="hero__eyebrow-sep" aria-hidden="true">/</span>
        Paris — New York
      </p>
      ${splitHeading(
        [
          "Stories that",
          "linger <em>after</em>",
          "the lights <em>go out.</em>",
        ],
        {
          tag: "h1",
          id: "hero-title",
          className: "hero__title",
          manual: true,
        }
      )}
    </div>

    <div class="hero__lower">
      <div class="hero__bottom">
        <p class="hero__lede" data-hero-animate>We are a film &amp; motion studio for brands that would rather be <em>felt</em> than forgotten.</p>
        <div class="hero__actions" data-hero-animate>
          <a class="btn btn--solid" href="/work/" data-magnetic="0.18" data-cursor-label="View work">
            <span>Explore our work</span>${arrowIcon}
          </a>
          <a class="btn btn--ghost" href="#method" data-cursor-label="Our method">
            <span>How we make films</span>
            <span class="btn__dot" aria-hidden="true"></span>
          </a>
        </div>
      </div>
      <div class="hero__meta" data-hero-animate>
        <span class="hero__scroll"><span class="hero__scroll-line" aria-hidden="true"></span>Scroll to begin</span>
        <span class="hero__meta-right">Est. 2016 <span aria-hidden="true">—</span> 48 films <span aria-hidden="true">/</span> 19 awards</span>
      </div>
    </div>
  </div>

  <a class="hero__credit" href="/work/the-quiet-hours/" data-hero-animate data-cursor-label="View film" aria-label="Now showing: The Quiet Hours for Maison Élan, 2025">
    <span class="hero__credit-kicker"><span class="dot" aria-hidden="true"></span>Now showing</span>
    <span class="hero__credit-title">The Quiet Hours</span>
    <span class="hero__credit-sub">Maison Élan — 2025</span>
  </a>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Home — manifesto + ticker                                          */
/* ------------------------------------------------------------------ */

function renderTicker() {
  const items = [
    "Brand Films",
    "Direction",
    "Motion & VFX",
    "Color",
    "Original Score",
    "Sound Design",
    "Campaigns",
    "Editorial",
  ];
  const group = items
    .map(
      (item) =>
        `<span class="ticker__item">${item}</span><span class="ticker__star" aria-hidden="true">${starIcon}</span>`
    )
    .join("");

  return `<div class="ticker" aria-hidden="true" data-ticker>
    <div class="ticker__track" data-ticker-track>
      <div class="ticker__group">${group}</div>
      <div class="ticker__group">${group}</div>
    </div>
  </div>`;
}

function renderManifesto() {
  return `<section class="manifesto scene-paper" aria-labelledby="manifesto-title">
  ${renderTicker()}
  <div class="container manifesto__inner">
    <div class="manifesto__top">
      <p class="eyebrow" data-reveal="fade-up"><span class="eyebrow__num">01</span> The studio</p>
      <p class="manifesto__note" data-reveal="fade-up">Independent since 2016.<br>Paris &amp; New York.</p>
    </div>

    <h2 class="manifesto__statement display" id="manifesto-title" data-motion-text="words">We are a film &amp; motion studio for brands that would rather be <em>felt</em> than forgotten.</h2>

    <div class="manifesto__bottom">
      <div class="manifesto__body" data-reveal-group>
        <p data-reveal-item>Nocturne exists for the stories that don't fit in a tagline. We partner with ambitious houses, founders and artists to make films with the pace, texture and restraint of cinema — then help them travel further than a screen.</p>
        <p data-reveal-item>Strategy, direction, production and post live under one roof, so the idea never gets lost between departments.</p>
        <a class="text-link" href="/studio/" data-reveal-item data-magnetic="0.1" data-cursor-label="Meet the studio"><span>Meet the studio</span>${arrowIcon}</a>
      </div>

      <dl class="manifesto__stats" data-reveal-group>
        <div class="stat" data-reveal-item>
          <dt>Films &amp; campaigns</dt>
          <dd><span data-count="48">48</span><sup>+</sup></dd>
        </div>
        <div class="stat" data-reveal-item>
          <dt>International awards</dt>
          <dd><span data-count="19">19</span></dd>
        </div>
        <div class="stat" data-reveal-item>
          <dt>Countries filmed in</dt>
          <dd><span data-count="11">11</span></dd>
        </div>
      </dl>
    </div>

    <div class="manifesto__clients" data-reveal="fade-up">
      <span class="clients__label">Trusted by</span>
      <ul class="clients__list">
        ${clients.map((client) => `<li>${client}</li>`).join("")}
      </ul>
    </div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Home — horizontal pinned work gallery                              */
/* ------------------------------------------------------------------ */

function renderWorkCard(project, index) {
  return `<article class="work-card" data-work-card>
    <a class="work-card__link" href="/work/${project.slug}/" data-cursor-label="View film" aria-label="View ${escapeHtml(project.title)} — ${escapeHtml(project.category)} for ${escapeHtml(project.client)}, ${project.year}">
      <figure class="work-card__media" data-parallax-section>
        <img src="${project.cardImage}" alt="${escapeHtml(project.cardAlt)}" loading="lazy" decoding="async" data-horizontal-parallax>
        <span class="work-card__veil" aria-hidden="true"></span>
        <span class="work-card__tag">${project.category}</span>
        <span class="work-card__index" aria-hidden="true">${pad(index + 1)}</span>
      </figure>
      <div class="work-card__meta">
        <div class="work-card__meta-copy">
          <h3 class="work-card__title">${project.title}</h3>
          <p class="work-card__client">${project.client} <span aria-hidden="true">—</span> ${project.year}</p>
        </div>
        <span class="work-card__arrow" aria-hidden="true">${arrowIcon}</span>
      </div>
    </a>
  </article>`;
}

function renderHorizontalWork() {
  const featured = projects.filter((project) => project.featured);
  return `<section class="horizontal-scene scene-dark" id="featured-work" data-horizontal-gallery aria-labelledby="work-title">
  <div class="horizontal-scene__pin">
    <div class="horizontal-scene__head container">
      <div class="horizontal-scene__headline">
        <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">02</span> Selected work</p>
        ${splitHeading(
          ['Five stories, brought into <em>the light.</em>'],
          { id: "work-title", className: "horizontal-scene__title" }
        )}
      </div>
      <div class="horizontal-scene__aside" data-reveal="fade-up">
        <p>From fragrance to electric grand tourers — a few frames we're proud to have made.</p>
        <a class="text-link text-link--light" href="/work/" data-cursor-label="All work"><span>All projects</span>${arrowIcon}</a>
      </div>
    </div>

    <div class="horizontal-scene__viewport" data-horizontal-viewport>
      <div class="horizontal-scene__track" data-horizontal-track>
        ${featured.map(renderWorkCard).join("")}
      </div>
    </div>

    <div class="horizontal-scene__foot container">
      <div class="gallery-counter" aria-hidden="true">
        <span data-gallery-current>01</span><span class="gallery-counter__sep">/</span><span>${pad(featured.length)}</span>
      </div>
      <div class="gallery-rail" aria-hidden="true"><span data-gallery-progress></span></div>
      <p class="gallery-hint" aria-hidden="true">
        <span class="gallery-hint__drag">Drag or swipe sideways</span>
        <span class="gallery-hint__scroll">Scroll to explore</span>
      </p>
    </div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Home — interlude quote                                             */
/* ------------------------------------------------------------------ */

function renderInterlude() {
  const lines = [
    "“They didn't make us a campaign.",
    "They made us a <em>feeling</em>",
    "people wanted to live inside.”",
  ];
  const plain = lines.map(stripTags).join(" ");
  return `<section class="interlude" data-interlude data-parallax-section aria-labelledby="interlude-quote">
  <figure class="interlude__media" data-interlude-media>
    <img src="/images/interlude-mountains.webp" width="2000" height="1192" alt="Mist spilling over green mountain cliffs as the sun breaks through at dusk" loading="lazy" decoding="async" data-interlude-image data-parallax-image>
  </figure>
  <div class="interlude__scrim" aria-hidden="true"></div>
  <p class="interlude__caption" aria-hidden="true"><span class="dot"></span>On location — Highlands, 2025</p>
  <div class="interlude__content container">
    <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">✦</span> From the field — Client voices</p>
    <blockquote class="interlude__quote split-lines" id="interlude-quote" data-motion-text="lines" aria-label="${escapeHtml(plain)}">
      ${lines
        .map(
          (line) =>
            `<span class="motion-line-mask" aria-hidden="true"><span class="motion-line">${line}</span></span>`
        )
        .join("")}
    </blockquote>
    <footer class="interlude__cite" data-reveal="fade-up">
      <span class="interlude__monogram" aria-hidden="true">CL</span>
      <div>
        <strong>Camille Laurent</strong>
        <span>Global Creative Director, Maison Élan</span>
      </div>
    </footer>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Home — pinned process story                                        */
/* ------------------------------------------------------------------ */

function renderProcess() {
  return `<section class="process scene-paper" id="method" data-process-scene aria-labelledby="process-title">
  <div class="process__pin" data-process-pin>
    <div class="process__head">
      <div class="process__head-left">
        <p class="eyebrow" data-reveal="fade-up"><span class="eyebrow__num">03</span> The Nocturne method</p>
        ${splitHeading(["How a feeling", "becomes a <em>frame.</em>"], {
          id: "process-title",
          className: "process__title",
        })}
      </div>
      <p class="process__intro" data-reveal="fade-up">One process, three movements. The same care goes into a thirty-second film as a thirty-minute one.</p>
    </div>

    <div class="process__grid">
      <div class="process__copycol">
        <div class="process__copies" data-process-copies>
          ${processSteps
            .map(
              (step) => `<article class="process__copy" data-process-copy>
            <span class="process__step"><span>${step.index}</span> — ${step.label}</span>
            <h3 class="process__copy-title">${step.title}</h3>
            <p class="process__copy-body">${step.body}</p>
            <p class="process__tags">${step.tags}</p>
          </article>`
            )
            .join("")}
        </div>
        <div class="process__nav" aria-hidden="true">
          <span class="process__index" data-process-index>01</span>
          <span class="process__total">/ 0${processSteps.length}</span>
          <span class="process__rail"><span class="process__rail-fill" data-process-progress></span></span>
        </div>
      </div>

      <div class="process__visuals" data-process-visuals>
        ${processSteps
          .map(
            (step) => `<figure class="process__panel" data-process-panel>
          <img src="${step.image}" alt="${escapeHtml(step.alt)}" loading="lazy" decoding="async">
          <figcaption class="process__caption"><span class="dot" aria-hidden="true"></span><span class="process__caption-text">${step.caption}</span></figcaption>
        </figure>`
          )
          .join("")}
      </div>
    </div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Home — services                                                    */
/* ------------------------------------------------------------------ */

function renderServices() {
  return `<section class="services scene-dark" aria-labelledby="services-title">
  <div class="container">
    <div class="services__head">
      <div class="services__head-left">
        <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">04</span> What we make</p>
        ${splitHeading(["One studio,", "every <em>frame</em> of it."], {
          id: "services-title",
          className: "services__title",
        })}
      </div>
      <p class="services__intro" data-reveal="fade-up">From the first spark to the final mix, our disciplines sit in one room — so nothing gets lost in translation.</p>
    </div>

    <div class="services__list" data-services>
      ${services
        .map(
          (service, index) => `<a class="service-row" href="/contact/" data-service-row data-service-index="${index}" data-cursor-label="Start a brief" data-reveal="fade-up">
        <span class="service-row__num">${service.num}</span>
        <div class="service-row__body">
          <h3 class="service-row__title">${service.title}</h3>
          <p class="service-row__desc">${service.description}</p>
        </div>
        <span class="service-row__tags">${service.tags}</span>
        <span class="service-row__arrow" aria-hidden="true">${arrowIcon}</span>
      </a>`
        )
        .join("")}
      <div class="services__preview" data-service-preview aria-hidden="true">
        ${services
          .map(
            (service, index) => `<img class="services__preview-img${
              index === 0 ? " is-active" : ""
            }" data-service-image="${index}" src="${service.preview}" alt="" loading="lazy" decoding="async">`
          )
          .join("")}
      </div>
    </div>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ */
/*  Overlays: preloader, page transition, cursor                       */
/* ------------------------------------------------------------------ */

export function renderPreloader() {
  return `<div class="preloader" data-preloader aria-hidden="true">
  <div class="preloader__top">
    <span>Paris — New York</span>
    <span>Film &amp; Motion Studio</span>
  </div>
  <div class="preloader__center">
    <span class="preloader__star" aria-hidden="true">${starIcon}</span>
    <span class="preloader__word">NOCTURNE</span>
  </div>
  <div class="preloader__bottom">
    <span class="preloader__note">Loading scene 001 — <em>Stories that linger</em></span>
    <span class="preloader__count"><span data-preloader-count>000</span><sup>%</sup></span>
  </div>
  <div class="preloader__bar" aria-hidden="true"><span data-preloader-bar></span></div>
</div>`;
}

export function renderPageTransition() {
  return `<div class="page-transition" data-page-transition aria-hidden="true">
  <div class="page-transition__panels" aria-hidden="true">
    <span class="page-transition__panel"></span>
    <span class="page-transition__panel"></span>
    <span class="page-transition__panel"></span>
    <span class="page-transition__panel"></span>
  </div>
  <div class="page-transition__content">
    <span class="page-transition__kicker">Nocturne — Now viewing</span>
    <span class="page-transition__label" data-transition-label>Selected Work</span>
  </div>
</div>`;
}

export function renderCursor() {
  return `<div class="cursor" data-cursor aria-hidden="true"><span class="cursor__label" data-cursor-text></span></div>`;
}

export function renderLiveRegion() {
  return `<div class="sr-only" id="route-announcer" role="status" aria-live="polite" aria-atomic="true"></div>`;
}

/* ------------------------------------------------------------------ */
/*  Home page                                                          */
/* ------------------------------------------------------------------ */

export function renderHomePage() {
  return `${renderHeader("")}
${renderMobileMenu("")}
<main id="main-content" class="page page--home">
  ${renderHero()}
  ${renderManifesto()}
  ${renderHorizontalWork()}
  ${renderInterlude()}
  ${renderProcess()}
  ${renderServices()}
</main>
${renderFooter()}`;
}
