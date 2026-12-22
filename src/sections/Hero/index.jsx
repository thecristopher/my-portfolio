import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import portrait from "../../assets/images/portrait.jpg";
import Magnetic from "../../components/Magnetic";
import { useScrollRange } from "../../hooks/useScrollRange";
import { useGetAboutQuery } from "../../api/aboutApi";
import { HERO_BEATS, headlineStory } from "./actions";
import Aurora from "./Aurora";
import Name from "./Name";
import Sunrise from "./Sunrise";
import { useLetterWeights } from "./useLetterWeights";

const FALLBACK = { role: "Engineering Manager & Tech Lead", story: "Nine years of shipping software from a beach town in Baja to people all over the world." };

// The title and two direct routes are available on the first frame.
const Title = ({ role, register, style, actionVisibility }) => (
  <motion.div style={style} className="absolute inset-x-0 top-[15svh] z-20 pointer-events-none flex flex-col items-center gap-3 px-4 text-center sm:top-[13svh] sm:gap-4">
    <p className="text-base font-medium text-muted sm:text-lg">{role}</p>
    <Name register={register} />
    <motion.div className="pointer-events-auto" style={{ visibility: actionVisibility }}>
      <Actions />
    </motion.div>
  </motion.div>
);

const Actions = ({ onPhoto = false }) => (
  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
    <Magnetic>
      <a href="#work" className={`group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] ${onPhoto ? "bg-stage-fg text-stage" : "bg-fg text-ink"}`}>
        See the work
        <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5" />
      </a>
    </Magnetic>
    <a href="#contact" className={`px-2 py-3 text-sm font-medium underline-offset-4 hover:underline ${onPhoto ? "text-glow" : "text-fg"}`}>
      Get in touch
    </a>
    {!onPhoto && <a href="?view=quick" className="px-2 py-3 text-sm font-medium text-fg underline underline-offset-4">Quick view</a>}
  </div>
);

// what the photo says once it fills the stage, laid over its darkest corner. on a phone that corner is his face, so a
// shade rises behind the words to keep them readable over it
const Caption = ({ about, story, style, showActions = true }) => (
  <motion.div
    style={style}
    className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-5 bg-gradient-to-t from-black/75 via-black/45 to-transparent p-6 pt-24 text-stage-fg sm:bg-none sm:p-10"
  >
    <p className="text-sm text-stage-fg/70">
      {about?.location ?? "Rosarito, Mexico"} · {about?.years_of_experience ?? 9}+ years shipping
    </p>
    <p className="max-w-xl text-[clamp(1.5rem,3.4vw,2.6rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">{story}</p>
    {showActions && <Actions onPhoto />}
  </motion.div>
);

