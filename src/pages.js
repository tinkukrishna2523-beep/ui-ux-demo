import {
  site,
  projects,
  services,
  team,
  awards,
  clients,
  getProject,
  getNextProject,
} from "./data.js";
import {
  starIcon,
  arrowIcon,
  arrowLeftIcon,
  escapeHtml,
  pad,
  splitHeading,
  renderHeader,
  renderMobileMenu,
  renderFooter,
  renderPreloader,
  renderPageTransition,
  renderCursor,
  renderLiveRegion,
  renderHomePage,
} from "./templates.js";

const projectTitleLines = {
  "the-quiet-hours": ["The Quiet", "<em>Hours.</em>"],
  "salt-and-silence": ["Salt &amp;", "<em>Silence.</em>"],
  afterglow: ["<em>Afterglow.</em>"],
  "chrome-meridian": ["Chrome", "<em>Meridian.</em>"],
  "north-of-nowhere": ["North of", "<em>Nowhere.</em>"],
  "weight-of-light": ["Weight of", "<em>Light.</em>"],
};

/* ------------------------------------------------------------------ */
/*  Work index                                                         */
/* ------------------------------------------------------------------ */

function renderProjectCard(project, index) {
  return `<article class="work-grid__item work-grid__item--${index + 1}">
    <a class="project-card" href="/work/${project.slug}/" data-cursor-label="View film" aria-label="View ${escapeHtml(project.title)} — ${escapeHtml(project.category)} for ${escapeHtml(project.client)}, ${project.year}">
      <figure class="project-card__media" data-image-reveal data-parallax-section>
        <img src="${project.cardImage}" alt="${escapeHtml(project.cardAlt)}" loading="lazy" decoding="async" data-parallax-image>
      </figure>
      <div class="project-card__meta">
        <div class="project-card__heading">
          <span class="project-card__num" aria-hidden="true">${pad(index + 1)}</span>
          <h2 class="project-card__title">${project.title}</h2>
        </div>
        <div class="project-card__side">
          <p class="project-card__tags"><span>${project.client}</span><span>${project.category}</span><span>${project.year}</span></p>
          <span class="project-card__arrow" aria-hidden="true">${arrowIcon}</span>
        </div>
      </div>
    </a>
  </article>`;
}

function renderWorkPage() {
  const body = `${renderHeader("work")}
${renderMobileMenu("work")}
<main id="main-content" class="page page--work">
  <section class="page-hero work-hero scene-dark" data-page-hero aria-labelledby="work-page-title">
    <div class="work-hero__ambient" aria-hidden="true"></div>
    <div class="container page-hero__inner">
      <p class="eyebrow eyebrow--light" data-hero-animate><span class="eyebrow__num">Portfolio</span> 2019 — 2026</p>
      <div class="work-hero__grid">
        <div class="work-hero__title-wrap">
          ${splitHeading(["Selected", "<em>work.</em>"], {
            tag: "h1",
            id: "work-page-title",
            className: "page-hero__title work-hero__title",
            manual: true,
          })}
        </div>
        <div class="work-hero__aside" data-hero-animate>
          <p class="work-hero__lede">Six films across fashion, music, motion and place. Each one started as a question worth answering.</p>
          <p class="work-hero__note">Brand films, campaigns, music films and documentaries — directed, produced and finished in-house.</p>
          <ul class="work-hero__tags" aria-label="Disciplines represented">
            <li>Film</li><li>Campaign</li><li>Music</li><li>Automotive</li><li>Travel</li><li>Architecture</li>
          </ul>
        </div>
      </div>
      <div class="work-hero__foot" data-hero-animate>
        <span class="work-hero__scroll"><span class="hero__scroll-line" aria-hidden="true"></span>Browse the index</span>
        <span>${pad(projects.length)} films <span aria-hidden="true">—</span> 2023 / 2025</span>
      </div>
    </div>
  </section>

  <section class="work-index scene-dark" aria-label="Project index">
    <div class="container">
      <div class="work-index__top" data-reveal="fade-up">
        <span class="eyebrow eyebrow--light"><span class="eyebrow__num">Index</span> Selected films</span>
        <span class="work-index__count">${pad(projects.length)} projects</span>
      </div>
      <div class="work-grid">
        ${projects.map(renderProjectCard).join("")}
      </div>
      <div class="work-index__foot" data-reveal="fade-up">
        <p>Something you're looking for isn't here? Ask us — the best work is often still under wraps.</p>
        <a class="text-link text-link--light" href="/contact/" data-magnetic="0.1" data-cursor-label="Say hello"><span>Start a conversation</span>${arrowIcon}</a>
      </div>
    </div>
  </section>
</main>
${renderFooter({
  ctaKicker: "Seen something you like?",
  ctaLines: ["Let's make the next", "one <em>together.</em>"],
  ctaNote: "Tell us about your story, your timeline and the feeling you're after. We usually reply within two working days.",
})}`;

  return renderDocument({
    title: "Selected Work",
    description:
      "Selected films and campaigns by Nocturne — brand films, music films, automotive and travel stories made for Maison Élan, Aurelia, KIN, Aether Motors, Fjord & Co and Atelier 9.",
    pageKey: "work",
    transitionLabel: "Selected Work",
    preloadImage: "/images/work-quiet-hours.webp",
    body,
  });
}

