"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import { type NavigationItem } from "@/data/navigation";
import { researchFocus } from "@/data/science";
import { photoPath } from "@/data/photography";
import { NavigationList } from "@/components/site/navigation-list";
import { drawerShape, sectionBanner, sideMenu, smoothMenusTrial } from "@/lib/voice-trial";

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
const menuClass = smoothMenusTrial ? "site-nav site-nav--smooth" : "site-nav";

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

// A world's pages, as science and creative both have them: the world's name, its pages (the branch you are in open, the
// page you are on in the world's colour), then the way back: the page one level up, if any, and home. A smaller section
// in the creative world (venture, scope for imagination) sits in the creative menu under its project, its own pages
// under it, on every creative page (creativeMenu in src/lib/creative-menu.ts). The page is centred either way; where the menu goes is on trial (sideMenu in src/lib/voice-trial.ts):
//   "list": the menu always shown down the left, from the page header's height, the page centred between it and a
//     matching space on the right (above the page on phones).
//   "button": a small sand box with "≡" in it, in line with the logo's left edge and level with the page's title, staying
//     in view as you scroll (on phones a "≡ science" button above the page). The menu drops down below it (or slides
//     in down the window's whole height: drawerShape). Pointing at the box opens it, and moving the pointer off the
//     menu closes it again; clicking the box (or Enter on it) opens it to stay until Escape, the close button, or a
//     click beside it. Following a link closes it either way. It eases in and out (data-shown).
const DRAWER_EXIT_MS = 300;

