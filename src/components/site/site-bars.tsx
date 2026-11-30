"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo/logo";
import { HomeLink } from "@/components/site/home-link";
import { sectionLinks, type NavigationItem } from "@/data/navigation";
import { centralQuestion, researchFocus } from "@/data/science";
import { photoPath } from "@/data/photography";
import { NavigationList } from "@/components/site/navigation-list";
import { oneBarStyle, oneBarTrial, sectionBanner, sectionBannerTone, sidePanel, smoothMenusTrial } from "@/lib/voice-trial";

// The top bars (November 2026), after Frame it Wright Photography's: the site bar names the three worlds and contact,
// and each section adds a bar of its own with its pages, sub-pages as drop-downs. They replace the side menu.

const within = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
const pathOf = (href: string) => href.split("#")[0];

const worlds = [
  { label: "science", href: "/cognitive-science", prefixes: ["/cognitive-science"] },
  { label: "photography", href: "/frame-it-wright-photography", prefixes: ["/frame-it-wright-photography"] },
  { label: "creative", href: "/creative", prefixes: ["/creative", "/venture", "/scope-for-imagination", "/literature", "/stories-and-guides", "/personal"] },
  { label: "contact", href: "/contact", prefixes: ["/contact"] },
];

// Trial (src/lib/voice-trial.ts): the creative world's menus in the serif italic, the rest in the mono. The home page's
// site menu takes the serif italic too, to match the front door's own serif.
const creativePrefixes = worlds.find((world) => world.label === "creative")?.prefixes ?? [];
const isCreative = (pathname: string) => creativePrefixes.some((prefix) => within(pathname, prefix));
// Every world's menus are now in creative's upright serif (science's mono retired, November 2026).
const menuClass = (_pathname: string) => (smoothMenusTrial ? "site-nav site-nav--smooth" : "site-nav");
// The section bar's breadcrumbs follow its menu: serif italic in the creative world, mono everywhere else.
const crumbVoice = (pathname: string) => (smoothMenusTrial ? (isCreative(pathname) ? "smooth" : "mono") : undefined);

