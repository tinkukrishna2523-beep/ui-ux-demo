import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/dm-mono/latin-400.css";
import "lenis/dist/lenis.css";
import "./style.css";

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: "power3.out", duration: 0.85 });

/* ==========================================================================
   Environment & state
   ========================================================================== */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const motionAllowed = !reduceMotion;

history.scrollRestoration = "manual";

/* --------------------------------------------------------------------------
   Lenis + GSAP ticker (once)
   -------------------------------------------------------------------------- */

let lenis = null;

if (!reduceMotion) {
  lenis = new Lenis({
    lerp: 0.08,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    anchors: true,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

window.addEventListener("load", () => {
  ScrollTrigger.refresh();
});

/* --------------------------------------------------------------------------
   Shared state
   -------------------------------------------------------------------------- */

let activeCtx = null;
let activeMM = [];
let routeAbort = null;
let isTransitioning = false;
let pageToken = 0;

let activePathKey = normalizePath(window.location.pathname) + window.location.search;
const scrollPositions = new Map();

let lastScrollY = window.scrollY || 0;
let menuOpen = false;
let menuSeq = 0;
let menuTl = null;

let announceTimer = 0;

const liveRegion = document.getElementById("route-announcer");
const curtain = document.querySelector("[data-page-transition]");
const cursorEl = document.querySelector("[data-cursor]");
const cursorText = cursorEl?.querySelector("[data-cursor-text]") ?? null;

/* ==========================================================================
   Utilities
   ========================================================================== */

function normalizePath(pathname) {
  if (!pathname) return "/";
  return pathname.replace(/\/index\.html$/, "/");
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function pad3(value) {
  return String(value).padStart(3, "0");
}

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function timelineDone(tl) {
  return new Promise((resolve) => {
    if (!tl || tl.progress() >= 1) {
      resolve();
      return;
    }
    const existing = tl.eventCallback("onComplete");
    tl.eventCallback("onComplete", () => {
      if (typeof existing === "function") existing.apply(tl, arguments);
      resolve();
    });
  });
}

function announce(message) {
  if (!liveRegion) return;
  window.clearTimeout(announceTimer);
  announceTimer = window.setTimeout(() => {
    liveRegion.textContent = message;
  }, 140);
}

function setScrollInstant(y) {
  const target = Math.max(0, Math.round(y || 0));
  if (lenis) {
    // Recompute dimensions first — the old page's scroll limit would clamp the jump
    lenis.resize();
    lenis.scrollTo(target, { immediate: true, force: true });
  } else {
    window.scrollTo(0, target);
  }
  lastScrollY = target;
}

function focusMainHeading() {
  const heading = document.querySelector("main h1");
  if (!heading) return;
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

/* ==========================================================================
   Header scroll state
   ========================================================================== */

function updateHeaderState(y) {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  header.classList.toggle("is-scrolled", y > 24);

  if (reduceMotion || menuOpen || isTransitioning) {
    header.classList.remove("is-hidden");
    if (!isTransitioning) lastScrollY = y;
    return;
  }

  const delta = y - lastScrollY;

  if (y > 240 && delta > 3) {
    header.classList.add("is-hidden");
  } else if (delta < -3 || y <= 240) {
    header.classList.remove("is-hidden");
  }

  lastScrollY = y;
}

function resetHeaderState(y) {
  const header = document.querySelector("[data-header]");
  lastScrollY = y;
  if (!header) return;
  header.classList.toggle("is-scrolled", y > 24);
  header.classList.remove("is-hidden");
}

window.addEventListener(
  "scroll",
  () => {
    updateHeaderState(window.scrollY || 0);
  },
  { passive: true }
);

/* ==========================================================================
   Mobile menu
   ========================================================================== */

function getMenu() {
  return document.querySelector("[data-menu]");
}

function getMenuToggle() {
  return document.querySelector("[data-menu-toggle]");
}

function setMenuHidden(menu) {
  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  menu.setAttribute("inert", "");
}

function clearMenuProps(menu) {
  if (!menu) return;
  const children = menu.querySelectorAll(
    ".mobile-menu__kicker, [data-menu-link], .mobile-menu__foot"
  );
  gsap.set([menu, ...children], {
    clearProps: "clipPath,transform,opacity,visibility,y",
  });
}

function openMenu() {
  const menu = getMenu();
  const toggle = getMenuToggle();
  if (!menu || !toggle || menuOpen) return;

  menuOpen = true;
  menuSeq += 1;
  const seq = menuSeq;

  menuTl?.kill();
  menuTl = null;
  menu.classList.add("is-open");
  menu.removeAttribute("inert");
  menu.setAttribute("aria-hidden", "false");
  toggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");

  const header = document.querySelector("[data-header]");
  header?.classList.remove("is-hidden");

  if (lenis) lenis.stop();

  const links = menu.querySelectorAll("[data-menu-link]");
  const kicker = menu.querySelector(".mobile-menu__kicker");
  const foot = menu.querySelector(".mobile-menu__foot");

  if (reduceMotion) {
    // The closed menu is visibility:hidden; wait a frame for the open state to
    // settle (the global reduced-motion transition reset still applies) before
    // moving focus from the toggle to the first link.
    const focusFirstLink = () => {
      if (menuOpen && menuSeq === seq) links[0]?.focus({ preventScroll: true });
    };
    requestAnimationFrame(focusFirstLink);
    window.setTimeout(focusFirstLink, 60);
    return;
  }

  gsap.set(menu, { clipPath: "inset(0 0 100% 0)" });
  gsap.set(kicker, { autoAlpha: 0, y: 12 });
  gsap.set(links, { autoAlpha: 0, y: 56 });
  gsap.set(foot, { autoAlpha: 0, y: 16 });

  menuTl = gsap
    .timeline({
      defaults: { ease: "power4.out" },
      onComplete: () => {
        menuTl = null;
      },
    })
    .to(menu, { clipPath: "inset(0 0 0% 0)", duration: 0.85, ease: "expo.inOut" }, 0)
    .to(kicker, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.3)
    .to(
      links,
      { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.075, ease: "expo.out" },
      0.34
    )
    .to(foot, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.62)
    .call(
      () => {
        if (menuSeq === seq && menuOpen && links[0]) {
          links[0].focus({ preventScroll: true });
        }
      },
      null,
      0.5
    );
}

function closeMenu(immediate = false, restartLenis = true) {
  const menu = getMenu();
  const toggle = getMenuToggle();
  if (!menu || !menuOpen) {
    if (menu && immediate) setMenuHidden(menu);
    return;
  }

  menuOpen = false;
  menuSeq += 1;
  const seq = menuSeq;

  menuTl?.kill();
  menuTl = null;

  toggle?.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");

  if (!immediate) {
    toggle?.focus({ preventScroll: true });
  }

  const finish = () => {
    if (menuSeq !== seq) return;
    setMenuHidden(menu);
    clearMenuProps(menu);
    menuTl = null;
    if (restartLenis && lenis && !isTransitioning) lenis.start();
  };

  if (reduceMotion || immediate) {
    finish();
    return;
  }

  const links = menu.querySelectorAll("[data-menu-link]");
  const kicker = menu.querySelector(".mobile-menu__kicker");
  const foot = menu.querySelector(".mobile-menu__foot");

  menuTl = gsap
    .timeline({ onComplete: finish })
    .to(
      [kicker, ...links, foot],
      { autoAlpha: 0, y: -18, duration: 0.24, ease: "power2.in", stagger: 0.025 },
      0
    )
    .to(menu, { clipPath: "inset(0 0 100% 0)", duration: 0.65, ease: "expo.inOut" }, 0.08);
}

function closeMenuImmediate(restartLenis = true) {
  closeMenu(true, restartLenis);
}

document.addEventListener("keydown", (event) => {
  if (!menuOpen) return;

  if (event.key === "Escape") {
    event.preventDefault();
    closeMenu();
    return;
  }

  if (event.key === "Tab") {
    const menu = getMenu();
    if (!menu) return;
    const focusables = Array.from(
      menu.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);

    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !menu.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !menu.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener("resize", () => {
  if (menuOpen && window.innerWidth >= 1024) {
    closeMenuImmediate(true);
  }
});

/* ==========================================================================
   Custom cursor (delegated, survives route swaps)
   ========================================================================== */

let cursorXTo = null;
let cursorYTo = null;
let cursorVisible = false;

function initCursorSystem() {
  if (!motionAllowed || !finePointer || !cursorEl) return;

  root.classList.add("has-cursor");

  gsap.set(cursorEl, {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    scale: 0.12,
    autoAlpha: 0,
  });

  cursorXTo = gsap.quickTo(cursorEl, "x", { duration: 0.35, ease: "power3.out" });
  cursorYTo = gsap.quickTo(cursorEl, "y", { duration: 0.35, ease: "power3.out" });

  document.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      if (!cursorVisible) {
        cursorVisible = true;
        gsap.to(cursorEl, { autoAlpha: 1, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      }
      cursorXTo(event.clientX);
      cursorYTo(event.clientY);
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerover",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-cursor-label]") : null;
      if (!target) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;

      const label = target.dataset.cursorLabel || "";
      if (cursorText) cursorText.textContent = label;
      cursorEl.classList.toggle("is-active", Boolean(label));
      gsap.to(cursorEl, { scale: 1, duration: 0.35, ease: "power3.out", overwrite: "auto" });
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerout",
    (event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-cursor-label]") : null;
      if (!target) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;

      cursorEl.classList.remove("is-active");
      gsap.to(cursorEl, { scale: 0.12, duration: 0.35, ease: "power3.out", overwrite: "auto" });
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    cursorVisible = false;
    gsap.to(cursorEl, { autoAlpha: 0, duration: 0.25, overwrite: "auto" });
  });

  window.addEventListener("blur", () => {
    cursorVisible = false;
    gsap.to(cursorEl, { autoAlpha: 0, duration: 0.25, overwrite: "auto" });
  });
}

function resetCursor() {
  if (!cursorEl || !root.classList.contains("has-cursor")) return;
  cursorEl.classList.remove("is-active");
  gsap.to(cursorEl, { scale: 0.12, duration: 0.3, ease: "power3.out", overwrite: "auto" });
}

/* ==========================================================================
   Clocks
   ========================================================================== */

const parisFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const nyFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/New_York",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function updateClocks() {
  const paris = parisFormatter.format(new Date());
  const ny = nyFormatter.format(new Date());

  document.querySelectorAll('[data-clock="paris"]').forEach((el) => {
    el.textContent = paris;
  });
  document.querySelectorAll('[data-clock="ny"]').forEach((el) => {
    el.textContent = ny;
  });
}

/* ==========================================================================
   Preloader
   ========================================================================== */

function startPreloader() {
  return new Promise((resolve) => {
    const pre = document.querySelector("[data-preloader]");

    if (!pre || !root.classList.contains("intro")) {
      root.classList.remove("intro");
      resolve();
      return;
    }

    const countEl = pre.querySelector("[data-preloader-count]");
    const barEl = pre.querySelector("[data-preloader-bar]");
    const top = pre.querySelector(".preloader__top");
    const bottom = pre.querySelector(".preloader__bottom");
    const center = pre.querySelector(".preloader__center");
    const star = pre.querySelector(".preloader__star");
    const state = { value: 0 };
    let resolved = false;

    const finish = () => {
      root.classList.remove("intro");
      try {
        sessionStorage.setItem("nocturne-intro-seen", "1");
      } catch (error) {
        /* storage unavailable — intro will simply play again */
      }
      gsap.set(pre, { clearProps: "all" });
      gsap.set([top, bottom, center, star, barEl], { clearProps: "all" });
    };

    gsap.set(barEl, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(center, { autoAlpha: 1, y: 0 });
    gsap.set(top, { autoAlpha: 1 });
    gsap.set(bottom, { autoAlpha: 1 });
    gsap.set(star, { autoAlpha: 0, scale: 0.55, rotate: -90 });

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: finish,
    });

    tl.to(
      state,
      {
        value: 100,
        duration: 1.2,
        ease: "power2.inOut",
        onUpdate: () => {
          const n = Math.round(state.value);
          if (countEl) countEl.textContent = pad3(n);
          gsap.set(barEl, { scaleX: state.value / 100 });
        },
      },
      0
    )
      .to(
        star,
        { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.9, ease: "expo.out" },
        0.08
      )
      .to(center, { y: -20, autoAlpha: 0, duration: 0.42, ease: "power2.inOut" }, "+=0.06")
      .to([top, bottom], { autoAlpha: 0, duration: 0.32, ease: "power2.out" }, "<")
      .addLabel("exit")
      .add(() => {
        if (resolved) return;
        resolved = true;
        resolve();
      })
      .to(pre, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, "exit")
      .to(barEl, { autoAlpha: 0, duration: 0.2 }, "exit");
  });
}

/* ==========================================================================
   Retrigger / refresh after assets
   ========================================================================== */

function refreshAfterAssets(app) {
  const token = ++pageToken;

  const refresh = () => {
    if (token !== pageToken) return;
    ScrollTrigger.refresh();
  };

  window.requestAnimationFrame(refresh);

  // Only eager imagery (hero / above-the-fold) can affect layout timing;
  // lazy media sits inside fixed-ratio frames and should not re-trigger pins.
  const images = Array.from(app.querySelectorAll("img")).filter(
    (img) => img.getAttribute("loading") !== "lazy"
  );
  let pending = 0;

  images.forEach((img) => {
    if (img.complete) return;
    pending += 1;
    const done = () => {
      pending -= 1;
      if (pending <= 0) refresh();
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (token === pageToken) refresh();
    });
  }

  window.setTimeout(refresh, 320);
  window.setTimeout(refresh, 1100);
}

/* ==========================================================================
   Splitting & text motion
   ========================================================================== */

function splitWords(element) {
  if (element.dataset.motionSplit === "true") return;

  const tokens = [];
  const ariaLabel =
    element.getAttribute("aria-label") ||
    (element.textContent || "").replace(/\s+/g, " ").trim();

  const walk = (node, emphasized) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent || "").split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (!part.trim()) {
            tokens.push({ space: true });
          } else {
            tokens.push({ text: part, emphasized });
          }
        });
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const isEm =
          child.tagName === "EM" || child.tagName === "I" || child.tagName === "STRONG";
        walk(child, emphasized || isEm);
      }
    });
  };

  walk(element, false);

  element.textContent = "";
  if (ariaLabel) element.setAttribute("aria-label", ariaLabel);

  tokens.forEach((token) => {
    if (token.space) {
      element.appendChild(document.createTextNode(" "));
      return;
    }

    const mask = document.createElement("span");
    mask.className = "motion-word-mask";
    mask.setAttribute("aria-hidden", "true");

    const word = document.createElement(token.emphasized ? "em" : "span");
    word.className = "motion-word";
    word.textContent = token.text;

    mask.appendChild(word);
    element.appendChild(mask);
  });

  element.dataset.motionSplit = "true";
}

