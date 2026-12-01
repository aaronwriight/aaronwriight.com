// The site's navigation (src/components/site/site-bars.tsx): the top bar's worlds, each world's menu (in a drawer), the sand
// banner under the top bar, the worlds in the footer, and the science about page's research placards. Run against a
// local preview (NAVIGATION_TEST_URL, default http://127.0.0.1:4173). PLAYWRIGHT_MODULE and PLAYWRIGHT_EXECUTABLE_PATH
// can point to an existing Playwright installation and test browser.
import assert from "node:assert/strict";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.NAVIGATION_TEST_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined });

// "load", not "networkidle": a page with requests still going (the contact page's kudos) never goes idle on a busy machine.
const go = async (page, path) => { await page.goto(base + path, { waitUntil: "load" }); await page.waitForTimeout(300); };
const text = async (locator) => (await locator.innerText()).replace(/\s+/g, " ").trim();
const width = (locator) => locator.evaluate((element) => element.getBoundingClientRect().width);
const centre = (locator) => locator.evaluate((element) => { const box = element.getBoundingClientRect(); return box.left + box.width / 2; });
// With sideMenu "button", the world's menu sits behind a box; open it to stay (Enter on the box, as a click would) to
// read it. With "list" it is always shown.
async function openMenu(page) {
  if (!(await page.locator(".side-toggle").count())) return;
  await page.locator(".side-toggle").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(700);
  assert.equal(await page.locator(".side-drawer[open]").count(), 1, "The menu button opens the drawer");
  assert.equal(await page.locator(".side-drawer").evaluate((e) => getComputedStyle(e).opacity), "1", "It has slid and faded in");
}

