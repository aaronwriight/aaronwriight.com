import type { Metadata } from "next";
import { JournalShell } from "@/components/site/site-content";
import { getAllSfiPosts, getSfiYears } from "@/lib/sfi-posts";

export const metadata: Metadata = {
  title: "about | scope for imagination",
  description: "About Scope for Imagination, coming soon.",
  alternates: { canonical: "/scope-for-imagination/about" },
};

// Scope for Imagination's own about page (as Venture has one): coming soon. The journal's home page
// (/scope-for-imagination) keeps its line and the latest post.
export default async function ScopeForImaginationAboutPage() {
  const years = getSfiYears(await getAllSfiPosts());

  return (
    <JournalShell title="about" subtitle="coming soon" years={years.length > 0 ? years : [new Date().getFullYear()]}>
      {null}
    </JournalShell>
  );
}
