import Lenis from "lenis";

const NAV_OFFSET = -88;
const JUMP_AFTER_SCREENS = 2.5;
let lenis = null;
let stopRestoring = () => {};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const sectionFromHash = (hash) => {
  if (!hash || hash === "#") return "";
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return "";
  }
};

export const isTooFarToGlide = (distance, viewportHeight) => Math.abs(distance) > viewportHeight * JUMP_AFTER_SCREENS;

const moveTo = (target, forceImmediate = false) => {
  const distance = target.getBoundingClientRect().top + NAV_OFFSET;
  const immediate = forceImmediate || reducedMotion() || isTooFarToGlide(distance, window.innerHeight);
  const top = Math.max(0, window.scrollY + distance);
  // Lenis also honors CSS scroll-padding for element targets. A numeric target applies our offset only once.
  if (lenis) lenis.scrollTo(top, { immediate });
  else window.scrollTo({ top, behavior: immediate ? "instant" : "smooth" });
};

const focusTarget = (target) => {
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
};

// On a direct link, snapshot hydration and deferred scenes may change the target's position.
// Keep it aligned briefly, but stop the instant the visitor starts navigating on their own.
const restoreHash = () => {
  stopRestoring();
  const id = sectionFromHash(window.location.hash);
  if (!id) return;
  let frame = 0;
  let target = null;
  const align = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const next = document.getElementById(id);
      if (!next) return;
      if (target !== next || Math.abs(next.getBoundingClientRect().top + NAV_OFFSET) > 2) {
        target = next;
        moveTo(target, true);
      }
    });
  };
  const mutations = new MutationObserver(align);
  mutations.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
  const sizes = new ResizeObserver(align);
  sizes.observe(document.body);
  const timer = setTimeout(() => stopRestoring(), 3500);
  const intentEvents = ["wheel", "touchstart", "pointerdown", "keydown"];
  const stop = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    mutations.disconnect();
    sizes.disconnect();
    intentEvents.forEach((name) => window.removeEventListener(name, stop));
    stopRestoring = () => {};
  };
  stopRestoring = stop;
  intentEvents.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  align();
};

export const startSmoothScroll = () => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const syncMotion = () => {
    lenis?.destroy();
    lenis = preference.matches ? null : new Lenis({ autoRaf: true, lerp: 0.09, anchors: false });
  };
  syncMotion();
  preference.addEventListener("change", syncMotion);

  const onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
    const id = sectionFromHash(url.hash);
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();
    scrollToSection(id);
  };

  document.addEventListener("click", onClick);
  window.addEventListener("hashchange", restoreHash);
  restoreHash();
  return () => {
    stopRestoring();
    preference.removeEventListener("change", syncMotion);
    document.removeEventListener("click", onClick);
    window.removeEventListener("hashchange", restoreHash);
    lenis?.destroy();
    lenis = null;
  };
};

/** Navigate without racing through every pinned scene; retain a shareable URL and keyboard focus. */
export const scrollToSection = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  stopRestoring();
  if (sectionFromHash(location.hash) !== id) history.pushState(null, "", "#" + encodeURIComponent(id));
  focusTarget(target);
  const immediate = reducedMotion() || isTooFarToGlide(target.getBoundingClientRect().top + NAV_OFFSET, window.innerHeight);
  moveTo(target, immediate);
  if (immediate) restoreHash();
};

export const scrollToEdge = (edge) => {
  if (edge === "top" && document.getElementById("home")) {
    scrollToSection("home");
    return;
  }
  const top = edge === "top" ? 0 : document.documentElement.scrollHeight;
  if (lenis) lenis.scrollTo(top, { immediate: reducedMotion() });
  else window.scrollTo({ top, behavior: reducedMotion() ? "instant" : "smooth" });
};
