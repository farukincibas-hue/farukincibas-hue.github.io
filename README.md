# mainmodestudio.com

Source of the Main Mode Studio website. Static HTML/CSS, no build step: edit, commit, push.

- **Live:** https://mainmodestudio.com (custom domain on GitHub Pages, DNS at Cloudflare)
- **Deploy:** push to `main` → `.github/workflows/pages.yml` → live in a minute or two
- **This repo is the only source of the site.** It is not generated from the game repos.

```text
index.html                  Studio home: key-art hero, one colour-world band per game, hero
                            spotlight + roster, stages, principles, studio, FAQ, footer
assets/site.css             Single stylesheet shared by every page (Night theme)
assets/home.js              Home page motion: fuse, embers, reveals, counters, hero spotlight,
                            voice lines, gameplay loop. Optional: the page works without it
assets/<product>-*.webp     Product imagery (icon, feature graphic, screenshots, key art)
assets/<product>-loop-*.*   Short muted gameplay loops (WebM + MP4 + poster), each under 1.5 MB
assets/<product>-voice-*.mp3  Hero voice lines copied from the game (see "Adding a DynamiteArena hero")
products/<slug>/index.html  One page per product
press/index.html            Press kit: studio facts, game factsheets, downloadable images
app-ads.txt                 AdMob verification — do not rename or move
googlead7d1987f472b081.html Google Search Console ownership check — do not rename, move or delete
robots.txt, sitemap.xml     Crawling rules and the list of public pages (see "Search and sharing")
main-mode-studio-logo.png   Brand mark used in header, footer and favicon
.nojekyll                   Serve files as-is, no Jekyll processing
```

Legal pages live in a separate repo, `wealthbound-legal`, and are served under
`/wealthbound-legal/`. Keep product privacy links pointing there.

DynamiteArena's legal pages (`privacy-policy.html`, `terms-of-service.html`) live in this repo
under `/dynamitearena-legal/`, served at the same kind of address. Their source is the game repo
(`docs/legal/`); edit there first, then copy here. The game links to both addresses
(`scripts/core/app_links.gd`), so never rename or move them.

Bloodrome's privacy pages (`index.html`, `privacy-policy.html`, `privacy-policy-tr.html`) live under
`/bloodrome-legal/`. Their source is the game repo (`docs/legal/`); edit there first, then copy here. The game
shows the address `mainmodestudio.com/bloodrome-legal`, so never rename or move it.

## Rules that keep the site from breaking as the catalog grows

- The homepage is a **studio page** with one `.game-feature` block per game: status chip,
  title, tagline, a short paragraph, three or four points and its buttons. Everything else
  (screenshot gallery, at-a-glance facts, legal links) lives only on the product page. Once the
  catalog passes three games, turn the homepage blocks into cards instead of adding a fourth.
- Lists that grow sit in a fixed-size container, so adding an item never changes the page:
  the hero roster is a scrolling rail, and each game appears exactly once in the stage list.
- All pages link the same `/assets/site.css` and the same Google Fonts line: Archivo (variable,
  width 100–125, weight 600–900) for headings, set at 108% width by `body { font-stretch }`, and
  Inter (variable, optical size 14–32, weight 400–700) for text. Never add a `<style>` block or a `style=""` attribute;
  add a reusable class to the stylesheet instead.
- On the homepage each game's `.game-feature` sits in its own full-width `.world` band
  (`.world-dynamite`, `.world-wealth`, `.world-blood`): its own background light and `--accent`. A band fades in
  from and out to the page navy, so bands can follow each other in any order. A new game gets a
  new `.world-<name>` class next to those three.
