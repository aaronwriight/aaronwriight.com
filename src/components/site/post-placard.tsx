import { SfiPostHeader, type SfiPostHeaderData } from "@/components/site/sfi-post-header";

// A journal post on a placard (.journal-card in globals.css): its details on a sand tab across the top (the title and
// subtitle, then one row of tags, led by the journal's own, the music, and the date on the right) and its excerpt
// below on the research placards' warm-stone surface. The title is the link (the music line has a link of its own),
// and the placard lifts when it is pointed at. "compact" (the Scope for Imagination index) sets it shorter: tighter
// padding, the title and subtitle a size down, the excerpt held to two lines.
export function PostPlacard({
  post,
  href,
  journal,
  excerpt,
  compact = false,
}: {
  post: SfiPostHeaderData;
  href: string;
  journal: "sfi" | "venture";
  excerpt?: string;
  compact?: boolean;
}) {
  return (
    <article className="journal-card" data-compact={compact || undefined}>
      <div className="journal-card-head">
        <SfiPostHeader
          post={post}
          href={href}
          titleSize={compact ? "text-xl" : "text-2xl sm:text-[1.7rem]"}
          subtitleSize={compact ? "text-base" : "text-base sm:text-lg"}
          card
          journal={journal}
        />
      </div>
      {excerpt ? <p className="journal-card-teaser">{excerpt}</p> : null}
    </article>
  );
}
