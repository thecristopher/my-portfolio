import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight, Download, Moon, Sun } from "lucide-react";
import { useGetAboutQuery } from "../../api/aboutApi";
import { useGetProjectsQuery } from "../../api/projectsApi";
import { useGetCaseStudiesQuery } from "../../api/caseStudiesApi";
import { useGetContactQuery } from "../../api/contactApi";
import { buildResume } from "../../lib/resume/buildResume";
import { exportResume } from "../../lib/resume/exportResume";
import { followSystemTheme, otherTheme, setTheme, useTheme } from "../../lib/theme";
import { slugify } from "../../actions";

const sectionLink = (company) => `/#work-${slugify(company)}`;

const QuickView = () => {
  const { data: about } = useGetAboutQuery();
  const { data: projects = [] } = useGetProjectsQuery();
  const { data: caseStudies = [] } = useGetCaseStudiesQuery();
  const { data: contact } = useGetContactQuery();
  const { summary, experience, links, expertise } = buildResume({ about, projects, caseStudies, contact });
  const theme = useTheme();
  useEffect(() => followSystemTheme(), []);
  const nextTheme = otherTheme(theme);

  return (
    <div className="min-h-svh bg-ink">
      <header className="border-b border-line">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6" aria-label="Quick view">
          <a href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-accent">
            <ArrowLeft size={16} aria-hidden="true" /> Full portfolio
          </a>
          <div className="flex items-center gap-2">
            <button type="button" aria-label={`Switch to ${nextTheme} mode`} onClick={() => setTheme(nextTheme)} className="grid size-11 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg">
              {theme === "dark" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
            </button>
            <button type="button" onClick={exportResume} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-4 text-sm font-semibold text-ink">
              Résumé <Download size={15} aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]">
        <div className="flex min-w-0 flex-col gap-7 lg:sticky lg:top-8 lg:self-start">
          <div>
            <p className="mb-3 text-sm font-semibold text-accent">{about?.role ?? "Engineering Manager & Tech Lead"}</p>
            <h1 className="text-[clamp(2.8rem,7vw,4.4rem)] leading-[0.98] font-semibold tracking-[-0.055em]">
              Cristopher <span className="text-sunset">Cervantes.</span>
            </h1>
            <p className="mt-4 text-sm font-medium text-muted">
              {about?.location ?? "Rosarito, Mexico"}{about?.years_of_experience && ` · ${about.years_of_experience}+ years of experience`}
            </p>
          </div>
          {summary && <p className="text-base leading-relaxed text-pretty">{summary}</p>}
          {about?.main_stack?.length > 0 && (
            <section aria-labelledby="quick-stack">
              <h2 id="quick-stack" className="mb-3 text-sm font-semibold">Core stack</h2>
              <ul className="flex flex-wrap gap-2">
                {about.main_stack.map((tool) => <li key={tool} className="rounded-full border border-line bg-panel px-3 py-1.5 text-sm">{tool}</li>)}
              </ul>
            </section>
          )}
          {expertise.length > 0 && (
            <section aria-labelledby="quick-expertise">
              <h2 id="quick-expertise" className="mb-2 text-sm font-semibold">Leadership & expertise</h2>
              <p className="text-sm leading-relaxed text-muted">{expertise.join(" · ")}</p>
            </section>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {contact?.mailto && <a href={contact.mailto} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-ink">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>}
            {links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline">{link.label.split("/")[0]} <ArrowUpRight size={13} aria-hidden="true" /></a>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-9">
          <section aria-labelledby="quick-experience">
            <h2 id="quick-experience" className="mb-5 text-2xl font-semibold tracking-tight">Experience</h2>
            <ol className="flex flex-col gap-3">
              {experience.map((role) => (
                <li key={role.company} className="card rounded-2xl p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-lg font-semibold tracking-tight">{role.company}</h3>
                    {role.dates && <span className="text-xs text-muted">{role.dates}</span>}
                  </div>
                  {role.title && <p className="mt-1 text-sm font-medium text-muted">{role.title}</p>}
                  <p className="mt-3 text-sm leading-relaxed">{role.summary}</p>
                  <a href={sectionLink(role.company)} className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-accent">Full experience <ArrowUpRight size={14} aria-hidden="true" /></a>
                </li>
              ))}
            </ol>
          </section>

          {caseStudies.length > 0 && (
            <section aria-labelledby="quick-studies">
              <h2 id="quick-studies" className="mb-5 text-2xl font-semibold tracking-tight">Recent case studies</h2>
              <ul className="grid gap-3">
                {caseStudies.slice(0, 3).map((study) => (
                  <li key={study.slug} className="card rounded-2xl p-5">
                    <p className="text-xs font-medium text-muted">{study.company}</p>
                    <h3 className="mt-1 text-lg font-semibold">{study.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed">{study.summary}</p>
                    <a href={`/#project-${study.slug}`} className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-accent">Read the case study <ArrowUpRight size={14} aria-hidden="true" /></a>
                  </li>
                ))}
              </ul>
              <a href="/#work" className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent underline-offset-4 hover:underline">See all work <ArrowUpRight size={14} aria-hidden="true" /></a>
            </section>
          )}
        </div>
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">© {new Date().getFullYear()} Cristopher Cervantes</footer>
    </div>
  );
};

export default QuickView;
