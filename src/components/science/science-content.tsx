import { SectionBanner, WithSideMenu } from "@/components/site/site-bars";
import { PageHeader, articleClass } from "@/components/site/site-content";
import { smoothMenusTrial } from "@/lib/voice-trial";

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
        <article className={smoothMenusTrial ? `${articleClass} headers-smooth` : articleClass}>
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

// A topic that opens to say more: its name and question, then the details. Large sets the question on its own line in
// display type, under the name.
export function TopicDetails({
  title,
  question,
  large = false,
  children,
}: {
  title: string;
  question: string;
  large?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details>
      <summary className="group cursor-pointer list-none">
        {large ? (
          <>
            <strong className="research-label block font-bold text-olive">{title}</strong>
            <span className="research-subquestion mt-1 block group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{question}</span>
          </>
        ) : (
          <>
            <strong className="font-bold">{title}</strong>{" "}
            <em className="text-stone-400">|</em>{" "}
            <span className="text-olive group-hover:underline">
              <em>{question}</em>
            </span>
          </>
        )}
      </summary>
      <div className="mt-3 pl-5">{children}</div>
    </details>
  );
}

// A link that opens in a new tab (kept in its own file, re-exported here for the pages that import it from here).
export { ExternalLink } from "@/components/science/external-link";