function splitLines(element) {
  if (element.dataset.motionLineSplit === "true") return;
  if (element.querySelector(".motion-line")) return;

  const text = (element.textContent || "").trim();
  if (!text) return;

  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  element.textContent = "";
  element.setAttribute("aria-label", text);

  lines.forEach((line) => {
    const mask = document.createElement("span");
    mask.className = "motion-line-mask";
    mask.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.className = "motion-line";
    inner.textContent = line;
    mask.appendChild(inner);
    element.appendChild(mask);
  });

  element.dataset.motionLineSplit = "true";
}

function initTextReveals() {
  document.querySelectorAll('[data-motion-text="words"]').forEach((element) => {
    if (element.hasAttribute("data-motion-manual")) return;
    splitWords(element);
    const words = element.querySelectorAll(".motion-word");

    gsap.set(element, { autoAlpha: 1 });
    gsap.fromTo(
      words,
      { yPercent: 110, autoAlpha: 0, filter: "blur(8px)" },
      {
        yPercent: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.055,
        scrollTrigger: {
          trigger: element,
          start: "top 82%",
          once: true,
        },
      }
    );
  });

  document.querySelectorAll('[data-motion-text="lines"]').forEach((element) => {
    if (element.hasAttribute("data-motion-manual")) return;
    splitLines(element);
    const lines = element.querySelectorAll(".motion-line");
    const targets = lines.length ? lines : element.children;
    if (!targets.length) return;

    gsap.set(element, { autoAlpha: 1 });
    gsap.fromTo(
      targets,
      { yPercent: 108, autoAlpha: 0, filter: "blur(8px)" },
      {
        yPercent: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 1,
        ease: "power4.out",
        stagger: 0.11,
        scrollTrigger: {
          trigger: element,
          start: "top 84%",
          once: true,
        },
      }
    );
  });
}