// it can land over the portrait on a short screen, so it sits in a frosted chip that reads on the photo and the page alike
const ScrollCue = ({ style }) => (
  <motion.p style={style} className="absolute inset-x-0 bottom-6 z-20 flex justify-center text-muted" aria-hidden="true">
    <motion.span
      animate={{ y: [0, 6, 0] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      className="grid size-9 place-items-center rounded-full bg-[color-mix(in_oklab,var(--color-ink)_70%,transparent)] shadow-sm backdrop-blur"
    >
      <ArrowDown size={18} />
    </motion.span>
  </motion.p>
);

// the light in the photo follows the cursor, a warm lamp moving across the wall the way the real one lit the glasses
const followLamp = (event) => {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--lamp-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
  event.currentTarget.style.setProperty("--lamp-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
};

// the photo with its own shade, so the caption always reads over it, and the lamp moving over it
const Photo = ({ shadeStyle }) => (
  <div onPointerMove={followLamp} className="relative size-full">
    <img src={portrait} alt="Cristopher Cervantes" className="size-full object-cover" fetchPriority="high" />
    <div className="lamp-light pointer-events-none absolute inset-0" aria-hidden="true" />
    <motion.div style={shadeStyle} className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
  </div>
);

/** Anyone who asked for less movement gets the same story without the pinned stage. */
const StillHero = ({ about, role, story }) => (
  <section id="home" className="flex flex-col items-center gap-10 px-4 pt-28 pb-16 text-center">
    <h1 className="text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.9] font-semibold tracking-[-0.06em]">
      <span className="block text-base font-medium tracking-normal text-muted sm:text-lg">{role}</span>
      Cristopher <span className="text-sunset">Cervantes.</span>
    </h1>
    <Actions />
    <div className="relative aspect-square w-full max-w-xl overflow-hidden rounded-[2rem] bg-stage text-left">
      <Photo />
      <Caption about={about} story={story} showActions={false} />
    </div>
  </section>
);

/**
 * The opening scene, pinned while it plays: my name huge over the sea at dawn, the sun climbing out of the water and
 * the pier's lamps going out while the photo rises from below and grows until it owns the stage, the page around it
 * dimming into the green of the wall it was taken against, and the story landing on it.
 */
const Hero = () => {
  const { data: about } = useGetAboutQuery();
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { grow, title, caption, stage, sunrise } = HERO_BEATS;
  const sunriseProgress = useScrollRange(scrollYProgress, sunrise, [0, 1]);

  const photoScale = useScrollRange(scrollYProgress, grow, [0.5, 1]);
  const photoY = useScrollRange(scrollYProgress, grow, ["30svh", "0svh"]);
  const photoRadius = useScrollRange(scrollYProgress, grow, [48, 28]);
  const titleOpacity = useScrollRange(scrollYProgress, title, [1, 0]);
  const titleY = useScrollRange(scrollYProgress, title, [0, -80]);
  const titleBlur = useScrollRange(scrollYProgress, title, ["blur(0px)", "blur(12px)"]);
  // the green spreads out from behind the photo in a circle, so the page never passes through a muddy gray on the way
  const stageReveal = useScrollRange(scrollYProgress, stage, ["circle(0% at 50% 55%)", "circle(120% at 50% 55%)"]);
  const captionOpacity = useScrollRange(scrollYProgress, caption, [0, 1]);
  const captionY = useScrollRange(scrollYProgress, caption, [40, 0]);
  // the buttons only take clicks once they can be seen
  const captionVisibility = useTransform(captionOpacity, (opacity) => (opacity > 0.6 ? "visible" : "hidden"));
  const titleActionVisibility = useTransform(titleOpacity, (opacity) => (opacity > 0.6 ? "visible" : "hidden"));
  const letterWeights = useLetterWeights();
  const cueOpacity = useScrollRange(scrollYProgress, [0, 0.06], [1, 0]);
  const exitFade = useScrollRange(scrollYProgress, HERO_BEATS.exit, [0, 1]);

  const role = about?.role ?? FALLBACK.role;
  const story = headlineStory(about?.headline) || FALLBACK.story;

  if (prefersReducedMotion) return <StillHero about={about} role={role} story={story} />;

  return (
    <section id="home" ref={ref} className="relative h-[280svh]">
      <div className="sticky top-0 h-svh overflow-hidden" onPointerMove={letterWeights.onPointerMove} onPointerLeave={letterWeights.onPointerLeave}>
        <Aurora />
        <Sunrise progress={sunriseProgress} />
        <motion.div style={{ clipPath: stageReveal }} className="absolute inset-0 bg-stage" aria-hidden="true" />
        <Title role={role} register={letterWeights.register} actionVisibility={titleActionVisibility} style={{ opacity: titleOpacity, y: titleY, filter: titleBlur }} />
        <div className="absolute inset-0 z-10 grid place-items-center px-4 pt-14">
          <div>
            <motion.div
              style={{ scale: photoScale, y: photoY, borderRadius: photoRadius }}
              className="relative aspect-square w-[min(92vw,calc(100svh-6rem))] overflow-hidden bg-stage shadow-2xl"
            >
              <Photo shadeStyle={{ opacity: captionOpacity }} />
              <Caption about={about} story={story} style={{ opacity: captionOpacity, y: captionY, visibility: captionVisibility }} />
            </motion.div>
          </div>
        </div>
        <ScrollCue style={{ opacity: cueOpacity }} />
        {/* the green stage would leave on a hard edge against the page, most of all in light theme, so its bottom melts
            into the page color as the pin lets go */}
        <motion.div style={{ opacity: exitFade }} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[10svh] bg-gradient-to-b from-transparent to-ink" aria-hidden="true" />
      </div>
    </section>
  );
};

export default Hero;
