import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { postPanel } from "@/lib/voice-trial";
import { SfiPostHeader } from "@/components/site/sfi-post-header";
import { VentureShell } from "@/components/site/site-content";
import { getAllVentureEntries, getVentureEntry } from "@/lib/venture-entries";

const collectionLabels = {
  "northeast-115": "northeast 115",
  "national-parks": "national parks",
  travels: "travels",
};

function formatCollection(collection: string): string {
  return collectionLabels[collection as keyof typeof collectionLabels] ?? collection.replaceAll("-", " ");
}

export async function generateStaticParams() {
  const entries = await getAllVentureEntries();
  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getVentureEntry(slug);
  if (!entry) return {};

  return {
    title: `${entry.title}: ${entry.subtitle} | venture`,
    description: entry.excerpt,
  };
}

export default async function VentureEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getVentureEntry(slug);
  if (!entry) notFound();

  return (
    <VentureShell title={entry.subtitle} showTitle={false} backLink={["index", "/venture/index"]}>
      {/* The post at a reading width, centred, on its own sand panel or straight on the page (postPanel). */}
      <div className={`${postPanel ? "reading-panel " : ""}mx-auto w-full max-w-3xl`}>
        <div className="not-prose">
          {/* Laid out as on the journal's placards: the title and subtitle, then the collections and tags (venture
              first), the music, and the date with the trip under it, in one row; the excerpt below. */}
          <div className="border-b border-stone-300 pb-7 dark:border-stone-700">
            <SfiPostHeader
              post={entry}
              large
              card
              journal="venture"
              lead={entry.collections.map((collection) => (
                <li key={`collection:${collection}`} className="tag-box text-olive">
                  {formatCollection(collection)}
                </li>
              ))}
              note={<>trip: {entry.trip ?? "to add"}</>}
            />
            <p className="mt-4 font-serif text-sm italic leading-6 text-stone-450">{entry.excerpt}</p>
          </div>
        </div>

        <div
          className="entry-body prose prose-stone mt-10 max-w-none font-serif text-sm leading-7 dark:prose-invert prose-headings:font-serif prose-a:text-olive prose-img:my-10 prose-img:w-full"
          dangerouslySetInnerHTML={{ __html: entry.bodyHtml }}
        />
      </div>
    </VentureShell>
  );
}
