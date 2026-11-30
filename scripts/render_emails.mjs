// `pnpm emails`: every email the site sends, rendered as it will arrive, so the words and the look can be checked
// before anyone gets them.
//
//   emails/preview/   (ignored) the three welcome emails and a journal-entry email, as subscribers will see them,
//                     plus index.html, which shows them all side by side. Edit the words in src/lib/welcome-email.ts
//                     and scripts/writing.py, then run this again.
//   emails/           the broadcasts sent by hand from Resend (photography-update.html, creative-roundup.html), ready
//                     to paste into a new broadcast's HTML editor. Fill in the highlighted [brackets] there first.
//
// Images load from the live site, so they show once the site is deployed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const loaded = new Map();
// The same loader the newsletter tests use: the project's own TypeScript, with Next's @/ imports.
function load(filename) {
  const absolute = path.resolve(root, filename);
  if (loaded.has(absolute)) return loaded.get(absolute).exports;
  const module = { exports: {} };
  loaded.set(absolute, module);
  const code = ts.transpileModule(readFileSync(absolute, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: absolute,
  }).outputText;
  const localRequire = (specifier) => (specifier.startsWith("@/") ? load(`src/${specifier.slice(2)}.ts`) : require(specifier));
  new Function("require", "module", "exports", code)(localRequire, module, module.exports);
  return module.exports;
}

const { emailButton, emailLayout, emailParagraph, emailColors } = load("src/lib/email-layout.ts");
const welcome = load("src/lib/welcome-email.ts");
const live = "https://aaronwriight.com";
const preview = path.join(root, "emails", "preview");
mkdirSync(preview, { recursive: true });

// Resend fills these in for each person when a broadcast goes out.
const firstName = "{{{contact.first_name|there}}}";
const unsubscribe = "{{{RESEND_UNSUBSCRIBE_URL}}}";
// Something still to write before sending, highlighted so it can't slip through.
const fill = (text) => `<span style="background:#fff1b8;">[${text}]</span>`;
const heading = (text) =>
  `<h2 style="margin:26px 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:normal;font-style:italic;color:${emailColors.ink};">${text}</h2>`;
const photo = (src, alt) =>
  `<img src="${live}${src}" alt="${alt}" width="528" style="display:block;width:100%;height:auto;margin:6px 0 22px;border:0;">`;

// The broadcasts, each a complete email to paste into Resend.
const broadcasts = {
  "photography-update": {
    title: "Frame it Wright: a season update (broadcast)",
    subject: "Suggested subject: “[Fall] sessions are open”",
    html: emailLayout({
      brand: "photography",
      siteUrl: live,
      preheader: "[Fall] dates are open, and a few favorites from lately.",
      body: [
        emailParagraph(`Hi ${firstName},`),
        emailParagraph(`${fill("Fall")} is almost here, and I’m opening dates for ${fill("fall")} sessions. ${fill("A line about why you love this season: the light, the leaves, the long golden evenings…")}`),
        emailParagraph(`<em>Open dates:</em> ${fill("weekends in October, and a few weekday evenings")}. They tend to go quickly, so if you’ve been thinking about it, now’s a good time to say hello.`),
        heading("A few favorites from lately"),
        photo("/images/photography/family-friends-lifestyle/357e6d0f81e4bcecee72ceab49b89fb862964c2c9cd822fb003af7a670cc89a4.jpg", "A recent family session"),
        emailParagraph(fill("A sentence about this session: who, where, and the moment you love in it.")),
        photo("/images/photography/couples-engagement/b5caa93e6088f7fb28d50fd31c6ebe3047c2474e424fdba3bc94be40d0848ab7.jpg", "A recent couples session"),
        emailParagraph(fill("And one about this one.")),
        emailButton("photography", "Book a session", "https://frameitwright.com/contact"),
        emailParagraph("Know someone who’d love a session? Feel free to send this their way."),
        emailParagraph("See you soon,<br>Aaron"),
      ].join(""),
      footer: `You’re receiving this because you joined the Frame it Wright newsletter at frameitwright.com. <a href="${unsubscribe}" style="color:inherit;">Unsubscribe</a> any time.`,
    }),
  },
  "creative-roundup": {
    title: "Creative newsletter: a roundup (broadcast)",
    subject: "Suggested subject: “What I’ve been making: [November]”",
    html: emailLayout({
      brand: "creative",
      siteUrl: live,
      preheader: "New writing, a few photographs, and what's next.",
      body: [
        emailParagraph(`Hi ${firstName},`),
        emailParagraph(`${fill("A line or two on what this season has been like: what you’ve been up to, what’s on your mind.")} Here’s what I’ve been making.`),
        heading("Writing"),
        emailParagraph(`<a href="${live}/scope-for-imagination/[NNNN]" style="color:#6f8200;">${fill("Entry title")}</a>: ${fill("one line about it")}`),
        heading("Photographs"),
        photo("/images/photography/family-friends-lifestyle/448a0c25eb1119c3132b2ad1db2bd7e142859282d0eec17845f29f12d62850a3.jpg", "A recent photograph"),
        emailParagraph(fill("A line about a recent session or a photograph you love.")),
        heading("What’s next"),
        emailParagraph(fill("Something on the horizon: a trip, a project, a book chapter.")),
        emailButton("creative", "See everything", `${live}/creative`),
        emailParagraph("Thank you for following along. Replies come straight to me.<br><br>Warmly,<br>Aaron"),
      ].join(""),
      footer: `You’re receiving this because you joined the creative newsletter at aaronwriight.com. <a href="${unsubscribe}" style="color:inherit;">Unsubscribe</a> any time.`,
    }),
  },
};