const revealPresets = {
  "fade-up": { from: { y: 32, autoAlpha: 0 }, to: { y: 0, autoAlpha: 1 } },
  "blur-in": {
    from: { y: 18, autoAlpha: 0, filter: "blur(10px)" },
    to: { y: 0, autoAlpha: 1, filter: "blur(0px)" },
  },
  scale: { from: { scale: 0.96, autoAlpha: 0 }, to: { scale: 1, autoAlpha: 1 } },
  "slide-left": { from: { x: 48, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1 } },
  "slide-right": { from: { x: -48, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1 } },
};

function initScrollReveals() {
  document.querySelectorAll("[data-reveal-group]").forEach((group) => {
    const items = group.querySelectorAll("[data-reveal-item]");
    if (!items.length) return;

    gsap.set(group, { autoAlpha: 1 });
    gsap.fromTo(
      items,
      { y: 36, autoAlpha: 0, filter: "blur(8px)" },
      {
        y: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 0.95,
        ease: "power4.out",
        stagger: 0.075,
        scrollTrigger: {
          trigger: group,
          start: "top 82%",
          once: true,
        },
      }
    );
  });

  document
    .querySelectorAll("[data-reveal]:not([data-reveal-item])")
    .forEach((element) => {
      const preset = revealPresets[element.dataset.reveal] || revealPresets["fade-up"];

      gsap.set(element, { autoAlpha: 1 });
      gsap.fromTo(element, preset.from, {
        ...preset.to,
        duration: 0.9,
        ease: "power4.out",
        delay: Number(element.dataset.revealDelay || 0),
        scrollTrigger: {
          trigger: element,
          start: "top 84%",
          once: true,
        },
      });
    });
}