/* ------------------------------------------------------------------ */
/*  Project detail                                                     */
/* ------------------------------------------------------------------ */

function renderCaseMeta(project) {
  return `<dl class="case-meta">
    <div><dt>Client</dt><dd>${project.client}</dd></div>
    <div><dt>Year</dt><dd>${project.year}</dd></div>
    <div><dt>Location</dt><dd>${project.location}</dd></div>
    <div><dt>Scope</dt><dd>${project.services.slice(0, 3).join(", ")}</dd></div>
  </dl>`;
}

function renderProjectPage(project) {
  const index = projects.findIndex((item) => item.slug === project.slug);
  const next = getNextProject(project.slug);
  const nextIndex = projects.findIndex((item) => item.slug === next.slug);
  const isPortraitHero = project.heroLayout === "portrait";
  const titleLines = projectTitleLines[project.slug] || [project.title];

  const metaEyebrow = `<p class="eyebrow eyebrow--light" data-hero-animate><span class="eyebrow__num">${project.category}</span> ${project.year} <span aria-hidden="true">—</span> ${project.location}</p>`;

  const hero = isPortraitHero
    ? `<header class="case-hero case-hero--portrait scene-dark" data-page-hero aria-labelledby="case-title">
        <div class="container case-hero__bar">
          <a class="back-link" href="/work/" data-hero-animate data-cursor-label="All work">${arrowLeftIcon}<span>All work</span></a>
          <span class="case-hero__count" data-hero-animate><span>${pad(index + 1)}</span> / ${pad(projects.length)}</span>
        </div>
        <div class="container case-hero__portrait-grid">
          <div class="case-hero__copy">
            ${metaEyebrow}
            ${splitHeading(titleLines, {
              tag: "h1",
              id: "case-title",
              className: "case-hero__title case-hero__title--portrait",
              manual: true,
            })}
            <p class="case-hero__lede" data-hero-animate>${project.lede}</p>
            <div class="case-hero__meta" data-hero-animate>${renderCaseMeta(project)}</div>
          </div>
          <figure class="case-hero__portrait-media" data-hero-media data-image-reveal-manual>
            <img src="${project.heroImage}" alt="${escapeHtml(project.heroAlt)}" loading="eager" fetchpriority="high" decoding="async" data-hero-image data-case-image>
          </figure>
        </div>
      </header>`
    : `<header class="case-hero case-hero--wide scene-dark" data-page-hero aria-labelledby="case-title">
        <div class="container case-hero__bar">
          <a class="back-link" href="/work/" data-hero-animate data-cursor-label="All work">${arrowLeftIcon}<span>All work</span></a>
          <span class="case-hero__count" data-hero-animate><span>${pad(index + 1)}</span> / ${pad(projects.length)}</span>
        </div>
        <div class="container case-hero__wide-head">
          ${metaEyebrow}
          ${splitHeading(titleLines, {
            tag: "h1",
            id: "case-title",
            className: "case-hero__title case-hero__title--wide",
            manual: true,
          })}
          <div class="case-hero__wide-row">
            <p class="case-hero__lede" data-hero-animate>${project.lede}</p>
            <div class="case-hero__meta" data-hero-animate>${renderCaseMeta(project)}</div>
          </div>
        </div>
        <div class="container container--wide">
          <figure class="case-hero__wide-media" data-hero-media data-image-reveal-manual>
            <img src="${project.heroImage}" alt="${escapeHtml(project.heroAlt)}" loading="eager" fetchpriority="high" decoding="async" data-hero-image data-case-image>
          </figure>
        </div>
      </header>`;

  const body = `${renderHeader("work")}
${renderMobileMenu("work")}
<main id="main-content" class="page page--project" data-project="${project.slug}">
  <article class="case-study">
    ${hero}

    <section class="case-overview scene-paper" aria-labelledby="overview-title">
      <div class="container case-overview__grid">
        <div class="case-overview__lead">
          <p class="eyebrow" data-reveal="fade-up"><span class="eyebrow__num">01</span> The story</p>
          <h2 class="case-overview__title display" id="overview-title" data-motion-text="words">${project.approachTitle}</h2>
        </div>
        <div class="case-overview__body" data-reveal-group>
          ${project.approach.map((paragraph) => `<p data-reveal-item>${paragraph}</p>`).join("")}
          <ul class="case-overview__services" data-reveal-item aria-label="Services">
            ${project.services.map((service) => `<li>${service}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>

    <section class="case-gallery scene-paper" aria-label="Stills from ${escapeHtml(project.title)}">
      <div class="container">
        <div class="case-gallery__top" data-reveal="fade-up">
          <span class="eyebrow"><span class="eyebrow__num">Frames</span> From the film</span>
          <span class="case-gallery__credit">${project.client} <span aria-hidden="true">—</span> ${project.year}</span>
        </div>
        <div class="case-gallery__grid">
          ${project.gallery
            .map(
              (image, i) => `<figure class="case-gallery__item case-gallery__item--${i + 1}">
              <div class="case-gallery__frame" data-image-reveal data-parallax-section>
                <img src="${image.src}" alt="${escapeHtml(image.alt)}" loading="lazy" decoding="async" data-parallax-image>
              </div>
              <figcaption><span>${pad(i + 1)}</span>${image.caption}</figcaption>
            </figure>`
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="case-results scene-dark" aria-labelledby="results-title">
      <div class="container">
        <div class="case-results__head">
          <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">02</span> The impact</p>
          ${splitHeading(["What it <em>moved.</em>"], {
            id: "results-title",
            className: "case-results__title",
          })}
        </div>
        <dl class="case-results__stats" data-reveal-group>
          ${project.stats
            .map(
              (stat) => `<div class="result-stat" data-reveal-item>
              <dd>${stat.value}</dd>
              <dt>${stat.label}</dt>
            </div>`
            )
            .join("")}
        </dl>
        <blockquote class="case-results__quote" data-reveal="fade-up">
          <p>“${project.quote.text}”</p>
          <footer>
            <span class="interlude__monogram" aria-hidden="true">${project.quote.author
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")}</span>
            <div><strong>${project.quote.author}</strong><span>${project.quote.role}</span></div>
          </footer>
        </blockquote>
      </div>
    </section>

    <section class="next-project scene-dark" aria-labelledby="next-title">
      <div class="container">
        <div class="next-project__head">
          <p class="eyebrow eyebrow--light"><span class="eyebrow__num">Next film</span></p>
          <span class="next-project__count">${pad(nextIndex + 1)} / ${pad(projects.length)}</span>
        </div>
        <a class="next-card" href="/work/${next.slug}/" data-cursor-label="View film" aria-labelledby="next-title">
          <figure class="next-card__media" data-image-reveal data-parallax-section>
            <img src="${next.cardImage}" alt="${escapeHtml(next.cardAlt)}" loading="lazy" decoding="async" data-parallax-image>
          </figure>
          <div class="next-card__content">
            <div class="next-card__copy">
              <span class="next-card__kicker">${next.category} — ${next.year}</span>
              <h2 class="next-card__title display" id="next-title">${next.title}</h2>
              <p class="next-card__client">${next.client}</p>
            </div>
            <div class="next-card__action">
              <span>View film</span>
              <span class="next-card__arrow" aria-hidden="true">${arrowIcon}</span>
            </div>
          </div>
        </a>
      </div>
    </section>
  </article>
</main>
${renderFooter({ withCta: false })}`;

  return renderDocument({
    title: `${project.title} — ${project.client}`,
    description: project.summary,
    pageKey: "project",
    transitionLabel: project.title,
    preloadImage: project.heroImage,
    body,
  });
}

/* ------------------------------------------------------------------ */
/*  Studio                                                             */
/* ------------------------------------------------------------------ */

function renderStudioPage() {
  const body = `${renderHeader("studio")}
${renderMobileMenu("studio")}
<main id="main-content" class="page page--studio">
  <section class="page-hero studio-hero scene-dark" data-page-hero aria-labelledby="studio-title">
    <div class="studio-hero__ambient" aria-hidden="true"></div>
    <div class="container page-hero__inner">
      <p class="eyebrow eyebrow--light" data-hero-animate><span class="eyebrow__num">The studio</span> Paris — New York</p>
      <div class="studio-hero__grid">
        <div class="studio-hero__title-wrap">
          ${splitHeading(["We are makers", "of <em>mood</em> &amp; meaning."], {
            tag: "h1",
            id: "studio-title",
            className: "page-hero__title studio-hero__title",
            manual: true,
          })}
        </div>
        <div class="studio-hero__aside" data-hero-animate>
          <p>Nocturne is a small, independent film studio for brands that want to be remembered, not just seen.</p>
          <p>We believe attention is earned through feeling. So we slow down, listen closely, and make every frame carry weight — from the first treatment to the final grade.</p>
          <a class="text-link text-link--light" href="#studio-story" data-cursor-label="Our story"><span>Read our story</span>${arrowIcon}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="studio-media scene-dark" aria-label="On location">
    <div class="container container--wide">
      <figure class="studio-media__frame" data-image-reveal data-parallax-section>
        <img src="/images/work-north-still-2.webp" width="1400" height="933" alt="A photographer standing on a rocky summit above a sea of clouds at dawn" loading="eager" decoding="async" data-parallax-image>
        <figcaption><span class="dot" aria-hidden="true"></span>On location — Senja, Norway · 69° N</figcaption>
      </figure>
    </div>
  </section>

  <section class="studio-story scene-paper" id="studio-story" aria-labelledby="story-title">
    <div class="container">
      <div class="studio-story__top">
        <p class="eyebrow" data-reveal="fade-up"><span class="eyebrow__num">01</span> Our story</p>
        <p class="studio-story__note" data-reveal="fade-up">Est. 2016 — Paris / New York</p>
      </div>
      <h2 class="studio-story__statement display" id="story-title" data-motion-text="words">We started Nocturne to make films that feel like cinema and <em>land</em> like truth.</h2>
      <div class="studio-story__grid">
        <div class="studio-story__body" data-reveal-group>
          <p data-reveal-item>Nocturne began in a one-room edit suite in the 11th arrondissement, with a borrowed camera and a stubborn idea: that a brand film could be as patient, precise and moving as the films we grew up loving.</p>
          <p data-reveal-item>Nearly a decade later, we're a team of directors, writers, producers, designers and composers working between Paris and New York. We stay deliberately small, and bring in the right collaborators for each story.</p>
          <p data-reveal-item>Our work has been shown at Cannes Lions, D&amp;AD and Clio, but the reward we care about most is simpler: a room going quiet when the film ends.</p>
        </div>
        <dl class="studio-story__stats" data-reveal-group>
          <div class="stat" data-reveal-item><dt>Films &amp; campaigns</dt><dd><span data-count="48">48</span><sup>+</sup></dd></div>
          <div class="stat" data-reveal-item><dt>International awards</dt><dd><span data-count="19">19</span></dd></div>
          <div class="stat" data-reveal-item><dt>Countries filmed in</dt><dd><span data-count="11">11</span></dd></div>
          <div class="stat" data-reveal-item><dt>Trusted collaborators</dt><dd><span data-count="40">40</span><sup>+</sup></dd></div>
        </dl>
      </div>
      <div class="manifesto__clients studio-story__clients" data-reveal="fade-up">
        <span class="clients__label">In good company</span>
        <ul class="clients__list">
          ${clients.map((client) => `<li>${client}</li>`).join("")}
        </ul>
      </div>
    </div>
  </section>

  <section class="studio-team scene-dark" aria-labelledby="team-title">
    <div class="container">
      <div class="studio-team__head">
        <div>
          <p class="eyebrow eyebrow--light" data-reveal="fade-up"><span class="eyebrow__num">02</span> The people</p>
          ${splitHeading(["Small core.", "<em>Wide circle.</em>"], {
            id: "team-title",
            className: "section-title",
          })}
        </div>
        <p class="studio-team__intro" data-reveal="fade-up">A core team of three, surrounded by a trusted circle of cinematographers, stylists, sound designers and editors we've grown with for years.</p>
      </div>
      <div class="team-grid" data-reveal-group>
        ${team
          .map(
            (member, index) => `<article class="team-card" data-reveal-item>
          <figure class="team-card__media" data-parallax-section>
            <img src="${member.image}" alt="${escapeHtml(member.alt)}" loading="lazy" decoding="async" data-parallax-image>
          </figure>
          <div class="team-card__meta">
            <span class="team-card__num" aria-hidden="true">${pad(index + 1)}</span>
            <h3 class="team-card__name">${member.name}</h3>
            <p class="team-card__role">${member.role}</p>
            <p class="team-card__bio">${member.bio}</p>
          </div>
        </article>`
          )
          .join("")}
      </div>
      <p class="team-note" data-reveal="fade-up"><span class="dot" aria-hidden="true"></span>Plus 40+ collaborators across Europe and the United States.</p>
    </div>
  </section>

  <section class="awards scene-paper" aria-labelledby="awards-title">
    <div class="container awards__grid">
      <div class="awards__head">
        <p class="eyebrow" data-reveal="fade-up"><span class="eyebrow__num">03</span> Recognition</p>
        ${splitHeading(["A little proof,", "<em>quietly worn.</em>"], {
          id: "awards-title",
          className: "section-title",
        })}
        <p class="awards__note" data-reveal="fade-up">We don't make work for the shelf. But when it lands there, we're grateful.</p>
      </div>
      <ol class="awards__list" data-reveal-group>
        ${awards
          .map(
            (award) => `<li class="award-row" data-reveal-item>
          <span class="award-row__year">${award.year}</span>
          <span class="award-row__name">${award.name}</span>
          <span class="award-row__detail">${award.detail}</span>
        </li>`
          )
          .join("")}
      </ol>
    </div>
  </section>
</main>
${renderFooter({
  ctaKicker: "Like how we think?",
  ctaLines: ["Let's make something", "<em>worth keeping.</em>"],
  ctaNote: "Tell us about the film you can't stop imagining. We usually reply within two working days.",
})}`;

  return renderDocument({
    title: "The Studio",
    description:
      "Meet Nocturne — an independent film and motion studio in Paris and New York, making cinematic brand films, campaigns and music films since 2016.",
    pageKey: "studio",
    transitionLabel: "The Studio",
    preloadImage: "/images/work-north-still-2.webp",
    body,
  });
}

/* ------------------------------------------------------------------ */
/*  Contact                                                            */
/* ------------------------------------------------------------------ */

function renderContactPage() {
  const projectTypes = [
    "Brand film",
    "Campaign",
    "Music film",
    "Motion & VFX",
    "Documentary",
    "Something else",
  ];
  const budgets = ["Under €50k", "€50k – €100k", "€100k – €250k", "€250k+"];

  const body = `${renderHeader("contact")}
${renderMobileMenu("contact")}
<main id="main-content" class="page page--contact">
  <section class="contact scene-dark" data-page-hero aria-labelledby="contact-title">
    <div class="contact__ambient" aria-hidden="true"></div>
    <div class="container contact__inner">
      <div class="contact__intro">
        <p class="eyebrow eyebrow--light" data-hero-animate><span class="eyebrow__num">New business</span> Paris — New York</p>
        ${splitHeading(["Let's make", "something", "<em>unforgettable.</em>"], {
          tag: "h1",
          id: "contact-title",
          className: "contact__title",
          manual: true,
        })}
        <p class="contact__lede" data-hero-animate>Tell us what you're dreaming up — the story, the timing, the feeling you want people left with. We usually reply within two working days.</p>

        <div class="contact__direct" data-hero-animate>
          <div>
            <span class="contact__label">New business</span>
            <a href="mailto:${site.email}" data-cursor-label="Email us">${site.email}</a>
          </div>
          <div>
            <span class="contact__label">Press &amp; speaking</span>
            <a href="mailto:${site.pressEmail}">${site.pressEmail}</a>
          </div>
        </div>

        <ol class="contact-steps" data-hero-animate aria-label="What happens next">
          <li><span>01</span><p><strong>We write back.</strong> Within two working days, with first thoughts and a way forward.</p></li>
          <li><span>02</span><p><strong>We meet properly.</strong> A 45-minute call to find the heart of the story — and check we're the right fit.</p></li>
          <li><span>03</span><p><strong>We shape the idea.</strong> A clear creative treatment, timeline and budget. No mystery, no bloat.</p></li>
        </ol>
      </div>

      <div class="contact__form-wrap" data-hero-animate>
        <form class="contact-form" data-contact-form novalidate aria-label="Project enquiry form">
          <div class="contact-form__head">
            <span class="contact-form__kicker"><span class="dot" aria-hidden="true"></span>Project enquiry</span>
            <span class="contact-form__note">Fields marked <span aria-hidden="true">*</span><span class="sr-only">with an asterisk</span> are required</span>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="cf-name">Your name <span class="req" aria-hidden="true">*</span></label>
              <input id="cf-name" name="name" type="text" autocomplete="name" required placeholder="Jane Doe" aria-describedby="cf-name-error">
              <p class="field__error" id="cf-name-error" data-error-for="name" aria-live="polite"></p>
            </div>
            <div class="field">
              <label for="cf-email">Email <span class="req" aria-hidden="true">*</span></label>
              <input id="cf-email" name="email" type="email" autocomplete="email" inputmode="email" required placeholder="jane@studio.com" aria-describedby="cf-email-error">
              <p class="field__error" id="cf-email-error" data-error-for="email" aria-live="polite"></p>
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="cf-company">Company <span class="optional">(optional)</span></label>
              <input id="cf-company" name="company" type="text" autocomplete="organization" placeholder="Studio or brand name">
            </div>
            <div class="field">
              <label for="cf-type">What are we making? <span class="req" aria-hidden="true">*</span></label>
              <div class="select-wrap">
                <select id="cf-type" name="projectType" required aria-describedby="cf-type-error">
                  <option value="">Select a project type</option>
                  ${projectTypes.map((type) => `<option value="${type}">${type}</option>`).join("")}
                </select>
                <span class="select-wrap__icon" aria-hidden="true"></span>
              </div>
              <p class="field__error" id="cf-type-error" data-error-for="projectType" aria-live="polite"></p>
            </div>
          </div>

          <fieldset class="field field--budget">
            <legend>Indicative budget <span class="optional">(optional)</span></legend>
            <div class="budget-options">
              ${budgets
                .map(
                  (budget, index) => `<label class="budget-pill">
                <input type="radio" name="budget" value="${budget}"${index === 1 ? " checked" : ""}>
                <span>${budget}</span>
              </label>`
                )
                .join("")}
            </div>
          </fieldset>

          <div class="field">
            <label for="cf-message">Tell us about the story <span class="req" aria-hidden="true">*</span></label>
            <textarea id="cf-message" name="message" rows="5" required placeholder="What are we making, who is it for, and when does it need to exist?" aria-describedby="cf-message-error"></textarea>
            <p class="field__error" id="cf-message-error" data-error-for="message" aria-live="polite"></p>
          </div>

          <div class="contact-form__submit">
            <button class="btn btn--solid btn--submit" type="submit" data-magnetic="0.16" data-cursor-label="Send note">
              <span data-submit-label>Send enquiry</span>${arrowIcon}
            </button>
            <p class="contact-form__privacy">By sending this note you agree to be contacted about your enquiry. No newsletters, ever.</p>
          </div>
        </form>

        <div class="form-success" data-form-success hidden>
          <span class="form-success__star" aria-hidden="true">${starIcon}</span>
          <p class="eyebrow"><span class="eyebrow__num">✦</span> Message received</p>
          <h2 class="form-success__title display" tabindex="-1" data-success-title>Thank you, <em>friend.</em></h2>
          <p class="form-success__body">We've got your note and will be in touch within two working days. In the meantime, our latest films are waiting in the dark.</p>
          <div class="form-success__actions">
            <a class="btn btn--dark" href="/work/" data-cursor-label="View work"><span>Watch our work</span>${arrowIcon}</a>
            <button class="btn btn--ghost-dark" type="button" data-form-reset>Send another note</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>
${renderFooter({ withCta: false })}`;

  return renderDocument({
    title: "Start a Project",
    description:
      "Have a story worth telling? Tell Nocturne about your brand film, campaign or music film. New business enquiries are answered within two working days.",
    pageKey: "contact",
    transitionLabel: "Start a Project",
    body,
  });
}

/* ------------------------------------------------------------------ */
/*  Not found                                                          */
/* ------------------------------------------------------------------ */

function renderNotFoundPage() {
  const body = `${renderHeader("")}
${renderMobileMenu("")}
<main id="main-content" class="page page--notfound">
  <section class="page-hero notfound scene-dark" data-page-hero aria-labelledby="notfound-title">
    <div class="container page-hero__inner notfound__inner">
      <p class="eyebrow eyebrow--light" data-hero-animate><span class="eyebrow__num">404</span> Scene missing</p>
      ${splitHeading(["This frame", "went <em>dark.</em>"], {
        tag: "h1",
        id: "notfound-title",
        className: "page-hero__title notfound__title",
        manual: true,
      })}
      <p class="notfound__lede" data-hero-animate>The page you're looking for has been moved, cut, or never made it past the storyboard.</p>
      <div class="notfound__actions" data-hero-animate>
        <a class="btn btn--solid" href="/" data-magnetic="0.16" data-cursor-label="Back home"><span>Back to home</span>${arrowIcon}</a>
        <a class="btn btn--ghost" href="/work/" data-cursor-label="View work"><span>View our work</span></a>
      </div>
    </div>
  </section>
</main>
${renderFooter({ withCta: false })}`;

  return renderDocument({
    title: "Page Not Found",
    description: "The page you were looking for could not be found. Return to Nocturne's home page or explore selected work.",
    pageKey: "notfound",
    transitionLabel: "Scene Missing",
    body,
  });
}

/* ------------------------------------------------------------------ */
/*  Document shell                                                     */
/* ------------------------------------------------------------------ */

export function renderDocument({
  title,
  description,
  pageKey,
  transitionLabel,
  preloadImage = "",
  body,
}) {
  const fullTitle = title.includes("Nocturne") ? title : `${title} — Nocturne`;
  const preload = preloadImage
    ? `<link rel="preload" as="image" href="${preloadImage}" type="image/webp" fetchpriority="high">`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#080808">
  <meta name="color-scheme" content="dark light">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Nocturne">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  ${preload}
  <script>
    (function () {
      var d = document.documentElement;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      d.classList.add("js");
      if (!reduce) {
        d.classList.add("has-motion");
        try {
          if (!sessionStorage.getItem("nocturne-intro-seen")) d.classList.add("intro");
        } catch (error) {}
      }
      window.setTimeout(function () {
        d.classList.remove("intro");
        if (!d.hasAttribute("data-motion-ready")) d.classList.remove("has-motion");
      }, 6000);
    })();
  </script>
  <script type="module" src="/src/main.js"></script>
</head>
<body id="top" data-page="${pageKey}" data-page-label="${escapeHtml(transitionLabel)}">
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div id="app" data-app>
    ${body}
  </div>
  ${renderPreloader()}
  ${renderPageTransition()}
  ${renderCursor()}
  ${renderLiveRegion()}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/*  Export page list for the static generator                          */
/* ------------------------------------------------------------------ */

export function getAllPages() {
  const pages = [
    {
      file: "index.html",
      url: "/",
      html: renderHomePageDocument(),
    },
    {
      file: "work/index.html",
      url: "/work/",
      html: renderWorkPage(),
    },
    ...projects.map((project) => ({
      file: `work/${project.slug}/index.html`,
      url: `/work/${project.slug}/`,
      html: renderProjectPage(project),
    })),
    {
      file: "studio/index.html",
      url: "/studio/",
      html: renderStudioPage(),
    },
    {
      file: "contact/index.html",
      url: "/contact/",
      html: renderContactPage(),
    },
    {
      file: "404.html",
      url: "/404.html",
      html: renderNotFoundPage(),
    },
  ];
  return pages;
}

function renderHomePageDocument() {
  return renderDocument({
    title: "Nocturne — Film & Motion Studio",
    description: site.description,
    pageKey: "home",
    transitionLabel: "Home",
    preloadImage: "/images/hero-dancer.webp",
    body: renderHomePage(),
  });
}

export function getPageMeta() {
  return {
    "/": { label: "Home", title: "Nocturne — Film & Motion Studio" },
    "/work/": { label: "Selected Work", title: "Selected Work — Nocturne" },
    "/studio/": { label: "The Studio", title: "The Studio — Nocturne" },
    "/contact/": { label: "Start a Project", title: "Start a Project — Nocturne" },
    ...Object.fromEntries(
      projects.map((project) => [
        `/work/${project.slug}/`,
        { label: project.title, title: `${project.title} — ${project.client} — Nocturne` },
      ])
    ),
  };
}
