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
