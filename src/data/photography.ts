// Public account entry only. Client invitations never belong in site data.
export const picTimeClientUrl = "https://frameitwrightphotography.pic-time.com/client";
// Every testimonial clients have left on Pic-Time; the kudos here are a few of them, copied in by hand.
export const picTimeKudosUrl = "https://frameitwrightphotography.pic-time.com/testimonials";
export const instagramUrl = "https://www.instagram.com/frameitwrightphotography/";

// While the photography site's last pages are written it is closed: the front door's photography plaque shows an
// "under construction" card, and every photography address serves only the under-construction page. Set by
// PHOTOGRAPHY_UNDER_CONSTRUCTION in next.config.mjs, and false under `pnpm dev` and on Vercel previews.
export const photographyUnderConstruction = process.env.PHOTOGRAPHY_LOCKED === "true";

// The categories galleries are published under (scripts/photography.py). Kept whole: events and travel stay in the
// data even though the portfolio shows only the five sessions below.
export const photographyCategories = [
  "Events",
  "Couples & Engagement",
  "Wedding",
  "Family, Friends, & Lifestyle",
  "Graduation (High School & College)",
  "Headshots",
  "Travel",
] as const;

// The five sessions offered, in portfolio order. Each draws its gallery from the published categories listed.
export const photographySessions = [
  { slug: "wedding", title: "wedding", categories: ["Wedding"], line: "The whole day, from getting ready to the last dance." },
  { slug: "couples-engagement", title: "couples & engagement", categories: ["Couples & Engagement"], line: "The two of you, somewhere that feels like you." },
  { slug: "family-friends-lifestyle", title: "family & friends", categories: ["Family, Friends, & Lifestyle"], line: "Your people, together, doing what you love." },
  { slug: "graduation-seniors", title: "graduation & seniors", categories: ["Graduation (High School & College)"], line: "A milestone, in the places that got you there." },
  { slug: "portraits", title: "portrait & lifestyle", categories: ["Headshots"], line: "Just you: for work, for fun, or for no reason at all." },
] as const;

export type PhotographySession = (typeof photographySessions)[number];

// HoneyBook runs the calendar. Each session type there (Calendar → Session types) has its own link: copy each one in
// here. A type with no link isn't offered, so "book a time" stays hidden on the contact page until at least one is set.
// The keys are the session slugs above, plus "call" for a phone call.
export const honeybookSchedulers: Record<PhotographySession["slug"] | "call", string> = {
  wedding: "",
  "couples-engagement": "",
  "family-friends-lifestyle": "",
  "graduation-seniors": "",
  portraits: "",
  call: "",
};

// HoneyBook's lead form, which replaces the contact page's email-draft forms once it's set. From HoneyBook's embed
// code (lead form → Share → Code), which looks like <div class="hb-p-PID-FORM"></div> ... "PID");</script>, copy the
// two parts of the class: the long id (pid) and the number after it (form). Left empty, the email-draft forms stay.
export const honeybookLeadForm = { pid: "", form: "" };
export const leadFormReady = Boolean(honeybookLeadForm.pid && honeybookLeadForm.form);

// The session types offered for booking, in portfolio order then the phone call: only those with a HoneyBook link.
export const bookingChoices = [
  ...photographySessions.map(({ slug, title }) => ({ key: slug as keyof typeof honeybookSchedulers, label: title as string })),
  { key: "call" as const, label: "phone call" },
]
  .map((choice) => ({ ...choice, href: honeybookSchedulers[choice.key] }))
  .filter((choice) => choice.href);
export const bookingOpen = bookingChoices.length > 0;

// What the booking form asks someone to describe, by session. The fuller per-session questions come later.
export const sessionPrompts: Record<string, string> = {
  wedding: "The date, the venue, roughly how many guests, and how much of the day you'd like covered.",
  "couples-engagement": "A season, a place that means something to you both, and whether it's a surprise.",
  "family-friends-lifestyle": "How many people, any little ones or pets, and whether home or outdoors feels right.",
  "graduation-seniors": "Your school, your graduation date, and any campus spots you'd love.",
  portraits: "What they're for (personal, professional, creative) and the look you're after.",
  events: "The occasion, the date, and roughly how many people.",
  "something else": "What would your perfect shoot look like?",
};

// The booking form's choices: the five sessions, then events and anything else. Each key finds its prompt above.
export const photographyShootTypes = [
  ...photographySessions.map(({ slug, title }) => ({ key: slug as string, label: title as string })),
  { key: "events", label: "events" },
  { key: "something else", label: "something else" },
];

// Kudos from clients, in clients' own words, copied in by hand as they come in (the rest are on Pic-Time).
export const kudos = [
  // From writing/testimonials.rtf (Steph, 7/11/26).
  { quote: "Thank you so much for yesterday!!! I have never seen the kids be so into pictures before and have such authentic smiles! You made it very fun and your prompts were awesome 👏🏻", by: "Steph", session: "family & friends" },
];

// Questions for the contact page.
export const photographyFaq = [
  { question: "Where do sessions happen?", answer: "I'm based in Greater Boston, and most sessions happen around the city and its towns: parks, beaches, campuses, or your own home. Somewhere farther afield? Just ask." },
  { question: "I've never been photographed. Will it be awkward?", answer: "Almost everyone feels that way at first! I'll guide you the whole time with simple prompts (things to do, not poses to hold), and within a few minutes most people forget the camera is there." },
  { question: "What should we wear?", answer: "Whatever you feel most like yourself in. Coordinate rather than match: two or three colors that sit well together, solids and soft textures over busy patterns and big logos. I'm always happy to look over options before the day." },
  { question: "When will I get my photos?", answer: "Usually three to four weeks after your session. They arrive in a private Pic-Time gallery; the galleries page explains how to find yours." },
  { question: "What if the weather turns?", answer: "We'll keep an eye on the forecast together, and if it turns, we'll pick a new date. If you're up for it, though, a grey day makes beautifully soft light." },
];

// Where the section lives on aaronwriight.com. On frameitwright.com the same pages are served from the root (see the
// host rules in next.config.mjs), so links keep this prefix and that domain strips it.
export const photographyBase = "/frame-it-wright-photography";
export const photoPath = (path = "") => `${photographyBase}${path}`;

export const photographyNav = [
  { label: "about", href: photoPath("/about") },
  { label: "portfolio", href: photoPath("/portfolio") },
  { label: "galleries", href: photoPath("/galleries") },
  { label: "newsletter", href: photoPath("/newsletter") },
  { label: "contact", href: photoPath("/contact") },
];