function initImageReveals() {
  document
    .querySelectorAll("[data-image-reveal]:not([data-image-reveal-manual])")
    .forEach((figure) => {
      const image = figure.querySelector("img");
      if (!image) return;

      gsap.set(figure, { autoAlpha: 1 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: figure,
          start: "top 82%",
          once: true,
        },
      });

      tl.fromTo(
        figure,
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power4.out" }
      ).fromTo(
        image,
        { scale: 1.08, autoAlpha: 0.75 },
        { scale: 1, autoAlpha: 1, duration: 1.2, ease: "power4.out" },
        0
      );
    });
}

function initParallax() {
  gsap.utils
    .toArray("[data-parallax-image]:not([data-interlude-image])")
    .forEach((layer) => {
      const section = layer.closest("[data-parallax-section]") || layer;

      gsap.fromTo(
        layer,
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
        }
      );
    });
}

/* ==========================================================================
   Hover zooms, magnetics
   ========================================================================== */

function initMagnetics(signal) {
  if (!motionAllowed || !finePointer) return;

  document.querySelectorAll("[data-magnetic]").forEach((element) => {
    const strength = Number(element.dataset.magnetic || 0.18);
    const xTo = gsap.quickTo(element, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(element, "y", { duration: 0.45, ease: "power3.out" });

    const reset = () => {
      xTo(0);
      yTo(0);
    };

    element.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * strength;
        const y = (event.clientY - rect.top - rect.height / 2) * strength;
        xTo(x);
        yTo(y);
      },
      { signal }
    );

    element.addEventListener("pointerleave", reset, { signal });
    element.addEventListener("blur", reset, { signal });
  });
}

function initHoverZooms(signal) {
  if (!motionAllowed || !finePointer) return;

  document.querySelectorAll(".project-card, .next-card, .team-card").forEach((card) => {
    const image = card.querySelector("img");
    if (!image) return;

    const zoomTo = (value) => {
      gsap.to(image, {
        scale: value,
        duration: 0.7,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    const enter = () => zoomTo(1.055);
    const leave = () => zoomTo(1);

    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      enter();
    }, { signal });
    card.addEventListener("pointerleave", leave, { signal });
    card.addEventListener("focus", enter, { signal });
    card.addEventListener("blur", leave, { signal });
  });
}

/* ==========================================================================
   Home — hero
   ========================================================================== */

function initHomeHero(delay, signal) {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;

  const title = hero.querySelector(".hero__title");
  const lines = hero.querySelectorAll(".hero__title .motion-line");
  const eyebrow = hero.querySelector(".hero__eyebrow");
  const media = hero.querySelector(".hero__media");
  const image = hero.querySelector("[data-hero-image]");
  const glow = hero.querySelector(".hero__glow");
  const support = hero.querySelectorAll("[data-hero-animate]:not(.hero__eyebrow)");

  gsap.set(title, { autoAlpha: 1 });

  const tl = gsap.timeline({
    delay,
    defaults: { ease: "power4.out" },
  });

  if (media) {
    tl.fromTo(
      media,
      { clipPath: "inset(0 0 0 100%)" },
      { clipPath: "inset(0 0 0 0%)", duration: 1.35, ease: "expo.out" },
      0
    );
  }

  if (image) {
    tl.fromTo(
      image,
      { scale: 1.16, autoAlpha: 0.65 },
      { scale: 1, autoAlpha: 1, duration: 1.7, ease: "expo.out" },
      0
    );
  }

  if (glow) {
    tl.fromTo(
      glow,
      { scale: 0.55, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 1.6, ease: "power3.out" },
      0.08
    );
  }

  if (eyebrow) {
    gsap.set(eyebrow, { autoAlpha: 1 });
    tl.fromTo(
      eyebrow,
      { y: 16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" },
      0.22
    );
  }

  if (lines.length) {
    tl.fromTo(
      lines,
      { yPercent: 112, autoAlpha: 0, filter: "blur(10px)" },
      {
        yPercent: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.11,
      },
      0.36
    );
  }

  if (support.length) {
    gsap.set(support, { autoAlpha: 1 });
    tl.fromTo(
      support,
      { y: 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.08,
      },
      0.82
    );
  }

  initHeroMouseParallax(hero, signal);
}

function initHeroMouseParallax(hero, signal) {
  if (!motionAllowed || !finePointer) return;

  const layers = Array.from(hero.querySelectorAll("[data-hero-depth]"));
  if (!layers.length) return;

  const setters = layers.map((layer) => ({
    depth: Number(layer.dataset.mouseDepth || 0.012),
    xTo: gsap.quickTo(layer, "x", { duration: 0.8, ease: "power3.out" }),
    yTo: gsap.quickTo(layer, "y", { duration: 0.8, ease: "power3.out" }),
  }));

  hero.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      setters.forEach(({ depth, xTo, yTo }) => {
        xTo(x * depth);
        yTo(y * depth);
      });
    },
    { signal, passive: true }
  );

  hero.addEventListener(
    "pointerleave",
    () => {
      setters.forEach(({ xTo, yTo }) => {
        xTo(0);
        yTo(0);
      });
    },
    { signal }
  );
}

/* ==========================================================================
   Home — ticker, reveals, interlude
   ========================================================================== */

function initTicker() {
  const track = document.querySelector("[data-ticker-track]");
  if (!track) return;

  gsap.to(track, {
    xPercent: -50,
    duration: 34,
    ease: "none",
    repeat: -1,
  });
}