export function WithSideMenu({ section, links, back = [], children }: {
  section: string;
  // The world's whole menu (the creative world's with each project's own pages beneath it: creativeMenu).
  links: NavigationItem[];
  back?: string[][];
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const drawer = useRef<HTMLDialogElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  // Opened by pointing (not by a click or a key): it closes again when the pointer leaves the menu.
  const byHover = useRef(false);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const exitTimer = useRef<number | undefined>(undefined);
  // Following a link in the drawer closes it.
  useEffect(() => { drawer.current?.close(); }, [pathname]);
  // The box sits level with the page's title (centred on its first line; the first text, on a page without one), so
  // it moves with the title as the window narrows or the header wraps.
  useEffect(() => {
    const root = layout.current;
    if (!root) return;
    const place = () => {
      const target = root.querySelector<HTMLElement>(".side-page h1")
        ?? (root.querySelector<HTMLElement>(".side-page .page-body")?.firstElementChild as HTMLElement | null);
      if (!target) return;
      const style = getComputedStyle(target);
      const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3;
      const middle = target.getBoundingClientRect().top - root.getBoundingClientRect().top + line / 2;
      root.style.setProperty("--title-middle", `${Math.round(middle)}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(root);
    return () => observer.disconnect();
  }, [pathname]);
  // The menu lines up with the box (the page's frame edge, the logo's), measured as it opens: a drop-down starts just
  // under the box; a full-height one lines its pages up with it.
  const placeDrawer = () => {
    const dialog = drawer.current;
    if (!dialog || !tab.current) return;
    const box = tab.current.getBoundingClientRect();
    const frame = tab.current.parentElement?.getBoundingClientRect().left ?? box.left;
    dialog.style.setProperty("--frame-left", `${Math.round(frame)}px`);
    dialog.style.setProperty("--anchor-y", `${Math.round(box.bottom + 8)}px`);
  };
  // In: shown, then marked on the next frames so it eases from where it starts. Out: unmarked, so it eases back, then
  // closed once that has run.
  const reveal = (dialog: HTMLDialogElement) => {
    window.clearTimeout(exitTimer.current);
    requestAnimationFrame(() => requestAnimationFrame(() => { dialog.dataset.shown = ""; }));
  };
  const hide = () => {
    const dialog = drawer.current;
    if (!dialog?.open) return;
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    delete dialog.dataset.shown;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(() => dialog.close(), still ? 0 : DRAWER_EXIT_MS);
  };
  // Escape closes a menu opened by pointing too (a dialog opened with show() has no Escape of its own).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && byHover.current) hide(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const openOnHover = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    openTimer.current = window.setTimeout(() => {
      const dialog = drawer.current;
      if (!dialog) return;
      if (dialog.open) {
        // Pointed at again while it was easing away: bring it back.
        if (!("shown" in dialog.dataset)) reveal(dialog);
        return;
      }
      byHover.current = true;
      placeDrawer();
      dialog.show();
      // Opening by pointing shouldn't move the keyboard's focus into the menu (and ring its close button).
      if (dialog.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      reveal(dialog);
    }, 120);
  };
  const closeAfterHover = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(openTimer.current);
    if (!byHover.current) return;
    closeTimer.current = window.setTimeout(() => { if (byHover.current) hide(); }, 280);
  };
  const openToStay = () => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(exitTimer.current);
    const dialog = drawer.current;
    if (!dialog) return;
    const wasOut = dialog.open && "shown" in dialog.dataset;
    if (dialog.open) dialog.close();
    byHover.current = false;
    placeDrawer();
    dialog.showModal();
    // Already out (opened by pointing): it stays where it is, now to stay; otherwise it eases in.
    if (wasOut) dialog.dataset.shown = "";
    else reveal(dialog);
  };
  if (links.length === 0) return <>{children}</>;
  const { world: worldName } = sectionWorlds[section] ?? { world: section };
  const items = sidePages(links);
  const backLinks = [...back.filter(([, href]) => href !== "/"), ["home", "/"]];
  const menu = (
    <>
      <p className="side-menu-name">{worldName}</p>
      <nav aria-label={`${worldName} pages`}>
        <NavigationList items={items} current={currentIn(items, pathname)} />
      </nav>
      <nav aria-label="Back" className="side-menu-back">
        {backLinks.map(([label, href]) => (
          <Link key={href} href={href}><span aria-hidden="true">← </span>{label}</Link>
        ))}
      </nav>
    </>
  );
  if (sideMenu === "list") {
    return (
      <div className="side-layout" data-mode="list">
        <aside className="side-menu" data-voice="smooth">{menu}</aside>
        <div className="side-page min-w-0">{children}</div>
        <div className="side-balance" aria-hidden="true" />
      </div>
    );
  }
  return (
    <div ref={layout} className="side-layout" data-mode="button">
      <div className="side-rail">
        <button ref={tab} type="button" className="side-toggle" aria-label={`${worldName} menu`} title={`${worldName} menu`} aria-haspopup="dialog" aria-controls={drawerId} onClick={openToStay} onPointerEnter={openOnHover} onPointerLeave={closeAfterHover}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" /></svg>
          <span className="side-toggle-name" aria-hidden="true">{worldName}</span>
        </button>
      </div>
      <div className="side-page min-w-0">{children}</div>
      {/* A click on the backdrop lands on the dialog itself; the inner block fills it, so clicks inside never do. */}
      <dialog
        ref={drawer}
        id={drawerId}
        aria-label={`${worldName} menu`}
        className="side-drawer"
        data-shape={drawerShape}
        onClick={(event) => { if (event.target === event.currentTarget) hide(); }}
        onCancel={(event) => { event.preventDefault(); hide(); }}
        onClose={(event) => {
          byHover.current = false;
          window.clearTimeout(openTimer.current);
          window.clearTimeout(closeTimer.current);
          delete event.currentTarget.dataset.shown;
        }}
        onPointerEnter={() => window.clearTimeout(closeTimer.current)}
        onPointerLeave={closeAfterHover}
      >
        <div className="side-drawer-inner side-menu" data-voice="smooth">
          <button type="button" className="side-drawer-close" aria-label="Close menu" onClick={hide}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
          </button>
          {menu}
        </div>
      </dialog>
    </div>
  );
}

// The sand banner under the top bar, with no menu in it, saying what the world is (sectionBanner in
// src/lib/voice-trial.ts): "line" puts the world's name on the left and its line on the right; "centred" drops the name
// (the top bar and the side panel already give it) and centres the line. Science's line is led by its program's name.
const banners: Record<string, { name: string; lead?: string; line: string }> = {
  science: { name: "science", lead: `${researchFocus.name}:`, line: researchFocus.line },
  creative: { name: "creative", line: "writing, venture, and the in-between" },
  contact: { name: "contact", line: "my research, creative work, communities, or just a chat" },
};

export function SectionBanner({ section }: { section: string }) {
  const { world } = sectionWorlds[section] ?? { world: section };
  const banner = banners[world];
  if (!banner) return null;
  const line = <>{banner.lead && <span className="section-banner-lead">{banner.lead}</span>} {banner.line}</>;
  return (
    <div className="site-bar site-section-bar section-banner" data-banner={sectionBanner}>
      {sectionBanner === "line" ? (
        <div className="site-wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-4">
          <p className="section-banner-name m-0">{banner.name}</p>
          <p className="section-banner-line m-0">{line}</p>
        </div>
      ) : (
        <div className="site-wrap flex items-center justify-center py-4">
          <p className="section-banner-line m-0 text-center">{line}</p>
        </div>
      )}
    </div>
  );
}
