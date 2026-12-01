import type { Metadata } from "next";
import { PostPlacard } from "@/components/site/post-placard";
import { CreativeShell } from "@/components/site/site-content";
import { getAllSfiPosts } from "@/lib/sfi-posts";
import { getAllVentureEntries } from "@/lib/venture-entries";

export const metadata: Metadata = {
  title: "journal | creative",
  description: "Every entry from Scope for Imagination and Venture, newest first.",
  alternates: { canonical: "/creative/journal" },
};

// The journal: both journals' entries in one list, newest first, each on a placard (PostPlacard: its details on a sand
// tab, the journal's own tag, sfi or venture, leading its tags to say which journal, and its excerpt below) linking to
// its own page, with no introduction above it. Each journal keeps its own about page and index (creative › projects).
export default async function CreativeJournalPage() {
  const [sfi, venture] = await Promise.all([getAllSfiPosts(), getAllVentureEntries()]);
  const entries = [
    ...sfi.map((post) => ({ post, journal: "sfi" as const, href: `/scope-for-imagination/${post.entry}`, key: `sfi:${post.entry}` })),
    ...venture.map((post) => ({ post, journal: "venture" as const, href: `/venture/${post.slug}`, key: `venture:${post.slug}` })),
  ].sort((a, b) => `${b.post.date} ${b.post.time}`.localeCompare(`${a.post.date} ${a.post.time}`));

  return (
    <CreativeShell title="journal">
      {entries.length === 0 && <p className="not-prose py-6 font-serif text-sm italic text-stone-500">No entries yet.</p>}
      <div className="not-prose grid gap-6">
        {entries.map(({ post, journal, href, key }) => (
          <PostPlacard key={key} post={post} href={href} journal={journal} excerpt={post.excerpt} />
        ))}
      </div>
    </CreativeShell>
  );
}