function initInterlude() {
  const section = document.querySelector("[data-interlude]");
  if (!section) return;

  const media = section.querySelector("[data-interlude-media]");
  const image = section.querySelector("[data-interlude-image]");
  if (!media || !image) return;

  gsap.fromTo(
    image,
    { yPercent: -5 },
    {
      yPercent: 5,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: 1.1,
        invalidateOnRefresh: true,
      },
    }
  );

  const mm = gsap.matchMedia();
  activeMM.push(mm);

  mm.add(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    () => {
      gsap.fromTo(
        media,
        { clipPath: "inset(9% 7% 9% 7%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  );
}

/* ==========================================================================
   Home — pinned horizontal work gallery
   ========================================================================== */

function initHorizontalGallery() {
  const section = document.querySelector("[data-horizontal-gallery]");
  if (!section) return;

  const track = section.querySelector("[data-horizontal-track]");
  const viewport = section.querySelector("[data-horizontal-viewport]");
  const cards = Array.from(section.querySelectorAll("[data-work-card]"));
  const currentEl = section.querySelector("[data-gallery-current]");
  const progressEl = section.querySelector("[data-gallery-progress]");
  if (!track || !viewport) return;

  const mm = gsap.matchMedia();
  activeMM.push(mm);

  const setRail = progressEl ? gsap.quickSetter(progressEl, "scaleX") : () => {};
  let activeIndex = -1;

  const renderProgress = (ratio) => {
    const clamped = gsap.utils.clamp(0, 1, ratio);
    setRail(clamped);

    const nextIndex = Math.min(
      cards.length - 1,
      Math.round(clamped * (cards.length - 1))
    );

    if (nextIndex !== activeIndex) {
      activeIndex = nextIndex;
      if (currentEl) currentEl.textContent = pad2(nextIndex + 1);
    }
  };

  // Native scroll-snap fallback (touch, small screens, reduced motion):
  // keep the counter and progress rail in sync with the horizontal scroller.
  mm.add(
    "(max-width: 1023px), (max-height: 639px), (prefers-reduced-motion: reduce)",
    () => {
      const onScroll = () => {
        const max = viewport.scrollWidth - viewport.clientWidth;
        renderProgress(max > 0 ? viewport.scrollLeft / max : 0);
      };

      viewport.addEventListener("scroll", onScroll, { passive: true });
      gsap.delayedCall(0.1, onScroll);
      onScroll();

      return () => {
        viewport.removeEventListener("scroll", onScroll);
        renderProgress(0);
      };
    }
  );

  mm.add(
    "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
    () => {
      section.classList.add("is-pinned");

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      const updateProgress = (distance) => {
        const rawX = Number(gsap.getProperty(track, "x")) || 0;
        renderProgress(distance > 0 ? -rawX / distance : 0);
      };

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        onUpdate: () => updateProgress(getDistance()),
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () =>
            "+=" +
            Math.max(getDistance() + window.innerHeight * 0.35, window.innerHeight * 1.15),
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            renderProgress(self.progress);
            updateProgress(getDistance());
          },
        },
      });

      renderProgress(0);

      cards.forEach((card) => {
        const image = card.querySelector("[data-horizontal-parallax]");

        if (image) {
          gsap.fromTo(
            image,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: 1.1,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        if (image && finePointer) {
          const zoomTo = (value) =>
            gsap.to(image, {
              scale: value,
              duration: 0.75,
              ease: "power3.out",
              overwrite: "auto",
            });
          const link = card.querySelector(".work-card__link") || card;

          link.addEventListener("pointerenter", (event) => {
            if (event.pointerType === "touch") return;
            zoomTo(1.07);
          });
          link.addEventListener("pointerleave", () => zoomTo(1));
        }
      });

      return () => {
        section.classList.remove("is-pinned");
        gsap.set(track, { clearProps: "transform" });
        if (progressEl) gsap.set(progressEl, { clearProps: "transform" });
        renderProgress(0);
      };
    }
  );
}

/* ==========================================================================
   Home — pinned process story
   ========================================================================== */

function initProcessScene() {
  const section = document.querySelector("[data-process-scene]");
  if (!section) return;

  const copies = Array.from(section.querySelectorAll("[data-process-copy]"));
  const panels = Array.from(section.querySelectorAll("[data-process-panel]"));
  const indexEl = section.querySelector("[data-process-index]");
  const fillEl = section.querySelector("[data-process-progress]");
  const panelImages = panels
    .map((panel) => panel.querySelector("img"))
    .filter(Boolean);

  if (copies.length === 0 || panels.length === 0) return;

  const steps = Math.min(copies.length, panels.length);

  const mm = gsap.matchMedia();
  activeMM.push(mm);

  mm.add(
    "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
    () => {
      section.classList.add("is-pinned");

      const total = steps - 1 + 0.35;
      const setFill = fillEl ? gsap.quickSetter(fillEl, "scaleX") : () => {};

      gsap.set(copies, { autoAlpha: 0, y: 0, filter: "blur(0px)" });
      gsap.set(panels, { autoAlpha: 0, yPercent: 0, scale: 1 });
      gsap.set(copies[0], { autoAlpha: 1, y: 0, filter: "blur(0px)" });
      gsap.set(panels[0], { autoAlpha: 1, yPercent: 0, scale: 1 });

      const updateNav = (progress) => {
        const t = progress * total;
        let active = 0;
        for (let i = 1; i < steps; i += 1) {
          if (t >= i - 1 + 0.28) active = i;
        }
        if (indexEl) indexEl.textContent = pad2(active + 1);
        setFill(progress);
      };

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onUpdate: () => updateNav(tl.progress()),
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () =>
            "+=" + Math.round(window.innerHeight * ((steps - 1) * 1.05 + 0.55)),
          scrub: 1.1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => updateNav(self.progress),
        },
      });

      tl.fromTo(
        panelImages,
        { yPercent: -3 },
        { yPercent: 3, ease: "none", duration: total },
        0
      );

      for (let i = 1; i < steps; i += 1) {
        const at = i - 1;

        tl.to(
          copies[i - 1],
          {
            y: -26,
            autoAlpha: 0,
            filter: "blur(6px)",
            duration: 0.28,
            ease: "power2.in",
          },
          at
        )
          .to(
            panels[i - 1],
            {
              yPercent: -10,
              autoAlpha: 0,
              scale: 0.97,
              duration: 0.32,
              ease: "power2.in",
            },
            at
          )
          .fromTo(
            copies[i],
            { y: 34, autoAlpha: 0, filter: "blur(6px)" },
            {
              y: 0,
              autoAlpha: 1,
              filter: "blur(0px)",
              duration: 0.4,
              ease: "power3.out",
            },
            at + 0.18
          )
          .fromTo(
            panels[i],
            { yPercent: 22, autoAlpha: 0, scale: 1.04 },
            {
              yPercent: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 0.5,
              ease: "power3.out",
            },
            at + 0.12
          );
      }

      updateNav(0);

      return () => {
        section.classList.remove("is-pinned");
        gsap.set([...copies, ...panels], { clearProps: "all" });
        if (fillEl) gsap.set(fillEl, { clearProps: "transform" });
      };
    }
  );
}