- Motion is an enhancement. `assets/home.js` adds it through `data-*` hooks (`data-reveal`,
  `data-reveal-group`, `data-split`, `data-count`, `data-lit-words`, `data-burst`, `data-loop`,
  `data-cinema`); without the script, or with "reduce motion" on, every section shows its final
  state and every number its real value. What the home page does, top to bottom:
  - a ~1s brand intro (logo and a burning fuse) once per browser session (`sessionStorage`
    key `mm-intro`, set by the small inline script in `<head>`); the hero's entrance waits for it;
  - the header floats over the hero and frosts on scroll; the hero art follows the mouse slightly
    and drifts slower than the page;
  - `.cinema`: the 720p gameplay loop grows from a card to full screen while its tall section
    scrolls past (`--p` 0→1); `data-split` headings open word by word;
  - the nav underlines the link of the section on screen; with a mouse only, the main buttons
    lean towards the cursor;
  - the footer ends on an SVG "MAIN MODE" wordmark that always fits the container width.
- Breakpoints live only in `site.css`: 940px (two columns stack), 720px (three columns stack),
  560px (phone).
- GitHub Pages lets browsers keep a file for 10 minutes. When a page's new markup needs the new
  `site.css` or `home.js`, change the `?v=<date>` on that page's links in the same commit, or a
  returning visitor gets the new page with the old stylesheet and sees it broken.
- Product-specific legal links (privacy policy, terms, store page) belong to that product, both
  on its page and under its name in the footer `Games` column — never in the global footer row.
- Absolute, root-relative paths (`/assets/...`, `/products/<slug>/`) everywhere, so pages work
  at any depth.
- Anything that names a single game — hero art, the featured card, the homepage `og:image` —
  belongs to the flagship of the moment, not to the site. Revisit those three when a new
  flagship ships.

## Adding a new product

1. **Assets** — export to `assets/` as WebP, named `<slug>-*.webp`:
   `<slug>-icon.webp` (512²), `<slug>-feature.webp` (1024×500), plus screenshots (576×1024).
2. **Product page** — copy `products/wealthbound/index.html` to `products/<slug>/index.html` and
   update: `<title>`, description, `og:*`, canonical URL, `theme-color`, hero copy, tags, store
   buttons, screenshots, and the three feature points.
3. **Homepage block** — in `index.html`, add an `<article class="game-feature">` to `#games`,
   inside its own `.world` band. Alternate the image side with `game-feature-reverse`. Give it an
   `id` matching the slug. Add a row for it to the `.game-index` list at the top of `#games`
   (number, icon, name, one-line description, link to that `id`), in the same order as the
   bands, and give the row a `.game-index-<name>` class with the game's accent colour.
4. **Stages** — move the game's token in `.stage-list` (On paper → Prototype → Closed test →
   Live) whenever its stage changes. Each game appears in exactly one stage.
5. **Footer** — add a `.footer-product` block (product link + its store and legal links) to the
   `Games` column, in **every** page's footer (`index.html`, `press/index.html` and each
   `products/*/index.html`). On the product's own page mark its link `aria-current="page"`.
6. **Studio section** — keep the copy at studio level; it must keep working with three games in
   the catalog. Numbers in `.stat-list` must be facts, never estimates.
7. **Press kit** — in `press/index.html`, copy one `.press-game` block inside the `Games`
   section and swap its facts and images. Each screenshot tile links to a `.lightbox` block by
   id (`#shot-<game>-<name>`); copy those too and keep the ids unique. Studio-level material (description, factsheet, logo)
   stays in the section above and must not gain game-specific wording. A release with no press
   kit entry is invisible to anyone writing about it.
8. **Search and sharing** — add the page to `sitemap.xml`; give it a 1200×630 JPG share image
   `assets/og-<slug>.jpg` (from the store feature graphic) in its `og:image` tags; and copy the
   `application/ld+json` block from `products/wealthbound/index.html`, changing every fact
   (name, URLs, description, genre, players, languages, release month, rating). Facts only: never
   add ratings, review counts or download numbers that the page does not show.
9. **Check** — every width in the checklist below, every link, and that the new page has no
   `<style>` block, no `style=""` attribute and no hardcoded color outside `site.css`.

