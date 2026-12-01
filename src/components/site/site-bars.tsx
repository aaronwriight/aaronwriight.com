"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type NavigationItem } from "@/data/navigation";
import { researchFocus } from "@/data/science";
import { photoPath } from "@/data/photography";
import { NavigationList } from "@/components/site/navigation-list";

// The site's navigation (November 2026): the top bar names the three worlds and contact (SiteNav, drawn in
// src/components/site-chrome.tsx), a world's pages run down a side panel on the left of its pages (WithSideMenu), a
// sand banner under the top bar says what the world is (SectionBanner), and the worlds sit again in the middle of every
// footer (FooterWorlds).

const within = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
const pathOf = (href: string) => href.split("#")[0];

const worlds = [
  { label: "science", href: "/cognitive-science", prefixes: ["/cognitive-science"] },
  { label: "photography", href: "/frame-it-wright-photography", prefixes: ["/frame-it-wright-photography"] },
  { label: "creative", href: "/creative", prefixes: ["/creative", "/venture", "/scope-for-imagination", "/literature", "/stories-and-guides", "/personal"] },
  { label: "contact", href: "/contact", prefixes: ["/contact"] },
];

// Every world's menus are in creative's upright serif (science's mono retired, November 2026).
const menuClass = "site-nav site-nav--smooth";

export function SiteNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Site" className={menuClass}>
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

// Which world a section belongs to (venture, scope for imagination and literature sit in creative).
const sectionWorlds: Record<string, string> = {
  "cognitive science": "science",
  "Frame It Wright Photography": "photography",
  "Frame it Wright Photography": "photography",
  creative: "creative",
  "scope for imagination": "creative",
  venture: "creative",
  literature: "creative",
  contact: "contact",
};

// The worlds, in the middle of the footer, the one you are in olive: on every page of the main site but the home page
// (whose bar already lists them), and in Frame it Wright's footer, where `here` says it is photography and the other
// worlds link back to aaronwriight.com (`base`).
export function FooterWorlds({ here, base = "" }: { here?: string; base?: string }) {
  const pathname = usePathname() ?? "";
  if (!here && pathname === "/") return null;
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

// A world's pages, as science and creative both have them, down the left of the page from its title's height (above
// the page on phones): the world's name, its pages (the branch you are in open, the page you are on in the world's
// colour), then the way back: the page one level up, if any, and home. The creative world's menu carries every
// project's own pages beneath it (creativeMenu in src/lib/creative-menu.ts). A matching space on the right keeps the
// page centred (.side-layout in globals.css).
export function WithSideMenu({ section, links, back = [], children }: {
  section: string;
  // The world's whole menu (the creative world's with each project's own pages beneath it: creativeMenu).
  links: NavigationItem[];
  back?: string[][];
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  if (links.length === 0) return <>{children}</>;
  const worldName = sectionWorlds[section] ?? section;
  const items = sidePages(links);
  const backLinks = [...back.filter(([, href]) => href !== "/"), ["home", "/"]];
  return (
    <div className="side-layout">
      <aside className="side-menu">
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
      <div className="side-page min-w-0">{children}</div>
      <div className="side-balance" aria-hidden="true" />
    </div>
  );
}

// The sand banner under the top bar, with no menu in it: one centred line saying what the world is (the top bar and
// the side menu already name it). Science's line is led by its program's name.
const banners: Record<string, { lead?: string; line: string }> = {
  science: { lead: `${researchFocus.name}:`, line: researchFocus.line },
  creative: { line: "writing, venture, and the in-between" },
  contact: { line: "my research, creative work, communities, or just a chat" },
};

export function SectionBanner({ section }: { section: string }) {
  const banner = banners[sectionWorlds[section] ?? section];
  if (!banner) return null;
  return (
    <div className="site-bar site-section-bar section-banner">
      <div className="site-wrap flex items-center justify-center py-4">
        <p className="section-banner-line m-0">
          {banner.lead && <span className="section-banner-lead">{banner.lead}</span>} {banner.line}
        </p>
      </div>
    </div>
  );
}