/* ==========================================================================
   Home — services preview
   ========================================================================== */

function initServicesPreview() {
  const list = document.querySelector("[data-services]");
  if (!list) return;

  const preview = list.querySelector("[data-service-preview]");
  const rows = Array.from(list.querySelectorAll("[data-service-row]"));
  const images = Array.from(list.querySelectorAll("[data-service-image]"));
  if (!preview || !rows.length) return;

  const mm = gsap.matchMedia();
  activeMM.push(mm);

  mm.add(
    "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    () => {
      list.classList.add("has-preview");

      let visible = false;
      let activeIndex = -1;

      const xTo = gsap.quickTo(preview, "x", { duration: 0.55, ease: "power3.out" });
      const yTo = gsap.quickTo(preview, "y", { duration: 0.55, ease: "power3.out" });

      const positionFor = (event) => {
        const rect = list.getBoundingClientRect();
        const width = preview.offsetWidth || 280;
        const height = preview.offsetHeight || 210;
        return {
          x: event.clientX - rect.left - width / 2 + 56,
          y: event.clientY - rect.top - height / 2,
        };
      };

      const onMove = (event) => {
        if (!visible) return;
        const { x, y } = positionFor(event);
        xTo(x);
        yTo(y);
      };

      const showFor = (index, event) => {
        if (index !== activeIndex) {
          activeIndex = index;
          images.forEach((img, i) => {
            img.classList.toggle("is-active", i === index);
          });
        }

        if (!visible) {
          visible = true;
          const { x, y } = positionFor(event);
          gsap.set(preview, { x, y });
        }

        gsap.to(preview, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const hide = () => {
        visible = false;
        activeIndex = -1;
        gsap.to(preview, {
          autoAlpha: 0,
          scale: 0.92,
          duration: 0.32,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      rows.forEach((row, index) => {
        row.addEventListener("pointerenter", (event) => {
          if (event.pointerType === "touch") return;
          showFor(index, event);
        });
        row.addEventListener("focus", () => {
          const rowRect = row.getBoundingClientRect();
          const listRect = list.getBoundingClientRect();
          showFor(index, {
            clientX: rowRect.right - 120,
            clientY: rowRect.top + rowRect.height * 0.42 - listRect.top + listRect.top,
          });
        });
      });

      list.addEventListener("pointermove", onMove, { passive: true });
      list.addEventListener("pointerleave", hide);

      return () => {
        list.classList.remove("has-preview");
        visible = false;
        activeIndex = -1;
        gsap.set(preview, { clearProps: "all" });
        images.forEach((img) => img.classList.remove("is-active"));
        images[0]?.classList.add("is-active");
      };
    }
  );
}

/* ==========================================================================
   Inner page hero
   ========================================================================== */

function initPageHero(hero, delay) {
  if (!hero) return;

  const manualHeads = hero.querySelectorAll("[data-motion-manual]");
  const lines = hero.querySelectorAll("[data-motion-manual] .motion-line");
  const animates = hero.querySelectorAll("[data-hero-animate]");
  const manualMedia = hero.querySelectorAll("[data-image-reveal-manual]");

  manualHeads.forEach((head) => gsap.set(head, { autoAlpha: 1 }));
  if (animates.length) gsap.set(animates, { autoAlpha: 1 });
  manualMedia.forEach((media) => gsap.set(media, { autoAlpha: 1 }));

  const tl = gsap.timeline({
    delay,
    defaults: { ease: "power4.out" },
  });

  if (lines.length) {
    tl.fromTo(
      lines,
      { yPercent: 112, autoAlpha: 0, filter: "blur(10px)" },
      {
        yPercent: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 1.05,
        ease: "power4.out",
        stagger: 0.11,
      },
      0
    );
  }

  manualMedia.forEach((media) => {
    const image = media.querySelector("img");
    tl.fromTo(
      media,
      { clipPath: "inset(0 0 100% 0)" },
      { clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "power4.out" },
      0.12
    );

    if (image) {
      tl.fromTo(
        image,
        { scale: 1.1 },
        { scale: 1, duration: 1.45, ease: "power4.out" },
        0.12
      );
    }
  });

  if (animates.length) {
    tl.fromTo(
      animates,
      { y: 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.065,
      },
      0.34
    );
  }
}

/* ==========================================================================
   Contact form
   ========================================================================== */

function initContactForm(signal) {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const success = document.querySelector("[data-form-success]");
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabel = form.querySelector("[data-submit-label]");
  const resetBtn = success?.querySelector("[data-form-reset]");
  const successTitle = success?.querySelector("[data-success-title]");

  const originalLabel = submitLabel ? submitLabel.textContent : "Send enquiry";

  const fields = {
    name: form.querySelector("#cf-name"),
    email: form.querySelector("#cf-email"),
    projectType: form.querySelector("#cf-type"),
    message: form.querySelector("#cf-message"),
  };

  const rules = {
    name: (value) =>
      value.trim().length >= 2 ? true : "Please tell us your name.",
    email: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        ? true
        : "Enter a valid email address, like jane@studio.com.",
    projectType: (value) =>
      Boolean(value) ? true : "Choose the kind of project you have in mind.",
    message: (value) =>
      value.trim().length >= 10
        ? true
        : "Tell us a little more — at least 10 characters helps.",
  };

  const setFieldError = (key, message) => {
    const input = fields[key];
    if (!input) return;

    const field = input.closest(".field");
    const error = form.querySelector(`[data-error-for="${key}"]`);

    if (error) error.textContent = message || "";
    field?.classList.toggle("is-invalid", Boolean(message));

    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  };

  const validateField = (key) => {
    const input = fields[key];
    if (!input) return true;

    const result = rules[key](input.value);
    if (result === true) {
      setFieldError(key, "");
      return true;
    }

    setFieldError(key, result);
    return false;
  };

  Object.keys(rules).forEach((key) => {
    const input = fields[key];
    if (!input) return;

    input.addEventListener(
      "input",
      () => {
        if (input.getAttribute("aria-invalid") === "true") validateField(key);
      },
      { signal }
    );

    input.addEventListener(
      "change",
      () => {
        if (input.getAttribute("aria-invalid") === "true") validateField(key);
      },
      { signal }
    );

    input.addEventListener(
      "blur",
      () => {
        if (input.value.trim() !== "") validateField(key);
      },
      { signal }
    );
  });

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      let firstInvalid = null;

      Object.keys(rules).forEach((key) => {
        const valid = validateField(key);
        if (!valid && !firstInvalid) firstInvalid = fields[key];
      });

      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        announce("Please check the highlighted fields in the enquiry form.");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending note…";

      window.setTimeout(() => {
        if (!document.body.contains(form)) return;

        form.hidden = true;
        if (success) success.hidden = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = originalLabel;

        successTitle?.focus({ preventScroll: true });
        announce("Message received. We will be in touch within two working days.");
      }, 650);
    },
    { signal }
  );

  resetBtn?.addEventListener(
    "click",
    () => {
      form.reset();
      Object.keys(rules).forEach((key) => setFieldError(key, ""));
      if (submitLabel) submitLabel.textContent = originalLabel;
      if (submitBtn) submitBtn.disabled = false;
      if (success) success.hidden = true;
      form.hidden = false;
      fields.name?.focus({ preventScroll: true });
    },
    { signal }
  );
}

/* ==========================================================================
   Page lifecycle
   ========================================================================== */

function teardownPage() {
  pageToken += 1;

  if (routeAbort) {
    routeAbort.abort();
    routeAbort = null;
  }

  activeMM.forEach((mm) => {
    try {
      mm.revert();
    } catch (error) {
      /* noop */
    }
  });
  activeMM = [];

  if (activeCtx) {
    try {
      activeCtx.revert();
    } catch (error) {
      /* noop */
    }
    activeCtx = null;
  }

  ScrollTrigger.getAll().forEach((st) => {
    try {
      st.kill(true);
    } catch (error) {
      /* noop */
    }
  });
}

function initPage({ delay = 0.08, isRoute = false } = {}) {
  const app = document.getElementById("app");
  if (!app) return;

  // Ensure skip link targets are programmatically focusable
  app.querySelectorAll("main").forEach((main) => {
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  });

  routeAbort = new AbortController();
  const { signal } = routeAbort;
  const page = document.body.dataset.page || "notfound";

  updateClocks();

  if (reduceMotion) {
    if (page === "contact") initContactForm(signal);
    return;
  }

  activeMM = [];

  activeCtx = gsap.context(() => {
    initTextReveals();
    initScrollReveals();
    initImageReveals();
    initParallax();

    if (page === "home") {
      initHomeHero(delay, signal);
      initTicker();
      initInterlude();
      initHorizontalGallery();
      initProcessScene();
      initServicesPreview();
    } else {
      const hero = app.querySelector("[data-page-hero]");
      if (hero) initPageHero(hero, delay);
    }

    initMagnetics(signal);
    initHoverZooms(signal);

    if (page === "contact") initContactForm(signal);
  }, app);

  if (isRoute) {
    // Page initialised under the curtain; refresh once layout is settled
    refreshAfterAssets(app);
  } else {
    refreshAfterAssets(app);
  }
}

/* ==========================================================================
   Page transition curtain
   ========================================================================== */

function playCurtainEnter() {
  if (!curtain) return null;

  const panels = curtain.querySelectorAll(".page-transition__panel");
  const content = curtain.querySelector(".page-transition__content");

  curtain.classList.add("is-active");
  gsap.set(content, { autoAlpha: 0, y: 14 });

  return gsap
    .timeline()
    .fromTo(
      panels,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.65, ease: "expo.inOut", stagger: 0.05 },
      0
    );
}

function revealCurtainLabel(label) {
  if (!curtain) return;

  const content = curtain.querySelector(".page-transition__content");
  const labelEl = curtain.querySelector("[data-transition-label]");

  if (labelEl) labelEl.textContent = label || "Nocturne";

  gsap.to(content, {
    autoAlpha: 1,
    y: 0,
    duration: 0.32,
    ease: "power2.out",
    overwrite: "auto",
  });
}

function playCurtainExit() {
  if (!curtain) return Promise.resolve();

  const panels = curtain.querySelectorAll(".page-transition__panel");
  const content = curtain.querySelector(".page-transition__content");

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      onComplete: () => {
        curtain.classList.remove("is-active");
        gsap.set(content, { autoAlpha: 0, y: 14 });
        resolve();
      },
    });

    tl.to(content, { autoAlpha: 0, y: -10, duration: 0.26, ease: "power2.in" }, 0).to(
      panels,
      { yPercent: -100, duration: 0.7, ease: "expo.inOut", stagger: 0.05 },
      0.07
    );
  });
}