### A game that is not out yet

A game can be on the site before its release (Bloodrome was, from 22 December 2026 until 30 December 2026):

- `chip-test` instead of `chip-live`, no store button and no release date; the main button is YouTube.
- No `offers`, `installUrl` or `datePublished` in its structured data, and no press kit entry yet.
- On release day: store buttons and `chip-live` (home, product page), the "Live" stage, the "Games live" number, the
  at-a-glance strip and the FAQ on the homepage, the `offers` block, the Google Play link in every footer, a press kit
  entry and the dates in `sitemap.xml`, in both languages.

### Bloodrome

- First on the homepage: first `.world` band and first `.game-index` row, above DynamiteArena (owner's decision,
  26 December 2026).
- Its images show no blood, and its age line (18+) stands next to its name: the same pages show a PEGI 3 game.
- Each of its Google Play links on the site carries a source tag (`referrer=utm_source%3Dmainmodestudio.com…`; 2 January 2027), so
  the store reports tell visitors from the site apart. The campaign names the page: `ana_sayfa`, `oyun_sayfasi`, `basin_sayfasi`,
  `dynamitearena_sayfasi`, `wealthbound_sayfasi`. Keep the tag when a link is moved or copied. The structured data keeps the plain
  address.
- The gameplay loop above its band shows the game's words, so it comes in two languages:
  `bloodrome-loop-whirlwind-en-*` and `-tr-*`, 6.4 seconds each, encoded like the DynamiteArena loop below. It was
  recorded from the game itself (Godot `--write-movie`, 1920x1080, 30 fps, commit `5e3cb7e2`) with the game's own blood
  setting off: a heavy sword hit at the Bridge Road ring, then the Whirlwind against Indigo Bora.
- The seven screenshots come in two languages as well: `bloodrome-shot-<name>.webp` on the English pages and
  `bloodrome-shot-<name>-tr.webp` on the Turkish ones, with the same hero as the Play store set. The camp and the
  Whirlwind are not in that set; they are captured on their own, the Whirlwind with the game's own blood setting off.

### Landscape games

A game played in landscape (DynamiteArena) uses 1280×720 screenshots named
`<slug>-shot-<name>.webp`, plus a 1920×1080 `<slug>-shot-<name>-full.webp` that the press kit
links as the downloadable original. Use the wide variants instead of the phone ones:
`.device-stage` on the homepage (`.device-main` and `.device-side` hold two screenshots,
`.device-cutout` is a hero portrait; the gameplay loop plays in `.cinema` above it), `.product-stage-wide` and `.shot-grid-wide` on
the product page, `.press-assets-wide` in the press kit. Take the shots from the game's Play
store set so the site and the store match.

The homepage loop is 4–6 seconds of real gameplay, muted, shown full screen by `.cinema`. It is
cut from the game's own footage (DynamiteArena: the store-video takes in
`Desktop/Google Ads/DynamiteArena/video_cekim_*`, whose `.log` files list every chain and super by
time) as two H.264 MP4s with `+faststart`: `<slug>-loop-<name>-1080.mp4` (1920×1080, x264 CRF 29,
about 3 MB) for screens 1100px and wider, and `<slug>-loop-<name>-720.mp4` (1280×720, CRF 26, about
2 MB) for the rest, plus a 1920×1080 `<slug>-loop-<name>-1080-poster.webp`. Don't squeeze the size
further: gameplay full of blasts turns to mush below that quality (tested 2 Dec 2026). `home.js`
starts loading the clip only when it scrolls into view, pauses it off screen and never plays it
with reduced motion.

## Adding a DynamiteArena hero

