import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import snapshot from "../../data/snapshot.json";
import { slugify } from "../../actions";
import QuickView from ".";

vi.mock("../../api/aboutApi", async () => {
  const { default: saved } = await import("../../data/snapshot.json");
  return { useGetAboutQuery: () => ({ data: saved.getAbout }) };
});
vi.mock("../../api/projectsApi", async () => {
  const { default: saved } = await import("../../data/snapshot.json");
  return { useGetProjectsQuery: () => ({ data: saved.getProjects }) };
});
vi.mock("../../api/caseStudiesApi", async () => {
  const { default: saved } = await import("../../data/snapshot.json");
  return { useGetCaseStudiesQuery: () => ({ data: saved.getCaseStudies }) };
});
vi.mock("../../api/contactApi", async () => {
  const { default: saved } = await import("../../data/snapshot.json");
  return { useGetContactQuery: () => ({ data: saved.getContact }) };
});
vi.mock("../../lib/resume/exportResume", () => ({ exportResume: vi.fn() }));
vi.mock("../../lib/theme", () => ({
  useTheme: () => "light",
  otherTheme: () => "dark",
  setTheme: vi.fn(),
  followSystemTheme: vi.fn(),
}));

describe("QuickView", () => {
  const html = renderToStaticMarkup(<QuickView />);

  it("shows the saved profile, every employer and the core stack", () => {
    expect(html).toContain(renderToStaticMarkup(<>{snapshot.getAbout.summary}</>));
    snapshot.getProjects.forEach((project) => {
      expect(html).toContain(renderToStaticMarkup(<>{project.title}</>));
      expect(html).toContain(`href="/#work-${slugify(project.title)}"`);
    });
    snapshot.getAbout.main_stack.forEach((tool) => expect(html).toContain(tool));
  });

  it("links the three latest case studies back to the full portfolio", () => {
    snapshot.getCaseStudies.slice(0, 3).forEach((study) => expect(html).toContain(`href="/#project-${study.slug}"`));
    snapshot.getCaseStudies.slice(3).forEach((study) => expect(html).not.toContain(`href="/#project-${study.slug}"`));
    expect(html).toContain('href="/"');
    expect(html).toContain(snapshot.getContact.mailto);
    expect(html).toContain("Résumé");
  });
});