export function SiteNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Site" className={menuClass(pathname)}>
      <ul>
        {worlds.map(({ label, href, prefixes }) => (
          <li key={href}>
            <Link href={href} data-world={label} aria-current={prefixes.some((prefix) => within(pathname, prefix)) ? "page" : undefined}>{label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// A page of the section is current when it is this page, or (for pages other than the section's home) when this page
// sits under it; an item with sub-pages is current when one of them is.
function isCurrent(item: NavigationItem, pathname: string, sectionHref: string): boolean {
  const path = pathOf(item.href);
  if (pathname === path) return true;
  if (path !== sectionHref && within(pathname, path)) return true;
  return (item.children ?? []).some((child) => isCurrent(child, pathname, sectionHref));
}

// A drop-down lists a page's sub-pages only; links to blocks within the page itself (#research-overview, the
// resources page's sections) stay off it.
const pages = (item: NavigationItem) => (item.children ?? []).filter((child) => !child.href.includes("#"));

export function SectionBar({
  section,
  href,
  links,
  parent,
  trail,
  current,
}: {
  section: string;
  href: string;
  links: NavigationItem[];
  parent?: [string, string];
  trail?: [string, string];
  current?: string;
}) {
  const pathname = usePathname() ?? "";
  if (oneBarTrial) return <OneBar section={section} href={href} links={links} />;
  // The page you are on ends the path, unless it is the section's own page (its name already says so) or the page
  // one level up already has its name.
  // An "about" page is the section's own page, so it shows the section's name alone.
  const here = current && current !== "about" && pathname !== href && current !== trail?.[0] && current !== section ? current : undefined;
  return (
    <div className="site-bar site-section-bar" data-voice={crumbVoice(pathname)}>
      <div className="site-wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 py-4">
        <p className="site-section-name m-0">
          {parent && (
            <>
              <Link href={parent[1]} className="site-crumb">{parent[0]}</Link>
              <span className="site-crumb-rule" aria-hidden="true">/</span>
            </>
          )}
          {/* The page you are on is the large italic; everything before it is a small crumb. */}
          <Link href={href} className={here ? "site-crumb" : undefined}>{section}</Link>
          {trail && (
            <>
              <span className="site-crumb-rule" aria-hidden="true">/</span>
              <Link href={trail[1]} className="site-crumb">{trail[0]}</Link>
            </>
          )}
          {here && (
            <>
              <span className="site-crumb-rule" aria-hidden="true">/</span>
              <span className="site-crumb-current" aria-current="page">{here}</span>
            </>
          )}
        </p>
        {links.length > 0 && <SectionNav section={section} href={href} links={links} />}
      </div>
    </div>
  );
}

// A section's pages, sub-pages as drop-downs, with links after a dot (the one bar adds contact there).
function SectionNav({ section, href, links, after = [] }: { section: string; href: string; links: NavigationItem[]; after?: NavigationItem[] }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label={`${section} pages`} className={menuClass(pathname)}>
      <ul>
        {links.map((item) => (
          <li key={item.href} className={pages(item).length ? "site-nav-item has-drop" : "site-nav-item"}>
            <Link href={item.href} aria-current={isCurrent(item, pathname, href) ? "page" : undefined}>
              {item.label}
              {pages(item).length ? <span className="site-nav-caret" aria-hidden="true">▾</span> : null}
            </Link>
            {pages(item).length ? (
              <ul className="site-nav-drop">
                {pages(item).map((child) => (
                  <li key={child.href}>
                    <Link href={child.href} aria-current={pathname === pathOf(child.href) && !child.href.includes("#") ? "page" : undefined}>{child.label}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
        {after.length > 0 && links.length > 0 && <li className="one-bar-dot" aria-hidden="true">·</li>}
        {after.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={within(pathname, item.href) ? "page" : undefined}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Which world a section belongs to, and the smaller section within it, if any (venture sits in creative).
const sectionWorlds: Record<string, { world: string; sub?: boolean }> = {
  "cognitive science": { world: "science" },
  "Frame It Wright Photography": { world: "photography" },
  "Frame it Wright Photography": { world: "photography" },
  creative: { world: "creative" },
  "scope for imagination": { world: "creative", sub: true },
  venture: { world: "creative", sub: true },
  literature: { world: "creative", sub: true },
  contact: { world: "contact" },
};

// The mark, the name and the tagline, as on the home page; the name goes home. No path beside it.
function NameBlock() {
  return (
    <div className="flex items-center gap-3">
      <Logo className="block w-12 shrink-0 md:w-14" />
      <HomeLink className="flex flex-col leading-none hover:no-underline">
        <span className="font-serif text-base lowercase tracking-widest text-stone-900 dark:text-stone-100">aaron wright</span>
        <span className="mt-1.5 font-serif text-xs lowercase tracking-wider text-stone-500">cognitive scientist, photographer, artist</span>
      </HomeLink>
    </div>
  );
}

// Trial (oneBarTrial and oneBarStyle in src/lib/voice-trial.ts): one top bar, the mark and name on the left exactly as
// on the home page.
//   "pages": the section's pages, then contact, on the right. (With either, the worlds also sit in the middle of the
//     footer: FooterWorlds.)
//   "side": the home page's bar on every page (the worlds, top right), and the section's pages in a menu down the left
//     or right of the page (WithSideMenu).
//   "path": the first trial, the name as a path ("aaron wright / science ▾").
// A page with the one bar hides the site's own bar (.one-bar in globals.css).
function OneBar({ section, href, links }: { section: string; href: string; links: NavigationItem[] }) {
  const { world: worldName, sub } = sectionWorlds[section] ?? { world: section };
  const contact = worldName === "contact" ? [] : [{ label: "contact", href: "/contact" }];
  if (oneBarStyle === "side") return <SectionBanner section={section} />;
  if (oneBarStyle === "path") return <PathBar section={section} href={href} links={links} worldName={worldName} sub={sub} contact={contact} />;
  return (
    <header className="site-bar one-bar">
      <div className="site-wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <NameBlock />
        {(links.length > 0 || contact.length > 0) && <SectionNav section={section} href={href} links={links} after={contact} />}
      </div>
    </header>
  );
}

// The worlds, in the middle of the footer, the one you are in olive: on every page of the main site but the home page
// (whose bar already lists them), and in Frame it Wright's footer, where `here` says it is photography and the other
// worlds link back to aaronwriight.com (`base`).
export function FooterWorlds({ here, base = "" }: { here?: string; base?: string }) {
  const pathname = usePathname() ?? "";
  if (!oneBarTrial || (!here && pathname === "/")) return null;
  return (
    <nav aria-label="Worlds" className="footer-worlds">
      {worlds.filter(({ label }) => label !== "contact").map(({ label, href, prefixes }, index) => {
        const current = here ? label === here : prefixes.some((prefix) => within(pathname, prefix));
        return (
          <span key={href}>
            {index > 0 && <span className="footer-worlds-rule" aria-hidden="true">|</span>}
            {here && label === here
              ? <Link href={photoPath()} data-world={label} aria-current="page">{label}</Link>
              : base
                ? <a href={`${base}${href}`} data-world={label}>{label}</a>
                : <Link href={href} data-world={label} aria-current={current ? "page" : undefined}>{label}</Link>}
          </span>
        );
      })}
    </nav>
  );
}

// The side menu, like the drop-downs, lists sub-pages only: a page's own sections (about's research overview and
// timeline, resources' bins, inspirations' groups) are reached on the page, so their page gets no › of its own.
const sidePages = (items: NavigationItem[]): NavigationItem[] =>
  items.map(({ children, ...item }) => {
    const kept = sidePages((children ?? []).filter((child) => !child.href.includes("#")));
    return kept.length ? { ...item, children: kept } : item;
  });

// The page in the side menu you are on: the deepest of its pages whose address this one is, or sits under (an entry
// under its journal, a trail under northeast 115).
function currentIn(items: NavigationItem[], pathname: string): string | undefined {
  let best: string | undefined;
  const walk = (list: NavigationItem[]) => list.forEach((item) => {
    const path = pathOf(item.href);
    if (within(pathname, path) && (!best || path.length > best.length)) best = path;
    walk(item.children ?? []);
  });
  walk(items);
  return best;
}

// "side": the page beside a menu of its world's pages, down the left or right (sidePanel; above the page on phones), as
// science and creative both have it: the world's name, its pages (the branch you are in open, the page you are on in
// olive), then the way back: the page one level up, if any, and home. A smaller section in the creative world
// (venture, scope for imagination) sits in the creative menu under its project, its own pages under it.
export function WithSideMenu({ section, home, links, back = [], children }: {
  section: string;
  home?: string;
  links: NavigationItem[];
  back?: string[][];
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  if (!oneBarTrial || oneBarStyle !== "side" || links.length === 0) return <>{children}</>;
  const { world: worldName, sub } = sectionWorlds[section] ?? { world: section };
  const items = sidePages(sub ? inCreative(home, links) : links);
  const backLinks = [...back.filter(([, href]) => href !== "/"), ["home", "/"]];
  return (
    <div className="side-layout" data-side={sidePanel}>
      <div className="min-w-0">{children}</div>
      <aside className="side-menu" data-voice="smooth">
        <p className="side-menu-name">{worldName}</p>
        <nav aria-label={`${worldName} pages`}>
          <NavigationList items={items} current={currentIn(items, pathname)} />
        </nav>
        <nav aria-label="Back" className="side-menu-back">
          {backLinks.map(([label, href]) => (
            <Link key={href} href={href}><span aria-hidden="true">← </span>{label}</Link>
          ))}
        </nav>
      </aside>
    </div>
  );
}

// The creative menu with a smaller section's pages under its project (venture under projects › venture). A section
// with no project of its own name (literature) gets the creative menu as it is.
function inCreative(home: string | undefined, links: NavigationItem[]): NavigationItem[] {
  return sectionLinks.creative.map((item) =>
    item.children
      ? { ...item, children: item.children.map((child) => (home && pathOf(child.href) === home ? { ...child, children: links.filter((link) => pathOf(link.href) !== home) } : child)) }
      : item,
  );
}

// The sand banner under the top bar, back on science's and creative's pages without a menu in it (sectionBanner in
// src/lib/voice-trial.ts): "line" puts the world's name on the left and a line about it on the right (science's led by its program's name); "quote" centres
// a quote (science's central question; creative's Anne of Green Gables, whole).
const banners: Record<string, { name: string; lead?: string; line: string; quote: string; source?: string }> = {
  science: { name: "science", lead: `${researchFocus.name}:`, line: researchFocus.line, quote: centralQuestion },
  creative: {
    name: "creative",
    line: "writing, venture, and the in-between",
    quote:
      "Well, that is one of the things to find out sometime. Isn’t it splendid to think of all the things there are to find out about? It just makes me feel glad to be alive - it’s such an interesting world. It wouldn’t be half so interesting if we know all about everything, would it? There’d be no scope for imagination then, would there?",
    source: "Anne of Green Gables, L. M. Montgomery",
  },
};

export function SectionBanner({ section }: { section: string }) {
  const { world } = sectionWorlds[section] ?? { world: section };
  const banner = banners[world];
  if (sectionBanner === "off" || !banner) return null;
  return (
    <div className="site-bar site-section-bar section-banner" data-banner={sectionBanner} data-tone={sectionBannerTone}>
      {sectionBanner === "line" ? (
        <div className="site-wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-4">
          <p className="section-banner-name m-0">{banner.name}</p>
          <p className="section-banner-line m-0">
            {banner.lead && <span className="section-banner-lead">{banner.lead}</span>} {banner.line}
          </p>
        </div>
      ) : (
        <figure className="site-wrap m-0 grid justify-items-center gap-1.5 py-4 text-center">
          <blockquote className="section-banner-quote m-0">
            {banner.quote.split("scope for imagination").map((part, index) => (index ? [<b key={index}>scope for imagination</b>, part] : part))}
          </blockquote>
          {banner.source && <figcaption className="section-banner-source">- {banner.source}</figcaption>}
        </figure>
      )}
    </div>
  );
}


function PathBar({ section, href, links, worldName, sub, contact }: {
  section: string; href: string; links: NavigationItem[]; worldName: string; sub?: boolean; contact: NavigationItem[];
}) {
  const world = worlds.find(({ label }) => label === worldName);
  const others = worlds.filter(({ label }) => label !== worldName);
  return (
    <header className="site-bar one-bar">
      <div className="site-wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="block w-12 shrink-0 md:w-14" />
          <div className="flex min-w-0 flex-col leading-none">
            <p className="one-bar-path m-0">
              <HomeLink className="hover:no-underline">aaron wright</HomeLink>
              <span className="one-bar-rule" aria-hidden="true">/</span>
              <span className="site-nav-item has-drop one-bar-world">
                <Link href={world?.href ?? href}>{worldName}<span className="site-nav-caret" aria-hidden="true">▾</span></Link>
                <ul className="site-nav-drop" aria-label="Other worlds">
                  {others.map((other) => (
                    <li key={other.href}><Link href={other.href}>{other.label}</Link></li>
                  ))}
                </ul>
              </span>
              {sub && (
                <>
                  <span className="one-bar-rule" aria-hidden="true">/</span>
                  <Link href={href}>{section}</Link>
                </>
              )}
            </p>
            <span className="mt-1.5 font-serif text-xs lowercase tracking-wider text-stone-500">cognitive scientist, photographer, artist</span>
          </div>
        </div>
        {(links.length > 0 || contact.length > 0) && <SectionNav section={section} href={href} links={links} after={contact} />}
      </div>
    </header>
  );
}