Export the hero's full-body store render from the game repo
(`docs/concept/store_listing/hero_<hero>.png`, 1024×1536, transparent) to
`assets/dynamitearena-hero-<name>-full.webp` at 768×1152, which both pages use. Then copy the
hero's menu pick line from the game (`assets/audio/voices/<hero>_pick_1.wav` in the game repo)
to `assets/dynamitearena-voice-<name>.mp3` (mono, 64 kbps). Then add one `<li>` to the rail in
both pages (and their Turkish twins), giving the hero a `.tint-*` class of their own: the accent colour from the
game's `character_catalog.gd`, lightened if the spotlight button's dark text would drop below 4.5:1. Then update the
hero count (the roster line on both pages, the product page's tags and description, the press kit's Characters row):

- `index.html`: copy one `<li class="hero-card hero-card-pick tint-…">` with its
  `<button class="hero-pick" data-voice="…">`. Pressing it moves the hero into the spotlight
  above the rail; the spotlight's own "Hear" button plays the voice line.
- `products/dynamitearena/index.html`: copy one plain `<li class="hero-card tint-…">` with the
  `-full.webp` image; the card crops it to head and shoulders.

The rail scrolls, so nothing else changes.

## Turkish version (/tr/)

Every public page has a Turkish twin at the same path under `/tr/` (`/tr/`, `/tr/products/<slug>/`,
`/tr/press/`). Legal pages stay English only.

- A change to an English page's text or layout is made to its Turkish twin in the same commit.
  Copy the English markup and translate the text; keep classes, ids, `data-*` hooks and asset paths.
  Only a picture or clip with game text in it has its own Turkish copy (`-tr` in its name).
- In a Turkish page: `<html lang="tr">`, canonical and `og:url` on the `/tr/` address, `og:locale`
  `tr_TR` (alternate `en_US`), internal links to `/tr/…`, and the nav's language switch pointing to
  the English page (`EN`). English pages point to the Turkish one (`TR`).
- Both pages carry the same three `hreflang` links (`en`, `tr`, `x-default` = English), and
  `sitemap.xml` lists both with the same alternates.
- Words come from the games' own Turkish store listings, so the site matches the store: the heroes
  are Patlatıcı, Mıknatıs, Tuzakçı, Kalkanlı, Zıpzıp, Sakızcı, Fişek, Poyraz, Usta, Hokkabaz, Oyuncakçı,
  Dalgıç, Basçı and Saatçi; the campaign is "Macera". Hero
  voice lines are the same English exclamations as in the game. The spotlight button's label comes
  from `data-label` (`Hear {name}` / `Dinle: {name}`).
- Adding a product: also add `tr/products/<slug>/index.html`, its row in the Turkish game index and
  its pair in `sitemap.xml`.

## Search and sharing

- `robots.txt` allows everything and points to `sitemap.xml`, which lists every public page. The
  site is (to be) registered in Google Search Console; resubmit the sitemap there after adding a
  page.
- Structured data (`application/ld+json` in `<head>`): the home page describes the studio
  (`Organization`, `WebSite`); each product page describes its game (`VideoGame` +
  `MobileApplication`, with the Google Play link as `installUrl`) and its breadcrumb. Update it
  when a fact on the page changes (languages, players, rating). Check with Google's Rich Results
  Test after editing.
- Share cards: every page has a 1200×630 JPG `og:image` (WebP is not shown by every chat app),
  its size and alt text, `og:site_name` and `twitter:card` = `summary_large_image`.
- Speed: the home page's largest element is the hero art. Its entrance and the intro's logo
  animate brightness, blur and scale, never opacity from 0, because Largest Contentful Paint
  ignores invisible elements and would otherwise be measured late.

## Checklist before pushing

- [ ] Every internal link resolves (`/`, `/products/<slug>/`, footer legal links)
- [ ] Each page has a unique `<title>`, `description`, canonical and 1200×630 `og:image`, and is in `sitemap.xml`
- [ ] Images use `loading="lazy"` below the fold and have real `width`/`height`
- [ ] Alt text on every meaningful image, empty `alt=""` on decorative ones
- [ ] Layout verified at 1440, 1024, 768 and 375px: nothing wider than the screen, no cut-off text
