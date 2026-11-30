// Trial: each world in its own type voice. The creative world's menus, breadcrumbs and drop-downs, and Frame it Wright's
// menu, in the serif italic; science's (and contact's) menus, breadcrumbs and drop-downs, and science's headings and
// labels, in the mono. Set to false to end the trial. (The creative family's page titles and section headings are a
// separate trial: smoothHeaderSections in src/components/site/site-content.tsx.)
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

// Trial: one top bar instead of two. On the home page it lists the worlds, as before; inside a world the name reads
// "aaron wright / science" (the world's name opens a menu of the others) and the right side lists that world's pages,
// then contact. The sand-coloured section bar goes away. Set to false to put back the site bar over the section bar
// (OneBar in src/components/site/site-bars.tsx; .one-bar in globals.css).
export const oneBarTrial = true;

// Which one bar: "pages" (the name alone on the left, this world's pages and contact on the right, the worlds in the
// middle of the footer), "side" (the home page's bar everywhere, this world's pages in a menu down the right of the page)
// or "path" (the first trial, the name as a path, "aaron wright / science").
export const oneBarStyle: "pages" | "side" | "path" = "side";

// For "side": which side of the page the menu runs down.
export const sidePanel: "left" | "right" = "left";

// For "side": the sand banner back under the top bar on science's and creative's pages, with no menu in it. "line":
// the world's name on the left ("embodied conversation", "creative") and a line about it on the right. "quote": a line
// centred (science's central question; creative's Anne of Green Gables). "off": no banner. (SectionBanner in
// src/components/site/site-bars.tsx.)
export const sectionBanner: "line" | "quote" | "off" = "line";

// The banner's colour: "sand" (the footer's, as the old section bar had it) or "dark" (a deep brown with light text).
export const sectionBannerTone: "sand" | "dark" = "sand";

// Where the home page's Anne of Green Gables quote (always the whole of it) sits: "banner" (the sand band under the top
// bar, as before), "below" (under the plaques, narrower than their row), "wide" (under the plaques, as wide as their
// row, with a little more room above) or "footer" (the sand band just above the footer).
export const homeQuote: "banner" | "below" | "wide" | "footer" = "banner";
