import { SectionBanner, WithSideMenu } from "@/components/site/site-bars";
import { PageHeader, articleClass } from "@/components/site/site-content";

import { scienceLinks } from "@/data/navigation";

export function ScienceShell({
  title,
  subtitle,
  parentLinks,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  parentLinks?: string[][];
  children: React.ReactNode;
}) {
  return (
    <>
      <SectionBanner section="cognitive science" />
      <main className="flex-1">
      <div className="site-wrap py-11">
        {/* Science's titles and headings in creative's upright serif (the mono retired, November 2026). */}
        <WithSideMenu section="cognitive science" links={scienceLinks} back={parentLinks}>
        <article className={`${articleClass} headers-smooth`}>
          <PageHeader title={title} subtitle={subtitle} />
          <div className="page-body mt-8 space-y-5">{children}</div>
        </article>
        </WithSideMenu>
      </div>
      </main>
    </>
  );
}

export function ProjectShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <ScienceShell title={title} subtitle={subtitle} parentLinks={[["projects", "/cognitive-science/projects"], ["home", "/"]]}>
      {children}
    </ScienceShell>
  );
}

// A link that opens in a new tab (kept in its own file, re-exported here for the pages that import it from here).
export { ExternalLink } from "@/components/science/external-link";
