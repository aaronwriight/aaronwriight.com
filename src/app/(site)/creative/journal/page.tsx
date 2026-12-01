import type { Metadata } from "next";
import { PostPlacard } from "@/components/site/post-placard";
import { SfiPostHeader } from "@/components/site/sfi-post-header";
import { CreativeShell } from "@/components/site/site-content";
import { getAllSfiPosts } from "@/lib/sfi-posts";
import { getAllVentureEntries } from "@/lib/venture-entries";
import { journalPlacardLayout, journalPlacards } from "@/lib/voice-trial";

export const metadata: Metadata = {
  title: "journal | creative",
  description: "Every entry from Scope for Imagination and Venture, newest first.",
  alternates: { canonical: "/creative/journal" },
};

// The journal: both journals' entries in one list, newest first, each marked with its journal and linking to its
// own page, with no introduction above it. Each journal keeps its own about page and index (creative › projects). On
// trial (journalPlacards): each entry on a placard the column's full width, like the project placards without their
// picture, its details and a larger excerpt laid out by journalPlacardLayout ("split" is its own placard: .journal-card
// in globals.css, the journal's own tag, sfi or venture, leading its tags to say which journal); the title is the link
// (the music line has a link of its own), and the placard lifts when it is pointed at.
// The placard's layout and the excerpt's place in it, by journalPlacardLayout (src/lib/voice-trial.ts).
const placardLayouts: Record<string, { card: string; excerpt: string }> = {
  pull: {
    card: "grid gap-x-10 gap-y-5 md:grid-cols-2 md:items-end",
    excerpt: "border-stone-300/70 dark:border-stone-700 md:border-l md:pl-8",
  },
  top: {
    card: "grid gap-x-10 gap-y-5 md:grid-cols-2 md:items-start",
    excerpt: "border-stone-300/70 dark:border-stone-700 md:mt-7 md:border-l md:pl-8",
  },
  stacked: {
    card: "grid gap-5",
    excerpt: "max-w-3xl border-t border-stone-300/70 pt-5 dark:border-stone-700",
  },
};

export default async function CreativeJournalPage() {
  const [sfi, venture] = await Promise.all([getAllSfiPosts(), getAllVentureEntries()]);
  const entries = [
    ...sfi.map((post) => ({ post, journal: "scope for imagination", href: `/scope-for-imagination/${post.entry}`, key: `sfi:${post.entry}` })),
    ...venture.map((post) => ({ post, journal: "venture", href: `/venture/${post.slug}`, key: `venture:${post.slug}` })),
  ].sort((a, b) => `${b.post.date} ${b.post.time}`.localeCompare(`${a.post.date} ${a.post.time}`));

  return (
    <CreativeShell title="journal">
      {entries.length === 0 && <p className="not-prose py-6 font-serif text-sm italic text-stone-500">No entries yet.</p>}
      {journalPlacards && journalPlacardLayout === "split" ? (
        <div className="not-prose grid gap-6">
          {entries.map(({ post, journal, href, key }) => (
            <PostPlacard key={key} post={post} href={href} journal={journal === "venture" ? "venture" : "sfi"} excerpt={post.excerpt} />
          ))}
        </div>
      ) : journalPlacards ? (
        <div className="not-prose grid gap-6">
          {entries.map(({ post, journal, href, key }) => (
            <article key={key} className={`journal-placard print-placard p-6 sm:p-7 ${placardLayouts[journalPlacardLayout].card}`}>
              <div className="grid gap-2">
                <span className="font-mono text-[0.65rem] tracking-[0.12em] text-stone-500">{journal}</span>
                <SfiPostHeader post={post} href={href} titleSize="text-xl sm:text-[1.4rem]" />
              </div>
              {post.excerpt ? (
                <p className={`m-0 font-serif text-[1.05rem] italic leading-7 text-stone-600 dark:text-stone-400 ${placardLayouts[journalPlacardLayout].excerpt}`}>{post.excerpt}</p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
      <div className="not-prose">
        {entries.map(({ post, journal, href, key }) => (
          <article key={key} className="grid gap-x-10 gap-y-4 border-b border-stone-300 py-6 dark:border-stone-700 md:grid-cols-[minmax(0,1.1fr)_minmax(13rem,0.9fr)] md:items-end">
            <div className="grid gap-2">
              <span className="font-mono text-[0.65rem] tracking-[0.12em] text-stone-500">{journal}</span>
              <SfiPostHeader post={post} href={href} />
            </div>
            {post.excerpt ? (
              <p className="m-0 max-w-sm font-serif text-xs italic leading-5 text-stone-450 md:justify-self-end">{post.excerpt}</p>
            ) : null}
          </article>
        ))}
      </div>
      )}
    </CreativeShell>
  );
}
