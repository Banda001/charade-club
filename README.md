# Charade Club 🎭

**Stop talking. Start acting.**

Charade Club is a fast, colourful, act-it-out party game for one shared phone (or laptop), made for Zambia. Pick a deck built for your people, split into teams, pass the phone to the actor, and score as many prompts as you can before the clock runs out.

No sign-ups, no backend, no app store — just static files that run in the browser and work offline once loaded.

**Play now:** <https://charade-club.jb938047.workers.dev> · **Source:** <https://github.com/Banda001/charade-club>

## Features

- **11 curated decks, 40 prompts each** — first date, date night, the group chat, youth fellowship, Bible stories, family, kids, office, chisanyama nights, match day and movie night — all written with a Zambian voice (nshima, load shedding, minibuses, kwacha, Chipolopolo and more).
- **First Date deck** — a clean, playful deck made for a couple on their official first date. Two players? Use two teams of one: one acts, the other guesses, then swap.
- **Everything Mix** — all 440 prompts in one giant shuffled deck.
- **Deck Studio** — build, edit and delete your own decks right in the browser. Add `| easy`, `| medium` or `| hard` to any line to set its difficulty; decks are saved to `localStorage`.
- **Flexible game setup** — 2–4 teams with editable names, 30/45/60/90/120-second turns, 1–4 turns per team, 0/2/3/5/unlimited skips, and Mix/Easy/Medium/Hard difficulty (with a graceful fallback if a deck has no prompts at that level).
- **Fair word bag** — prompts never repeat until the whole pool is used, including across skips and turns.
- **Built for a loud room** — huge readable prompt card, tap **Got it!** for +1, spend skips, pause and auto-pause when the tab is hidden, screen wake lock while playing, timer warning beeps, Web Audio sound effects (no audio files), haptics on supported phones, confetti finale.
- **Keyboard friendly** — `Space` = Got it!, `S` = skip, `P` or `Esc` = pause/resume. Focused buttons still work natively.
- **Installable and offline-ready** — web manifest, SVG icons and a network-first service worker that caches the app shell in production.
- **Polished design system** — warm paper palette, heavy ink borders, offset hard shadows, self-hosted fonts, responsive down to small phones, and `prefers-reduced-motion` support.

## The decks

| Deck | Vibe | Prompts |
| --- | --- | --- |
| First Date | Official first date | 40 |
| Date Night | Couples | 40 |
| The Group Chat | Friends | 40 |
| Youth Night | Youth fellowship | 40 |
| Bible Stories | Bible stories | 40 |
| Family Game Night | Family night | 40 |
| Kids' Corner | Kids | 40 |
| Office Party | Work party | 40 |
| Chisanyama & Chill | Food lovers | 40 |
| Match Day | Sports fans | 40 |
| Screen Time | Movie night | 40 |
| Everything Mix | Surprise me | 440 unique prompts |

Every built-in deck is balanced by difficulty (easy / medium / hard) so the Difficulty option is meaningful out of the box. Kids' Corner is weighted toward younger players.

## Quick start

Requires **Node.js 20+** (22 LTS or newer recommended).

```bash
npm install       # installs Wrangler for deploying (the site itself has zero runtime deps)
npm run dev       # http://localhost:4173
npm test          # unit tests for the pure game engine
npm run check     # project checks: files, asset references, syntax, deck data, config
```

`npm run dev` uses a tiny zero-dependency static server (`scripts/dev-server.mjs`) that serves `public/` with `no-store` headers. `npm run dev -- 8080` picks another port.

## Playing

1. **Pick a deck** on the home screen and hit *Play this deck* to open setup.
2. **Set the scene** — teams, turn timer, turns per team, difficulty and skips. Settings and team names are remembered on the device.
3. **Pass the phone to the actor** on the active team. They hold the phone facing away from their teammates, tap *I'm the actor — start!*, and act out each prompt.
4. **Tap Got it!** for +1 point, or **Skip** to pass on a prompt (skips are limited per turn).
5. When the timer hits zero — or the actor ends the turn early from the pause screen — the next team is up. After the final turn, the standings screen declares the champion (or a tie, or a glorious 0–0 draw).

House rules: no spoken words, no spelling, no mouthing, no pointing at objects in the room. Gestures, faces and questionable dance moves are all fair game.

### Playing as a pair (or on a first date)

