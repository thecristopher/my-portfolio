import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import Resume from "./components/Resume";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Work from "./sections/Work";
import Skills from "./sections/Skills";
import GitHub from "./sections/GitHub";
import Contact from "./sections/Contact";
import { startSmoothScroll } from "./lib/smoothScroll";
import { followSystemTheme } from "./lib/theme";
import { useActiveSection } from "./hooks/useActiveSection";
import { usePageLinks } from "./api/navBarApi";
import { sectionIdFromUrl } from "./actions";

const Loader = lazy(() => import("./components/Loader"));
const QuickView = lazy(() => import("./components/QuickView"));

const SECTIONS = { home: Hero, about: About, work: Work, skills: Skills, github: GitHub, contact: Contact };

/** The portfolio paints immediately. The arcade intro is an optional replay. */
const Portfolio = () => {
  const [showIntro, setShowIntro] = useState(false);
  const links = usePageLinks();
  const sections = useMemo(
    () => links.map((link) => ({ id: sectionIdFromUrl(link.url), title: link.title })).filter((section) => SECTIONS[section.id]),
    [links]
  );
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections]);
  const activeSectionId = useActiveSection(sectionIds);

  useEffect(() => startSmoothScroll(), []);
  useEffect(() => followSystemTheme(), []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Nav sections={sections} activeId={activeSectionId} />
      <main>
        {sectionIds.map((id) => {
          const Section = SECTIONS[id];
          return <Section key={id} />;
        })}
      </main>
      <Footer onReplayIntro={() => setShowIntro(true)} />
      <Toast />
      <Resume />
      {showIntro && <Suspense fallback={null}><Loader onClose={() => setShowIntro(false)} /></Suspense>}
    </MotionConfig>
  );
};

const App = () => {
  const isQuickView = new URLSearchParams(window.location.search).get("view") === "quick";
  if (!isQuickView) return <Portfolio />;
  return (
    <MotionConfig reducedMotion="always">
      <Suspense fallback={<main className="mx-auto max-w-5xl px-4 py-16"><h1 className="text-3xl font-semibold">Cristopher Cervantes</h1><p className="mt-2 text-muted">Loading quick view…</p></main>}>
        <QuickView />
      </Suspense>
      <Toast />
      <Resume />
    </MotionConfig>
  );
};

export default App;