const pages = [];
for (const [name, email] of Object.entries(broadcasts)) {
  writeFileSync(path.join(root, "emails", `${name}.html`), email.html);
  pages.push({ file: `../${name}.html`, title: email.title, subject: email.subject });
}

for (const [name, item] of Object.entries({ scope: welcome.scopeWelcome, creative: welcome.creativeWelcome, photography: welcome.photographyWelcome })) {
  const { subject, html } = welcome.renderWelcomeEmail(item, "Sam");
  writeFileSync(path.join(preview, `welcome-${name}.html`), html);
  pages.push({ file: `welcome-${name}.html`, title: `Welcome: ${item.fromName ?? "Scope for Imagination"}`, subject });
}

// A journal entry's email, from the first published entry, through the same code `pnpm writing publish` uses.
const entry = JSON.parse(execFileSync("python3", ["-c", [
  "import json, sys",
  "sys.path.insert(0, 'scripts')",
  "import writing",
  "post = json.load(open('content/scope-for-imagination/posts/0001.json'))",
  "print(json.dumps(writing.newsletter_for_post(post)))",
].join("\n")], { cwd: root, encoding: "utf8" }));
writeFileSync(path.join(preview, "new-entry.html"), entry.html.replaceAll("[[ENTRY_URL]]", `${live}${entry.path}`).replaceAll("{{{contact.first_name|there}}}", "Sam"));
pages.push({ file: "new-entry.html", title: "New journal entry (pnpm writing newsletter)", subject: entry.subject });

writeFileSync(path.join(preview, "index.html"), `<!doctype html><meta charset="utf-8"><title>Email previews</title>
<body style="margin:0;background:#e9e2d3;font-family:Georgia,serif;color:#2b2925">
<h1 style="font-weight:normal;margin:24px">Email previews</h1>
<div style="display:flex;flex-wrap:wrap;gap:24px;padding:0 24px 40px">
${pages.map((page) => `<section style="width:640px;max-width:100%"><h2 style="font-size:18px;font-weight:normal;margin:0 0 4px">${page.title}</h2>
<p style="margin:0 0 10px;font-size:14px;color:#7a7265">${page.subject.startsWith("Suggested") ? page.subject : `Subject: ${page.subject}`}</p>
<iframe src="${page.file}" style="width:100%;height:980px;border:1px solid #cfc6b3;background:#fff"></iframe></section>`).join("\n")}
</div></body>`);

console.log(`previews: ${path.relative(root, path.join(preview, "index.html"))}`);
console.log(`broadcasts to paste into Resend: ${Object.keys(broadcasts).map((name) => `emails/${name}.html`).join(", ")}`);