The game needs two teams, so two people play as **two teams of one**. On your turn you hold the phone and act; the other person guesses, and you tap **Got it!** when they get it. Then swap. It is a great icebreaker on a first date — try the **First Date** deck, pick something short like 30 or 45 seconds and keep it light.

> **Keyboard:** `Space` Got it! · `S` skip · `P` / `Esc` pause · `Esc` or `P` again resumes. Shortcuts are disabled while a dialog is open or the pause menu is showing (except resume).

## Deck Studio

Open **Build your own deck** from the deck grid (or use *Edit deck* on any deck you made).

- Give the deck a name, an emoji and a colour, plus an optional description.
- Add one prompt per line. Default difficulty is medium; append `| easy`, `| medium` or `| hard` to override it.
- Minimum 3 prompts, maximum 200; prompts are capped at 60 characters; duplicates are skipped automatically; invalid suffixes are reported by line number.
- Decks save to `localStorage` (`charade-club:decks:v1`) and survive reloads on that browser/device. Settings live under `charade-club:settings:v1`.
- *Edit deck* / *Delete* on the setup screen works only for your own decks. Built-in decks stay read-only so they can't be broken.

If browser storage is blocked (for example, strict private browsing), decks and settings still work for the current session and the app tells you they won't persist.

Great custom deck ideas: your kitchen party crew, your komboni WhatsApp group, your church youth camp, your work team or your family's inside jokes.

## Project structure

```text
charade-club/
├─ public/                     # deployed static assets
│  ├─ index.html               # app shell, dialogs, meta/OG tags
│  ├─ styles.css               # full responsive design system
│  ├─ js/
│  │  ├─ data.js               # curated decks, team/deck palettes, emojis
│  │  ├─ engine.js             # pure game logic (testable, no DOM)
│  │  └─ app.js                # state, views, router, input, sound, runtime
│  ├─ assets/fonts/            # self-hosted woff2 fonts + OFL licenses
│  ├─ icons/icon.svg           # app icon
│  ├─ favicon.svg
│  ├─ manifest.webmanifest     # PWA manifest
│  ├─ sw.js                    # network-first service worker
│  └─ _headers                 # CSP + security headers (Cloudflare)
├─ scripts/
│  ├─ dev-server.mjs           # local static server
│  └─ check.mjs                # project health checks
├─ tests/
│  └─ engine.test.mjs          # node:test unit tests
├─ .github/workflows/deploy.yml
├─ wrangler.jsonc              # Cloudflare Workers static assets config
└─ package.json
```

## Architecture notes

