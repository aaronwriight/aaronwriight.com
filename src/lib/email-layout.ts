// The one look every email shares: the list's own header image on sand paper, a single column of serif text, a
// button, and small print at the foot. Email clients ignore stylesheets, so every style is inline and the layout is
// tables. scripts/writing.py mirrors this for journal-entry emails (email_layout there); change both together.
// Preview everything with `pnpm emails` (scripts/render_emails.mjs).

export type EmailBrand = "creative" | "photography" | "scope" | "venture";

const brands: Record<EmailBrand, { header: string; name: string; accent: string; site: string }> = {
  creative: { header: "/brand/email-header.jpg", name: "Aaron Wright", accent: "#6f8200", site: "https://aaronwriight.com/creative" },
  photography: { header: "/brand/frame-it-wright-photography/email-header.jpg", name: "Frame it Wright Photography", accent: "#b7791f", site: "https://frameitwright.com" },
  scope: { header: "/brand/scope-for-imagination/email-header.jpg", name: "Scope for Imagination", accent: "#b7791f", site: "https://aaronwriight.com/scope-for-imagination" },
  venture: { header: "/brand/venture/email-header.jpg", name: "Venture", accent: "#586e75", site: "https://aaronwriight.com/venture" },
};

export const emailColors = { paper: "#fdfaf3", sand: "#f5efe2", ink: "#2b2925", muted: "#7a7265", rule: "#e4dccb" };
const serif = "Georgia, 'Times New Roman', serif";

export const emailAccent = (brand: EmailBrand) => brands[brand].accent;

// A paragraph of body text. Pass HTML already escaped.
export const emailParagraph = (html: string) =>
  `<p style="margin:0 0 18px;font-family:${serif};font-size:17px;line-height:1.6;color:${emailColors.ink};">${html}</p>`;

// The one call to action, as a button that survives clients without CSS support.
export const emailButton = (brand: EmailBrand, label: string, href: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 26px;"><tr><td style="background:${brands[brand].accent};border-radius:3px;">` +
  `<a href="${href}" style="display:inline-block;padding:12px 22px;font-family:${serif};font-size:16px;font-style:italic;color:#ffffff;text-decoration:none;">${label}</a>` +
  `</td></tr></table>`;

export const emailLink = (brand: EmailBrand, label: string, href: string) =>
  `<a href="${href}" style="color:${brands[brand].accent};text-decoration:underline;">${label}</a>`;

export function emailLayout({ brand, siteUrl, preheader, body, footer }: {
  brand: EmailBrand;
  siteUrl: string;
  // The line inboxes show after the subject.
  preheader: string;
  body: string;
  // Small print: why they're getting it and how to stop. Pass HTML.
  footer: string;
}) {
  const { header, name, site } = brands[brand];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${name}</title></head>` +
    `<body style="margin:0;padding:0;background:${emailColors.sand};">` +
    `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${emailColors.sand};"><tr><td align="center" style="padding:24px 12px;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${emailColors.paper};border:1px solid ${emailColors.rule};">` +
    `<tr><td><a href="${site}"><img src="${siteUrl}${header}" width="600" alt="${name}" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>` +
    `<tr><td style="padding:32px 36px 12px;">${body}</td></tr>` +
    `<tr><td style="padding:0 36px 30px;"><p style="margin:0;padding-top:18px;border-top:1px solid ${emailColors.rule};font-family:${serif};font-size:13px;line-height:1.55;color:${emailColors.muted};">${footer}</p></td></tr>` +
    `</table></td></tr></table></body></html>`;
}
