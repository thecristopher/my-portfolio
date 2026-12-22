import { lazy } from "react";
import DeferredScene from "../../components/DeferredScene";
import { AnimatePresence } from "framer-motion";
import SectionHeading, { Sunset } from "../../components/SectionHeading";
import { LoadError, SkeletonLines } from "../../components/Skeleton";
import { useGetProjectsQuery } from "../../api/projectsApi";
import { useGetCaseStudiesQuery } from "../../api/caseStudiesApi";
import { countUsing, splitFeatured } from "../../actions";
import { usePickedTech } from "../../lib/stackFilter";
import { FilterBar } from "./pieces";
import { careerSteps } from "./actions";
const Timeline = lazy(() => import("./Timeline"));
import Chapter from "./Chapter";
import EarlierRoles from "./EarlierRoles";

/** The career: every title on a timeline that walks forward as you scroll, then one chapter per company. */
const Work = () => {
  const { data: projects = [], isLoading, isError } = useGetProjectsQuery();
  const { data: caseStudies = [] } = useGetCaseStudiesQuery();
  const { featured, earlier } = splitFeatured(projects);
  const pickedTech = usePickedTech();
  const steps = careerSteps(projects);

  return (
    <section id="work" className="relative pt-28 sm:pt-40">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6">
        <SectionHeading
          eyebrow="Experience"
          title={
            <>
              Five companies. <Sunset>Nine years.</Sunset>
            </>
          }
          lead="Some down the street from home, some an ocean away. Every title I held is on the timeline below, then each company gets a chapter with its wins and the case studies behind them."
        />
        {isLoading && <SkeletonLines lines={5} />}
        {isError && projects.length === 0 && <LoadError what="the work history" />}
      </div>

      {steps.length > 0 && (
        <DeferredScene id="career-timeline"
          placeholder={
            <div aria-hidden="true"
              className="h-(--timeline-height) [--card:min(78vw,26rem)] sm:[--card:24rem] motion-reduce:h-[23rem]"
              style={{ "--timeline-height": `calc(100svh + max(0px, var(--card) * ${steps.length} + ${(steps.length - 1) * 24}px + 2 * max(1rem, calc((100vw - 72rem) / 2 + 1.5rem)) - 100vw) * 2.8)` }}>
              <div className="sticky top-0 grid h-svh place-items-center px-4 motion-reduce:h-full">
                <div className="h-48 w-full max-w-6xl rounded-3xl bg-mantle" />
              </div>
            </div>
          }
          unavailable={<ol className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:grid-cols-2">{steps.map((step) => <li key={step.key}><a className="text-accent underline" href={`#${step.targetId}`}>{step.title} · {step.subtitle}</a></li>)}</ol>}
        >
          <Timeline projects={projects} />
        </DeferredScene>
      )}

      {/* always in the flow at zero height, so the filter floats over the jobs instead of shoving them down */}
      <div className="sticky top-20 z-20 h-0">
        <AnimatePresence>{pickedTech && <FilterBar tech={pickedTech} matches={countUsing(projects, pickedTech)} total={projects.length} />}</AnimatePresence>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-28 px-4 sm:px-6">
        {featured.map((project, index) => (
          <Chapter
            key={project.title}
            project={project}
            index={index}
            pickedTech={pickedTech}
            studies={caseStudies.filter((study) => study.company === project.title)}
          />
        ))}
        {earlier.length > 0 && <EarlierRoles projects={earlier} pickedTech={pickedTech} caseStudies={caseStudies} />}
      </div>
    </section>
  );
};

export default Work;