- **No framework, no build step.** Native ES modules, one global stylesheet and a tiny hash router (`#/`, `#/setup/<deckId>`, `#/studio`, `#/studio/<deckId>`, `#/play`). Hash routing means refreshes and deep links work on any static host; `wrangler.jsonc` also enables single-page-application fallback.
- **Pure rules in `engine.js`.** Shuffling, the fair `WordBag`, the round-major schedule, standings, time formatting, studio parsing and deck sanitizing are pure functions with 16 unit tests.
- **Runtime state in `app.js`.** A single `state` object drives rendering. Rendering uses safe `esc()`-escaped templates; every user-entered value (team names, deck names, prompts, descriptions) is escaped.
- **Timing.** The turn clock is driven by `requestAnimationFrame` against a `performance.now()` deadline so it stays accurate even if frames are dropped; pause stores the remaining milliseconds. The clock keeps running if the device sleeps, but the screen is kept awake with Wake Lock where supported and the game auto-pauses when the tab is hidden.
- **Sound.** All effects are synthesised with the Web Audio API on first user gesture — no audio files to download.
- **Validation on load.** Custom decks read from `localStorage` pass through `sanitizeCustomDeck()` (IDs, palette colours, emoji length, prompt limits, text lengths), so hand-edited or stale storage can't inject HTML or break the UI.
- **Security headers.** `public/_headers` sets a strict CSP (`script-src 'self'`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and long-lived font caching. All assets, including fonts, are same-origin.
- **Service worker** is registered only in secure production contexts (not localhost), and uses network-first with cache fallback so updates arrive immediately when online. Bump `CACHE` in `public/sw.js` when shipping big changes.

## Testing

```bash
npm test       # 16 unit tests (node:test, no dependencies)
npm run check  # 1,400+ static checks across files, links, syntax, deck data and config
```

The unit tests cover deck data integrity (11 decks × 40 prompts, 440 unique overall), the First Date deck, Zambian voice guardrails, uniqueness, the word bag's no-repeat behaviour, schedule order, standings/ties/zero-score cases, time formatting, studio parsing limits and deck sanitizing (including a reload round-trip).

## Deploying to Cloudflare

The repo is configured for **Cloudflare Workers Static Assets** (assets-only Worker — no server code, free tier friendly).

`wrangler.jsonc`:

```jsonc
{
  "name": "charade-club",
  "compatibility_date": "2026-12-26",
  "assets": {
    "directory": "./public",
    "not_found_handling": "single-page-application"
  },
  "observability": { "enabled": true }
}
```

### From your machine

```bash
npx wrangler login     # opens the browser to authorise Cloudflare
npm run deploy         # wrangler deploy → https://charade-club.<your-subdomain>.workers.dev
```

This repo is live at **<https://charade-club.jb938047.workers.dev>**.

Check the config without deploying with `npx wrangler deploy --dry-run --outdir dist`.

To use a custom domain, add a `routes` entry in `wrangler.jsonc` or attach it in the Cloudflare dashboard under the Worker's **Settings → Domains & Routes**.

### Automatically from GitHub Actions

`.github/workflows/deploy.yml` runs tests and checks on every push and pull request. On pushes to `main`, it deploys to Cloudflare when these two repository secrets exist:

| Secret | Where to get it |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → *Edit Cloudflare Workers* template (or a token with **Workers Scripts: Edit** and **Account Settings: Read**) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → account ID in the right sidebar / URL |

If the secrets are missing, the deploy job is skipped with a notice — tests still run and pass. You can also trigger the workflow manually from the **Actions** tab (`workflow_dispatch`).

### Other static hosts

Because routing is hash-based, the `public/` folder also works as-is on GitHub Pages, Netlify, Vercel, Cloudflare Pages or any static file host. Cloudflare-specific security headers in `public/_headers` only apply when hosted on Cloudflare (or copied to the equivalent host config).

## Making it yours

- **Add or tweak prompts:** edit `public/js/data.js`. Built-in decks are plain arrays of `[text, level]` pairs (`1` = easy, `2` = medium, `3` = hard). `npm run check` verifies each deck's fields, limits, duplicates and difficulty levels. Deck IDs must be lowercase letters with optional single hyphens (e.g. `first-date`).
- **Keep it local:** the game is built for Zambian English speakers. Prefer nshima over pizza, minibuses over subways, Chipolopolo over the NFL, and keep prompts actable. A unit test checks that the decks keep their Zambian voice.
- **Colours and emojis:** team colours live in `TEAM_COLORS`, studio options in `DECK_COLORS` and `DECK_EMOJIS` (also in `data.js`). If you add a studio colour, add it to `validColors` in `engine.js` too — `npm run check` verifies every palette colour survives the sanitizer.
- **Design tokens:** fonts, colours, borders, shadows and easing curves are CSS custom properties at the top of `public/styles.css`.
- **Adding a new built-in deck** updates the hero stats and deck count if you adjust the numbers in `app.js`; `tests/engine.test.mjs` and `scripts/check.mjs` expect 11 built-in decks and 440 prompts (update them if you intentionally change the line-up).

## Accessibility & browser support

- Semantic landmarks, skip link, labelled controls, live regions for scores/countdown/toasts, visible focus styles, `aria-pressed` on toggles and `aria-label` updates on the skip button.
- Native `<dialog>` for How to play and confirmations; the pause overlay is an in-page dialog that makes the play area `inert` and traps focus logically while paused.
- Reduced-motion users get instant transitions, no confetti, no ticker/hero animations and auto-scrolling jumps instead of smooth scrolls.
- Wake Lock, vibration and Web Audio are progressive enhancements — everything still works if they're unsupported or denied.
- Targets current Chrome, Edge, Firefox and Safari (including iOS Safari 16.4+ for `<dialog>` and `inert`).

## Privacy

Everything runs in your browser. There are no accounts, analytics, cookies, network requests to third parties or remote fonts. Custom decks and settings never leave the device.

## Credits

- Typefaces: **Bricolage Grotesque**, **DM Sans** and **Caveat**, self-hosted from `public/assets/fonts/` under the SIL Open Font License 1.1 (license files included alongside the fonts).
- Design, prompts, code and chaos by [Banda001](https://github.com/Banda001) — proudly made for Zambia. 🇿🇲
