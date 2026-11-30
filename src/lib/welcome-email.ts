import { emailButton, emailLayout, emailLink, emailParagraph, type EmailBrand } from "@/lib/email-layout";
import { siteUrl } from "@/lib/site-url";

// The email a new subscriber gets the moment they join. One per newsletter; edit the words here, then preview them
// with `pnpm emails`. Each paragraph is plain text with optional links written as [label](address), where the address
// is a page on aaronwriight.com (/creative) or a full https:// address.
export type WelcomeEmail = {
  brand: EmailBrand;
  subject: string;
  // The line inboxes show after the subject.
  preheader: string;
  // Opens the email, after "Hi <first name>" (or "Hi there").
  hello: string;
  paragraphs: string[];
  // The one thing to do next, as a button after the paragraphs.
  button: { label: string; href: string };
  // Paragraphs after the button.
  closing: string[];
  signOff: string;
  // The newsletter's page, whose unsubscribe form is linked at the foot of the email (a path or a full address).
  listPath: string;
  // Where the person signed up, as the small print names it.
  site?: string;
  // The sender's name in the inbox. The address is SFI_NEWSLETTER_FROM's; left out, its name is kept too.
  fromName?: string;
};

// SFI_NEWSLETTER_FROM ("Name <address>" or a bare address) under another name, so each list signs as itself.
export function senderAs(from: string, name?: string) {
  if (!name) return from;
  const address = from.match(/<([^>]+)>/)?.[1] ?? from.trim();
  return `${name} <${address}>`;
}

export const scopeWelcome: WelcomeEmail = {
  brand: "scope",
  subject: "Welcome to Scope for Imagination",
  preheader: "A small corner of the internet for slowing down, and I'm so glad you're here.",
  hello: "welcome! :)",
  paragraphs: [
    "Thank you for joining Scope for Imagination, my digital journal: photographs, reflections, life updates, and the occasional rant. It's a small corner of the internet where I try to slow down and actually think things through –– and I'm really glad you're here.",
    "Here's what to expect: whenever a new entry goes up, I'll send you a short note with a link to it. No schedule, nothing to buy, nothing else. Just the entry, when it's ready.",
    "If you'd like to start now, the first entry explains how all of this began.",
  ],
  button: { label: "Read the first entry", href: "/scope-for-imagination/0001" },
  closing: ["And if something I write ever sparks a thought, just hit reply. It comes straight to me, and I read every one."],
  signOff: "Until next time,\nAaron",
  listPath: "/scope-for-imagination/newsletter",
};

export const creativeWelcome: WelcomeEmail = {
  brand: "creative",
  subject: "Welcome! Thanks for following along",
  preheader: "Writing, photographs, and whatever I'm making next, every now and then.",
  hello: "welcome!",
  paragraphs: [
    "Thank you for joining my creative newsletter. It's home to everything I make outside the lab: new entries from [Scope for Imagination](/scope-for-imagination) and [Venture](/venture), photographs from [Frame it Wright](https://frameitwright.com), and longer writing as it takes shape.",
    "I'll write when there's something worth sharing –– never on a schedule, and never more than now and then.",
  ],
  button: { label: "Look around", href: "/creative" },
  closing: ["Say hello any time by hitting reply. It comes straight to me."],
  signOff: "Warmly,\nAaron",
  listPath: "/creative/newsletter",
  fromName: "Aaron Wright",
};

// Frame it Wright's newsletter is the photography part of the creative newsletter, so its pages are on frameitwright.com.
export const photographyWelcome: WelcomeEmail = {
  brand: "photography",
  subject: "Welcome to Frame it Wright!",
  preheader: "New photographs, favorite sessions, and open dates, now and then.",
  hello: "welcome, and thank you for staying in the frame!",
  paragraphs: [
    "I'm Aaron, the photographer behind Frame it Wright. Every so often I'll write with new photographs, a session I can't wait to share, and dates as they open up for the season ahead, so you'll hear about them as soon as they're set.",
    "In the meantime, the portfolio is the best place to see what a session with me looks like.",
  ],
  button: { label: "See the portfolio", href: "https://frameitwright.com/portfolio" },
  closing: [
    "Thinking about a session? [Tell me a little](https://frameitwright.com/contact) about your people and the feeling you're after, and we'll take it from there. Or just hit reply.",
  ],
  signOff: "See you soon,\nAaron",
  listPath: "https://frameitwright.com/newsletter",
  site: "frameitwright.com",
  fromName: "Frame it Wright Photography",
};

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const linkPattern = /\[([^\]]+)\]\(((?:\/|https:\/\/)[^)]*)\)/g;
const absolute = (address: string) => (address.startsWith("/") ? `${siteUrl}${address}` : address);

export function renderWelcomeEmail(welcome: WelcomeEmail, firstName: string) {
  const greeting = `Hi ${firstName || "there"}, ${welcome.hello}`;
  const unsubscribeUrl = absolute(welcome.listPath);
  const site = welcome.site ?? "aaronwriight.com";
  const smallPrint = `You're receiving this because this address was signed up at ${site}. If that wasn't you, or you change your mind, you can`;
  const button = { label: welcome.button.label, href: absolute(welcome.button.href) };

  const htmlParagraph = (paragraph: string) =>
    escapeHtml(paragraph).replace(linkPattern, (_, label: string, address: string) => emailLink(welcome.brand, label, absolute(address)));
  const textParagraph = (paragraph: string) =>
    paragraph.replace(linkPattern, (_, label: string, address: string) => `${label} (${absolute(address)})`);

  const html = emailLayout({
    brand: welcome.brand,
    siteUrl,
    preheader: escapeHtml(welcome.preheader),
    body: [
      emailParagraph(escapeHtml(greeting)),
      ...welcome.paragraphs.map((paragraph) => emailParagraph(htmlParagraph(paragraph))),
      emailButton(welcome.brand, escapeHtml(button.label), button.href),
      ...welcome.closing.map((paragraph) => emailParagraph(htmlParagraph(paragraph))),
      emailParagraph(escapeHtml(welcome.signOff).replace("\n", "<br>")),
    ].join(""),
    footer: `${escapeHtml(smallPrint)} <a href="${unsubscribeUrl}" style="color:inherit;">unsubscribe here</a>.`,
  });

  const text = [
    greeting,
    ...welcome.paragraphs.map(textParagraph),
    `${button.label}: ${button.href}`,
    ...welcome.closing.map(textParagraph),
    welcome.signOff,
    `${smallPrint} unsubscribe here: ${unsubscribeUrl}`,
  ].join("\n\n");

  return { subject: welcome.subject, html, text };
}
