# The 4:04 to Nowhere

> A haunted Victorian train for the page that does not exist.
> **404 Hackathon by haX.baby · World: Haunted · Transmission #002 · Built in the sprint**

## The idea

You asked for a page that does not exist. The railway sells you a ticket to it anyway.

Visit any missing URL and you are standing on a Victorian platform at dusk; a brass split-flap board
lists your broken URL as the destination. You punch the ticket, the train goes into the tunnel, the
window shows a gallery of archive photographs, you find a token in the fog, run the ghost corridor,
find a brass key in the dark, open the door, pull the chain — and dawn arrives. Home. Relief.

The broken URL becomes the journey: destination, train number, coach, seat and key spot are derived
from a hash of the requested path. Same URL → same trip; different URL → a different one.

## HTTP 404 (true, real)

- app/not-found.tsx is the App Router 404 — Next.js answers unmatched routes with HTTP 404.
- No catch-all routes, no rewrites, no redirects, no middleware for missing paths.
- SSR base layer (explanation, Take me home, Go back, destination board) is in the HTML before any JS.

## What is inside

- Scroll stage: native scroll + sticky stage + --p; pure-CSS per-scene opacity math; no scroll-jacking.
- Acts: Platform → Carriage (ticket punch, original SVG conductor) → White light → Tunnel (window
  photo gallery + fogged-window wipe + ghost-runner game) → Dark carriage (lantern → key token) →
  Door & chain → Arrival (dawn + souvenir ticket PNG).
- Calm / reduced-motion: honours prefers-reduced-motion; scenes become linear panels, no animation.
- Side quests shipped: sound (WebAudio synthesis, silent by default, visible mute, M, pauses on
  hidden tab), did-you-mean fuzzy matching, local-first guestbook (/guestbook), souvenir ticket,
  pocket-watch secret, console riddle, conductor visit memory, keyboard-operable fog wipe & lantern,
  moving-train parallax, scroll progress rail.
- Real routes: /, /credits, /guestbook.
- Accessibility: keyboard-first, 44px targets, focus management (nothing rests in hidden scenes),
  aria-live, inert, >=4.5:1 contrast, prefers-reduced-motion, no scroll-trap. SSR works with JS off.
- Performance: no runtime deps beyond React, inline SVG art, WebP archive photos, CSS-driven motion.

## Stack

- Next.js 16 (App Router, TypeScript), React 19, CSS Modules + design tokens.
- Fonts via next/font/google (IM Fell English, Special Elite, Crimson Pro).
- Audio: WebAudio synthesis. Art: inline SVG + canvas. Photos: public-domain archive frames.

## Run locally

    npm install
    npm run build
    npm run start      # open http://localhost:3000 and visit e.g. /ghost

## Live / submission (fill before submit)

- Live site: https://YOUR_LIVE_URL
- Broken URL (same host): https://YOUR_LIVE_URL/ghost , https://YOUR_LIVE_URL/deep/lost/page

## Verification (run against the live URL)

    curl -s -o /dev/null -w "%{http_code}\n" URL/nope
    curl -s -o /dev/null -w "%{http_code}\n" URL/deep/nested
    curl -s -o /dev/null -w "%{http_code}\n" URL/            # 200
    curl -s -o /dev/null -w "%{http_code}\n" URL/icon.svg    # 200

| Check | Local | Live |
|---|---|---|
| real HTTP 404 shallow + nested + probe paths | PASS | [ ] |
| real routes + assets 200 | PASS | [ ] |
| SSR base layer, no-JS escape, fresh-tab escape | PASS | [ ] |
| console clean (only honest 404 + intentional info) | PASS | [ ] |
| keyboard-only, 360px, reduced-motion | partial | [ ] |

## AI disclosure

Built with a capable coding agent inside the sprint window; see the submission form.

| Tool | Used for |
|---|---|
| AI coding agent | scaffolding, engine, art code, copy drafting, research |

Human work: concept, direction, testing, assets, final copy, deployment, submission.

## Credits

- Fonts: IM Fell English, Special Elite, Crimson Pro (SIL OFL).
- Photographs: public-domain / CC0 archive frames — see CREDITS.md (The Metropolitan Museum of Art
  Open Access, Wikimedia Commons). Per-frame source + license in public/tunnel/photos.json.
- Audio: synthesised in-browser with Web Audio (no files). Art: original inline SVG/canvas.

## Team

solo · haX.baby 404 Hackathon.