try {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    // The top bar: the four worlds, none current on the front door, the right one current inside a world.
    await go(page, "/");
    const site = page.getByRole("navigation", { name: "Site", exact: true });
    assert.deepEqual(await site.getByRole("link").allTextContents(), ["science", "photography", "creative", "contact"]);
    assert.equal(await site.locator('[aria-current="page"]').count(), 0, "Nothing is current on the front door");
    assert.equal(await page.locator(".section-banner").count(), 0, "No world banner on the front door");
    assert.equal(await page.getByRole("navigation", { name: "Worlds", exact: true }).count(), 0, "No footer worlds on the front door");
    for (const [path, world] of [["/cognitive-science/publications", "science"], ["/venture", "creative"], ["/contact", "contact"]]) {
      await go(page, path);
      assert.equal(await site.locator('[aria-current="page"]').innerText(), world, `${path} is in ${world}`);
    }

    // The footer's worlds: science, photography, creative, the one you are in current.
    await go(page, "/creative/journal");
    const footer = page.getByRole("navigation", { name: "Worlds", exact: true });
    assert.deepEqual(await footer.getByRole("link").allTextContents(), ["science", "photography", "creative"]);
    assert.equal(await footer.locator('[aria-current="page"]').innerText(), "creative");

    // The sand banner: one line, the world's (science's led by its program's name), and no menu in it.
    for (const [path, line] of [
      ["/cognitive-science/about", /^embodied conversation: the cognitive, social, affective, and interoceptive processes/],
      ["/scope-for-imagination", /^writing, venture, and the in-between$/],
      ["/contact", /\S/],
    ]) {
      await go(page, path);
      const banner = page.locator(".section-banner");
      assert.match(await text(banner.locator(".section-banner-line")), line, `Banner on ${path}`);
      assert.equal(await banner.locator("a, nav").count(), 0, `No menu in the banner on ${path}`);
    }

    // The page is centred, on the same centre as the footer's worlds; the menu sits in line with the logo's left edge,
    // level with the page's title, clear of the page.
    await go(page, "/cognitive-science/publications");
    const middle = 1440 / 2;
    assert(Math.abs((await centre(page.locator(".side-page"))) - middle) < 2, "The page is centred");
    assert(Math.abs((await centre(page.getByRole("navigation", { name: "Worlds", exact: true }))) - middle) < 2, "The footer's worlds are centred");
    const logoLeft = () => page.evaluate(() => document.querySelector("header.site-bar--worlds .site-wrap > div").getBoundingClientRect().left);
    const titleMiddle = () => page.locator(".side-page h1").evaluate((e) => e.getBoundingClientRect().top + parseFloat(getComputedStyle(e).lineHeight) / 2);
    const pageLeft = () => page.locator(".side-page").evaluate((e) => e.getBoundingClientRect().left);
    // Which menu is on (sideMenu in src/lib/voice-trial.ts): "list" (always shown) or "button" (behind a box).
    const mode = await page.locator(".side-layout").getAttribute("data-mode");
    if (mode === "list") {
      // The menu down the left, in line with the logo, its world's name level with the page's title, clear of the page;
      // a narrower window keeps it so, the page still centred; it stays in view as you scroll.
      const menu = page.locator(".side-layout > .side-menu");
      const nameMiddle = () => menu.locator(".side-menu-name").evaluate((e) => { const box = e.getBoundingClientRect(); return box.top + box.height / 2; });
      assert(Math.abs((await menu.evaluate((e) => e.getBoundingClientRect().left)) - (await logoLeft())) < 1.5, "The menu is in line with the logo");
      assert(Math.abs((await nameMiddle()) - (await titleMiddle())) < 8, "The menu's name is level with the page's title");
      // The page runs from the footer's night switch to just inside its copyright line, so the menu's own links stay
      // clear of it.
      const menuText = () => menu.evaluate((e) => Math.max(...[...e.querySelectorAll("a, p")].map((a) => a.getBoundingClientRect().right)));
      const switchRight = () => page.locator(".site-footer button").evaluate((e) => e.getBoundingClientRect().right);
      assert(Math.abs((await pageLeft()) - (await switchRight())) < 2, "The page starts at the footer's night switch");
      assert((await menuText()) < (await pageLeft()), "The menu sits beside the page, not over it");
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.waitForTimeout(300);
      assert(Math.abs((await menu.evaluate((e) => e.getBoundingClientRect().left)) - (await logoLeft())) < 1.5, "The menu moves with the logo");
      assert((await menuText()) < (await pageLeft()), "The menu keeps clear of the page in a narrower window");
      assert(Math.abs((await pageLeft()) - (await switchRight())) < 2, "The page still starts at the night switch");
      assert(Math.abs((await centre(page.locator(".side-page"))) - 512) < 2, "The page stays centred");
      await page.setViewportSize({ width: 1440, height: 1000 });
      await go(page, "/cognitive-science/about");
      await page.mouse.wheel(0, 1500);
      await page.waitForTimeout(300);
      assert(await menu.evaluate((e) => { const box = e.getBoundingClientRect(); return box.top >= 0 && box.top < 60; }), "The menu stays in view as you scroll");
      await go(page, "/cognitive-science/publications");
    } else {
      const toggle = page.locator(".side-toggle");
      assert.equal(await toggle.getAttribute("aria-label"), "science menu");
      const boxMiddle = () => toggle.evaluate((e) => { const box = e.getBoundingClientRect(); return box.top + box.height / 2; });
      assert(Math.abs((await toggle.evaluate((e) => e.getBoundingClientRect().left)) - (await logoLeft())) < 1.5, "The box is in line with the logo");
      assert(Math.abs((await boxMiddle()) - (await titleMiddle())) < 2, "The box is level with the page's title");
      assert((await toggle.evaluate((e) => e.getBoundingClientRect().right)) < (await page.locator(".side-page").evaluate((e) => e.getBoundingClientRect().left)),
        "The box sits beside the page, not over it");
      // A narrower window: the box moves with the logo, and the page narrows to keep clear of it, still centred.
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.waitForTimeout(300);
      assert(Math.abs((await toggle.evaluate((e) => e.getBoundingClientRect().left)) - (await logoLeft())) < 1.5, "The box moves with the logo");
      assert((await toggle.evaluate((e) => e.getBoundingClientRect().right)) < (await page.locator(".side-page").evaluate((e) => e.getBoundingClientRect().left)),
        "The box keeps clear of the page in a narrower window");
      assert(Math.abs((await centre(page.locator(".side-page"))) - 512) < 2, "The page stays centred");
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.waitForTimeout(300);
      // Scrolled down a long page, the box stays in view near the window's top.
      await go(page, "/cognitive-science/about");
      await page.mouse.wheel(0, 1500);
      await page.waitForTimeout(300);
      assert(await toggle.evaluate((e) => { const box = e.getBoundingClientRect(); return box.top >= 0 && box.top < 40; }), "The box stays in view as you scroll");

      await go(page, "/cognitive-science/publications");

      // Pointing at the box drops the menu down under it, in line with it; moving onto the menu keeps it open; moving off
      // closes it; Escape closes it too.
      await page.mouse.move(600, 600);
      await toggle.hover();
      await page.waitForTimeout(700);
      assert.equal(await page.locator(".side-drawer[open]").count(), 1, "Pointing at the box opens the menu");
      const card = await page.locator(".side-drawer").boundingBox();
      const box = await toggle.boundingBox();
      assert(Math.abs(card.x - box.x) < 1.5 && card.y > box.y + box.height && card.y - (box.y + box.height) < 16, "The menu drops down just under the box");
      await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2, { steps: 6 });
      await page.waitForTimeout(500);
      assert.equal(await page.locator(".side-drawer[open]").count(), 1, "It stays open while the pointer is on it");
      await page.mouse.move(1000, 600, { steps: 4 });
      await page.waitForTimeout(800);
      assert.equal(await page.locator(".side-drawer[open]").count(), 0, "Moving off the menu closes it");
      await toggle.hover();
      await page.waitForTimeout(600);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
      assert.equal(await page.locator(".side-drawer[open]").count(), 0, "Escape closes a menu opened by pointing");

      // Opened to stay (a click, or Enter), the menu stays (the world's pages, sub-pages only, never a page's own #sections, the way back,
      // then home) until Escape or a click beside it.
      await openMenu(page);
      await page.mouse.move(1000, 600, { steps: 4 });
      await page.waitForTimeout(700);
      assert.equal(await page.locator(".side-drawer[open]").count(), 1, "Opened to stay, it stays when the pointer leaves");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
      assert.equal(await page.locator(".side-drawer[open]").count(), 0, "Escape closes the drawer");
      await openMenu(page);
      await page.mouse.click(1200, 900);
      await page.waitForTimeout(700);
      assert.equal(await page.locator(".side-drawer[open]").count(), 0, "A click beside the drawer closes it");
      await openMenu(page);
    }
    const science = page.getByRole("navigation", { name: "science pages", exact: true });
    const scienceLabels = (await science.getByRole("link").allTextContents()).filter((label) => label.trim());
    assert.deepEqual(scienceLabels.slice(0, 1), ["about"]);
    for (const label of ["projects", "publications", "resources", "mentorship", "collaborators", "cv"]) {
      assert(scienceLabels.includes(label), `science's panel lists ${label}`);
    }
    assert.equal(await page.locator(".side-menu a[href*='#']").count(), 0, "No menu lists a block within a page");
    assert.equal(await science.locator('[aria-current="page"]').innerText(), "publications");
    for (const label of ["about", "resources"]) {
      assert.equal(await science.getByRole("button", { name: new RegExp(`${label} submenu`) }).count(), 0, `${label} has no sub-menu (its sections are on the page)`);
    }
    assert.equal(await science.getByRole("button", { name: /projects submenu/ }).count(), 1, "projects has sub-pages");
    assert.deepEqual(await page.locator(".side-menu-back a").allTextContents(), ["← home"]);

    // Following a link closes the drawer.
    await science.getByRole("link", { name: "mentorship", exact: true }).click();
    await page.waitForURL("**/cognitive-science/mentorship");
    await page.waitForTimeout(400);
    assert.equal(await page.locator(".side-drawer[open]").count(), 0, "Following a link closes the drawer");

    // A project's page: its branch open from the start, the page current, its parent one step back.
    await go(page, "/cognitive-science/projects/cortex");
    await openMenu(page);
    assert.equal(await science.locator('[aria-current="page"]').innerText(), "cortex");
    assert.equal(await science.getByRole("button", { name: /projects submenu/ }).getAttribute("aria-expanded"), "true");

    // A smaller section sits in the creative panel under its project: venture › index › northeast 115.
    await go(page, "/venture/trails/mount-washington");
    await openMenu(page);
    const creative = page.getByRole("navigation", { name: "creative pages", exact: true });
    assert.equal(await creative.locator('[aria-current="page"]').innerText(), "northeast 115");
    for (const label of ["projects", "venture", "index"]) {
      assert.equal(await creative.getByRole("button", { name: new RegExp(`^\\w+ ${label} submenu`) }).getAttribute("aria-expanded"), "true", `${label} open`);
    }
    assert.deepEqual(await page.locator(".side-menu-back a").allTextContents(), ["← northeast 115", "← projects", "← home"]);

    // Every project's own pages are in the creative menu on every creative page, not only inside the project: from the
    // journal, scope for imagination › index › its years and newsletter, and venture › about and index, each a sub-menu
    // (a closed one draws its pages when it opens, so open each in turn).
    await go(page, "/creative/journal");
    const creativeMenuHere = page.locator('nav[aria-label="creative pages"]');
    // A closed branch's button reads "Expand …" (or "Keep … open" mid-hover); the first still closed of that name opens.
    const openBranch = async (label) => {
      await creativeMenuHere.getByRole("button", { name: new RegExp(`^(Expand|Keep) ${label} submenu`) }).first().click();
      await page.waitForTimeout(450);
    };
    // scope for imagination's index, then venture's.
    for (const label of ["projects", "scope for imagination", "index", "venture", "index"]) await openBranch(label);
    for (const href of ["/scope-for-imagination/about", "/scope-for-imagination/index", "/scope-for-imagination/newsletter", "/venture/about", "/venture/index", "/venture/trails"]) {
      assert.equal(await creativeMenuHere.locator(`a[href="${href}"]`).count(), 1, `The journal's menu reaches ${href}`);
    }
    assert(await creativeMenuHere.locator('a[href^="/scope-for-imagination/20"]').count() > 0, "The journal's menu reaches Scope for Imagination's years");

    assert.equal(await page.locator(".side-menu .navigation-submenu-clip > ul").first().evaluate((list) => getComputedStyle(list).borderLeftWidth), "0px",
      "No rule beside nested pages");

    // The research placards: three even placards at first, none chosen and no panel shown; pointing at one widens it;
    // choosing one shows its question and keeps it wide; choosing it again closes it.
    await go(page, "/cognitive-science/about");
    const placards = page.getByRole("tab");
    assert.equal(await placards.count(), 3);
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').count(), 0, "Nothing chosen when the page opens");
    assert.equal(await page.locator('[role="tabpanel"]:visible').count(), 0, "No panel shown when the page opens");
    const widths = await Promise.all([0, 1, 2].map((index) => width(placards.nth(index))));
    const glossHeights = () => page.locator(".placard-gloss").evaluateAll((glosses) => glosses.map((gloss) => gloss.getBoundingClientRect().height));
    const restingGlosses = await glossHeights();
    assert(Math.max(...widths) - Math.min(...widths) < 2, `Placards start even: ${widths}`);
    await placards.nth(0).scrollIntoViewIfNeeded();
    // They resize in any column with room for it (46rem and up: the page beside the list menu, or the wider one with the
    // "button" menu); only a narrower one keeps them even.
    const roomy = (await page.locator(".placards-wrap").evaluate((e) => e.clientWidth)) >= 46 * 16;
    assert(roomy, "At 1440px the research placards have room to resize");
    await placards.nth(0).hover();
    await page.waitForTimeout(600);
    if (roomy) {
      for (let index = 0; index < 3; index += 1) {
        await placards.nth(index).hover();
        await page.waitForTimeout(600);
        assert((await width(placards.nth(index))) > widths[index] + 10, `Placard ${index} widens when pointed at`);
      }
      await placards.nth(0).hover();
      await page.waitForTimeout(600);
    }
    else assert(Math.abs((await width(placards.nth(0))) - widths[0]) < 2, "In a narrower column they stay even");
    for (let index = 0; index < 3; index += 1) {
      const placard = placards.nth(index);
      assert(await placard.evaluate((element) => element.scrollWidth <= element.clientWidth + 1), `Placard ${index} never narrows past its text`);
    }
    assert.deepEqual(await glossHeights(), restingGlosses, "No gloss rewraps as the placards resize");
    await placards.nth(1).click();
    await page.mouse.move(40, 40);
    await page.waitForTimeout(600);
    assert.equal(await placards.nth(1).getAttribute("aria-selected"), "true");
    assert.equal(await page.locator('[role="tabpanel"]:visible').count(), 1, "The chosen trail's panel shows");
    if (roomy) assert((await width(placards.nth(1))) > (await width(placards.nth(0))) + 10, "The chosen placard stays wide");
    await placards.nth(1).click();
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').count(), 0, "Choosing it again closes it");
    if (reducedMotion === "reduce") {
      assert.equal(await placards.nth(0).evaluate((element) => getComputedStyle(element).transitionDuration.split(",").every((d) => parseFloat(d) === 0)), true,
        "No animation with reduced motion");
    }

    // Resources' articles: every citation has its APA italics (a journal and volume, a book's title, a preprint's title),
    // none shows a stray asterisk, and a DOI written into one is a link.
    if (reducedMotion === "no-preference") {
      await go(page, "/cognitive-science/readings-resources");
      const citations = page.locator("#reading-results > li");
      const counts = await citations.evaluateAll((items) => items.map((item) => [item.querySelectorAll("em").length, item.textContent.includes("*")]));
      assert(counts.length > 20 && counts.every(([ems, star]) => ems > 0 && !star), "Every citation has its italics and no stray asterisks");
      assert.equal(await page.locator('#reading-results a[href="https://doi.org/10.70400/ZKHH6259"]', { hasText: /^https:\/\/doi\.org\/10\.70400\/ZKHH6259$/ }).count(), 1, "Cooney & Wheatley's DOI is a link");
    }

    assert.deepEqual(errors, []);
    console.log(`Passed ${reducedMotion}: top bar, footer worlds, banners, centred page, ${mode} menu (place, pages only, open branch, way back), placards, citations.`);
    await page.close();
  }

  // Phones: the menu (or its button, which opens it) sits above the page, nothing scrolls sideways.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const path of ["/cognitive-science/about", "/creative", "/venture", "/contact"]) {
    await go(phone, path);
    assert(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `No sideways scroll on ${path}`);
    const listed = phone.locator(".side-layout > .side-menu");
    if (await listed.count()) {
      const [menuTop, pageTop] = await Promise.all([listed.evaluate((e) => e.getBoundingClientRect().top), phone.locator("article").first().evaluate((e) => e.getBoundingClientRect().top)]);
      assert(menuTop < pageTop, `The menu sits above the page on ${path}`);
    }
    const toggle = phone.locator(".side-toggle");
    if (await toggle.count()) {
      const [toggleBottom, pageTop] = await Promise.all([toggle.evaluate((e) => e.getBoundingClientRect().bottom), phone.locator("article").first().evaluate((e) => e.getBoundingClientRect().top)]);
      assert(toggleBottom <= pageTop, `The menu button sits above the page on ${path}`);
      await openMenu(phone);
      assert(await phone.locator(".side-drawer").evaluate((e) => e.getBoundingClientRect().width <= innerWidth), `The drawer fits the phone on ${path}`);
      await phone.keyboard.press("Escape");
    }
  }
  await phone.close();
  console.log("Passed phone: menu above the page, no sideways scroll.");
} finally {
  await browser.close();
}
