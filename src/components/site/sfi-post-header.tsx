import Link from "next/link";
import { MusicTagline } from "@/components/site/music-tagline";
import type { SfiPost } from "@/lib/sfi-posts";
import { formatSfiHeaderDate, getSfiTagColor } from "@/lib/sfi-post-display";

export type SfiPostHeaderData = Pick<
  SfiPost,
  "title" | "subtitle" | "date" | "time" | "location" | "entry" | "music" | "tags"
>;

export function SfiPostHeader({
  post,
  href,
  large = false,
  className = "",
  titleSize = "text-lg",
  subtitleSize = "text-sm",
  card,
  journal,
  lead,
  note,
}: {
  post: SfiPostHeaderData;
  href?: string;
  large?: boolean;
  className?: string;
  // The linked title's size (a Tailwind text size); the journal's placards set it a step up.
  titleSize?: string;
  // The linked subtitle's size; the journal's placards set it a step up too.
  subtitleSize?: string;
  // The journal's placards and the posts themselves: the title and subtitle, then a last row with the tags, the music
  // just to their right, and the date, time, place and entry on one line on the right.
  card?: boolean;
  // The journal's own tag (sfi, venture): it leads the tag row (and is added if a post lacks it), so the tags say which
  // journal a post is from.
  journal?: string;
  // Boxes before the tags (a venture post's collections), and a line under the date (its trip).
  lead?: React.ReactNode;
  note?: React.ReactNode;
}) {
  const title = href ? (
    <Link href={href} className="sfi-post-title-link group block">
      <h3 className={`font-serif ${titleSize} font-normal leading-snug text-stone-900 transition-colors group-hover:text-olive group-focus-visible:text-olive dark:text-stone-100`}>
        {post.title}
      </h3>
      <p className={`mt-2 font-serif ${subtitleSize} italic leading-snug text-stone-500 transition-colors first-letter:lowercase group-hover:text-olive group-focus-visible:text-olive`}>
        {post.subtitle}
      </p>
    </Link>
  ) : (
    // One block, so the subtitle keeps close under the title wherever the header spaces its rows apart.
    <div>
      {large ? (
        <h1 className="font-serif text-2xl font-normal leading-tight text-stone-900 dark:text-stone-100 sm:text-3xl">{post.title}</h1>
      ) : (
        <h3 className="font-serif text-lg font-normal leading-snug text-stone-900 dark:text-stone-100">{post.title}</h3>
      )}
      <p className={`${large ? "mt-1" : "mt-2"} font-serif italic leading-6 text-stone-500 first-letter:lowercase ${large ? "text-base sm:text-lg" : "text-sm"}`}>
        {post.subtitle}
      </p>
    </div>
  );
  const when = (
    <time dateTime={`${post.date}T${post.time}`}>
      {formatSfiHeaderDate(post.date)} • {post.time}
    </time>
  );
  const tagList = journal ? [journal, ...post.tags.filter((tag) => tag !== journal)] : post.tags;
  const tags = (tagList.length > 0 || lead) && (
    <ul aria-label="post tags" className="flex flex-wrap gap-1.5">
      {lead}
      {tagList.map((tag) => (
        <li key={tag} className="tag-box" style={{ color: getSfiTagColor(tag) }}>
          {tag}
        </li>
      ))}
    </ul>
  );

  if (card) {
    // The last row's parts are placed by .post-card-foot in globals.css.
    return (
      <header className={`grid gap-y-4 ${className}`}>
        {title}
        <div className="post-card-foot">
          {tags && <div className="post-card-tags">{tags}</div>}
          <div className="post-card-music"><MusicTagline music={post.music} /></div>
          <p className="post-card-meta m-0 text-xs leading-6 text-stone-450">
            {when}{" "}• {post.location} • {post.entry}
            {note ? <span className="post-card-note">{note}</span> : null}
          </p>
        </div>
      </header>
    );
  }

  return (
    <header className={className}>
      {title}

      <div className="mt-2 space-y-2">
        <p className="text-xs leading-6 text-stone-450">
          {when}{" "}
          • {post.location} • {post.entry}
        </p>

        <MusicTagline music={post.music} />

        {tags}
      </div>
    </header>
  );
}
