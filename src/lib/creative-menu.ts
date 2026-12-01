import { sectionLinks, type NavigationItem } from "@/data/navigation";
import { getAllSfiPosts, getSfiYears } from "@/lib/sfi-posts";

// Scope for Imagination's own pages: its home (its line and the latest post), its about page, its index with a page for
// each year, and its newsletter. In the creative menu the home is the project's own link, so it isn't listed again.
export function sfiLinks(years: number[]): NavigationItem[] {
  return [
    { label: "home", href: "/scope-for-imagination" },
    { label: "about", href: "/scope-for-imagination/about" },
    { label: "index", href: "/scope-for-imagination/index", children:
      years.map((year) => ({ label: String(year), href: `/scope-for-imagination/${year}` })),
    },
    { label: "newsletter", href: "/scope-for-imagination/newsletter" },
  ];
}

// The years with posts, read once per server (the creative menu is on every creative page, Venture's hundred-odd trail
// pages included); in development, read fresh each time, so a new post's year shows straight away.
let yearsOnce: Promise<number[]> | undefined;
export function sfiYears(): Promise<number[]> {
  const read = () => getAllSfiPosts().then(getSfiYears).catch(() => []);
  if (process.env.NODE_ENV !== "production") return read();
  yearsOnce ??= read();
  return yearsOnce;
}

// The creative world's whole menu, the same on every creative page: each project with its own pages beneath it
// (scope for imagination › index › its years, newsletter; venture › about, atlas, index › travels, northeast 115,
// national parks), so every sub-page is in reach from anywhere in the world, not only from inside its project.
export async function creativeMenu(): Promise<NavigationItem[]> {
  const own: Record<string, NavigationItem[]> = {
    "/scope-for-imagination": sfiLinks(await sfiYears()).filter(({ href }) => href !== "/scope-for-imagination"),
    "/venture": sectionLinks.venture.filter(({ href }) => href !== "/venture"),
  };
  return sectionLinks.creative.map((item) =>
    item.children
      ? { ...item, children: item.children.map((child) => (own[child.href] ? { ...child, children: own[child.href] } : child)) }
      : item,
  );
}