/* ==========================================================================
   Router / PJAX
   ========================================================================== */

function updateMeta(doc) {
  if (!doc) return;

  document.title = doc.title;

  const description =
    doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute("content") || doc.title;
  const ogDescription =
    doc.querySelector('meta[property="og:description"]')?.getAttribute("content") || description;

  const setMeta = (selector, value) => {
    const el = document.head.querySelector(selector);
    if (el) el.setAttribute("content", value);
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', ogTitle);
  setMeta('meta[property="og:description"]', ogDescription);
}

async function fetchPageDocument(url) {
  try {
    const response = await fetch(url.pathname + url.search, {
      headers: { Accept: "text/html" },
      credentials: "same-origin",
    });

    if (response.ok) {
      const text = await response.text();
      const parsed = new DOMParser().parseFromString(text, "text/html");
      if (parsed.querySelector("#app") && parsed.body.dataset.page) {
        return parsed;
      }
    }
  } catch (error) {
    /* fall through to 404 */
  }

  try {
    const fallback = await fetch("/404.html", {
      headers: { Accept: "text/html" },
      credentials: "same-origin",
    });

    if (fallback.ok) {
      const text = await fallback.text();
      const parsed = new DOMParser().parseFromString(text, "text/html");
      if (parsed.querySelector("#app")) return parsed;
    }
  } catch (error) {
    /* noop */
  }

  return null;
}

async function navigate(url, { pushHistory = true, restoreScroll = false } = {}) {
  if (isTransitioning) return;

  isTransitioning = true;
  const fetchPromise = fetchPageDocument(url);
  let enterTl = null;

  if (pushHistory) {
    scrollPositions.set(activePathKey, window.scrollY || 0);
  }

  closeMenuImmediate(false);
  resetCursor();

  if (lenis) lenis.stop();

  if (!reduceMotion && curtain) {
    enterTl = playCurtainEnter();
  }

  const doc = await fetchPromise;

  if (!doc) {
    if (enterTl) {
      enterTl.kill();
      if (curtain) {
        curtain.classList.remove("is-active");
        gsap.set(curtain.querySelectorAll(".page-transition__panel"), { yPercent: 100 });
        gsap.set(curtain.querySelector(".page-transition__content"), { autoAlpha: 0 });
      }
    }
    isTransitioning = false;
    if (lenis) lenis.start();
    window.location.href = url.href;
    return;
  }

  const targetLabel = doc.body.dataset.pageLabel || "Nocturne";

  if (enterTl) {
    revealCurtainLabel(targetLabel);
    await timelineDone(enterTl);
  }

  // Tear down old page while the curtain covers the viewport
  teardownPage();

  const newApp = doc.querySelector("#app");
  const app = document.getElementById("app");
  app.innerHTML = newApp.innerHTML;

  document.body.dataset.page = doc.body.dataset.page || "";
  document.body.dataset.pageLabel = targetLabel;
  updateMeta(doc);

  if (pushHistory) {
    const nextUrl = url.pathname + url.search + url.hash;
    history.pushState({ nocturne: true }, "", nextUrl);
  }

  activePathKey = normalizePath(window.location.pathname) + window.location.search;

  // Initialise the new page from the top (this creates pin spacers on home),
  // force a settled layout pass, then jump to the hash target or restored scroll.
  setScrollInstant(0);
  initPage({ delay: reduceMotion ? 0 : 0.18, isRoute: true });

  let targetScroll = 0;
  const hasHash = url.hash && url.hash.length > 1;

  if (hasHash || restoreScroll) {
    ScrollTrigger.refresh();
  }

  if (hasHash) {
    const hashScroll = getHashTargetScroll(url.hash);
    if (hashScroll !== null) targetScroll = hashScroll;
  } else if (restoreScroll) {
    targetScroll = scrollPositions.get(activePathKey) ?? 0;
  }

  setScrollInstant(targetScroll);
  resetHeaderState(targetScroll);
  ScrollTrigger.update();

  focusMainHeading();
  announce(`Now viewing: ${document.title.replace(" — Nocturne", "")}`);

  if (!reduceMotion && curtain) {
    await playCurtainExit();
    ScrollTrigger.refresh();
  } else {
    await sleep(0);
  }

  isTransitioning = false;
  if (lenis) lenis.start();
}

function handleDocumentClick(event) {
  if (event.defaultPrevented) return;
  if (event.button !== undefined && event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const toggle = target.closest("[data-menu-toggle]");
  if (toggle) {
    event.preventDefault();
    if (menuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
    return;
  }

  const anchor = target.closest("a[href]");
  if (!anchor) return;

  if (anchor.target && anchor.target !== "_self") return;
  if (anchor.hasAttribute("download")) return;

  let url;
  try {
    url = new URL(anchor.getAttribute("href"), window.location.href);
  } catch (error) {
    return;
  }

  if (url.origin !== window.location.origin) return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  const inMenu = Boolean(anchor.closest("[data-menu]"));
  if (inMenu && menuOpen) {
    closeMenuImmediate(true);
  }

  const currentPath = normalizePath(window.location.pathname);
  const targetPath = normalizePath(url.pathname);

  if (currentPath === targetPath && url.search === window.location.search) {
    if (url.hash) {
      // Let Lenis / native anchor behaviour handle in-page jumps
      return;
    }

    event.preventDefault();
    if (reduceMotion || !lenis) {
      window.scrollTo(0, 0);
      resetHeaderState(0);
    } else {
      lenis.scrollTo(0, { duration: 1.1 });
    }
    return;
  }

  event.preventDefault();
  navigate(url, { pushHistory: true, restoreScroll: false });
}

document.addEventListener("click", handleDocumentClick);

function getHashTargetScroll(hash) {
  if (!hash || hash.length <= 1) return null;
  const id = decodeURIComponent(hash.slice(1));
  if (id === "top") return 0;
  const targetEl = document.getElementById(id);
  if (!targetEl) return null;
  return targetEl.getBoundingClientRect().top + (window.scrollY || 0);
}

window.addEventListener("popstate", () => {
  if (isTransitioning) return;

  const url = new URL(window.location.href);
  const nextKey = normalizePath(url.pathname) + url.search;

  // Same document: a hash-only history entry — just move to the anchor
  if (nextKey === activePathKey) {
    const targetScroll = getHashTargetScroll(url.hash) ?? 0;
    if (reduceMotion || !lenis) {
      setScrollInstant(targetScroll);
      resetHeaderState(targetScroll);
    } else {
      lenis.scrollTo(targetScroll, { duration: 1.2 });
    }
    return;
  }

  scrollPositions.set(activePathKey, window.scrollY || 0);
  navigate(url, { pushHistory: false, restoreScroll: true });
});

/* ==========================================================================
   Boot
   ========================================================================== */

function syncInitialHash() {
  if (!window.location.hash || window.location.hash.length <= 1) return;
  ScrollTrigger.refresh();
  const hashScroll = getHashTargetScroll(window.location.hash);
  if (hashScroll === null) return;
  setScrollInstant(hashScroll);
  resetHeaderState(hashScroll);
  ScrollTrigger.update();
}

async function boot() {
  history.replaceState({ nocturne: true }, "", window.location.href);

  initCursorSystem();
  updateClocks();
  window.setInterval(updateClocks, 30000);

  if (motionAllowed && root.classList.contains("intro")) {
    await startPreloader();
    root.dataset.motionReady = "true";
    initPage({ delay: 0.08, isRoute: false });
  } else {
    root.classList.remove("intro");
    root.dataset.motionReady = "true";
    initPage({ delay: 0.1, isRoute: false });
  }

  // Re-anchor after pin spacers exist (a fresh load of "/#method", for example)
  syncInitialHash();
}

boot();
