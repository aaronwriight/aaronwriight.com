// Trial: the menus in the serif (science's mono retired November 2026, so every world's are in the upright serif,
// Frame it Wright's in the italic). Set to false to put them back in the mono. (The creative family's page titles and
// section headings are a separate trial: smoothHeaderSections in src/components/site/site-content.tsx.)
export const smoothMenusTrial = true;

// Trial: one scale of text sizes for the main site's pages. Running text a size up, 17px instead of 14px (Cormorant
// Garamond sets small, so 14px read as tiny), with room between lines; science's mono page titles and section headings a
// step apart from each other and from the text, so a page reads title, then sections, then text. The creative family's
// italic titles and headings keep their sizes. Set to false to end the trial (.type-scale in globals.css).
export const typeScaleTrial = true;

// Trial: a reading width for running text. Paragraphs and lists stop at about 75 characters a line instead of running
// the page's full width; headings, pictures, placards, the timeline and other wide pieces keep the full width. Pages
// with a picture floated beside the text (the project pages) keep full-width text, so the text still meets the picture.
// Set to false to end the trial (.measure in globals.css).
export const readingMeasureTrial = false;

// Where a world's menu goes (WithSideMenu in src/components/site/site-bars.tsx), the page centred either way: "list"
// (the menu always shown down the left from the page header's height, a matching space on the right) or "button" (a
// small sand box with "≡" in it, level with the page's title, that opens the menu).
export const sideMenu: "list" | "button" = "list";

// For "button", how the menu opens: "dropdown" (a card dropping down just under the box) or "sheet" (sliding in from the
// left, down the window's whole height).
export const drawerShape: "dropdown" | "sheet" = "dropdown";

// Trial: creative's journal (/creative/journal) lists its entries as placards (the project placards' print, without a
// picture: journal, title, subtitle, date and place, music, tags, excerpt). Set to false for the plain list.
export const journalPlacards = true;

// For journalPlacards, the placard (its excerpt a size up, at 1.05rem): across the column with the excerpt in "pull"
// (the right half, at the bottom, set off by a thin rule on its left, like a pull quote), "top" (the right half, level
// with the title) or "stacked" (under the details, after a thin rule); or "split", a placard with its details on a sand
// tab across the top half (the journal, the title and subtitle a size up, then one row: the tags, the music, and the
// date on the right) and its excerpt below on the research placards' surface.
export const journalPlacardLayout: "split" | "pull" | "top" | "stacked" = "split";

// Trial: a journal or venture post on its own sand panel (.reading-panel), the contours around it. Set to false for the
// post straight on the page, at the same reading width.
export const postPanel = false;

// The sand banner under the top bar on science's, creative's and contact's pages (SectionBanner in
// src/components/site/site-bars.tsx): "line" (the world's name on the left, its line on the right) or "centred" (the
// line alone, centred: the top bar and the side panel already name the world).
export const sectionBanner: "line" | "centred" = "centred";

// Where the home page's Anne of Green Gables quote (always the whole of it) sits: "banner" (the sand band under the top
// bar, as before), "below" (under the plaques, narrower than their row), "wide" (under the plaques, as wide as their
// row, with a little more room above) or "footer" (the sand band just above the footer).
export const homeQuote: "banner" | "below" | "wide" | "footer" = "banner";
