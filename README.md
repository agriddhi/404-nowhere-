# The 4:04 to Nowhere

> A haunted Victorian train for the page that doesn't exist.
> **404 Hackathon by haX.baby · World: Haunted · Transmission #002 · Built in the 24-hour sprint**

## The idea

You asked for a page that doesn't exist. The railway sells you a ticket to it anyway.

Visit any missing URL and you are standing on a Victorian platform at dusk; the departure board
lists your broken URL as the destination. You punch the ticket, the train goes into the tunnel, the
window shows a gallery of old photographs, the lamps go out — and then you find the brass key, open
the door, and pull the emergency chain. Dawn. Home. Relief.

The broken URL becomes the journey: destination, train number, coach, seat and key spot are all derived
from a hash of the requested path, deterministically. Two different missing URLs give two different
trips; the same URL gives the same one.

## Live / submission checklist (fill before submit)

- Live site: `https://YOUR_LIVE_URL`
- Broken URL (same host): `https://YOUR_LIVE_URL/ghost`, `https://YOUR_LIVE_URL/deep/lost/page`

## HTTP 404 (true, real)

- `app/not-found.tsx` is the App Router 404 — Next.js answers unmatched routes with **HTTP 404**.
- No catch-all routes, no rewrites, no redirects, no middleware for missing paths.
- Base layer (explanation, `Take me home`, `Go back`) is server-rendered before any JS runs.

## What's inside

- Scroll stage: native scroll + sticky stage + `--p` progress var; pure CSS per-scene opacity math.
- Acts: Platform → Carriage (ticket punch, original SVG conductor) → White light → Tunnel (photo
  gallery + fogged-window wipe) → Dark carriage (lantern search → key token) → Door & chain → Arrival.
- Side quests shipped: sound (WebAudio, silent by default, visible mute, `M` shortcut), did-you-mean
  (fuzzy), guestbook (local-first), souvenir ticket PNG, pocket-watch secret, console riddle.
- Calm/reduced-motion handled via CSS `prefers-reduced-motion` + Calm story path remains to be wired.

## Stack

- Next.js 16 (App Router, TS), React 19, CSS Modules + design tokens.
- Fonts via `next/font/google` (IM Fell English, Special Elite, Crimson Pro).
- Audio: WebAudio synthesis. Art: inline SVG + canvas. Photos: public-domain archive frames.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000, then visit any missing path such as `/ghost`.

## Verification results

| Check | Result |
|---|---|
| `curl -I` on missing shallow + nested → 404 | [ ] |
| `curl -I` on `/` → 200 | [ ] |
| DevTools Network (Doc) 404 + console clean | [ ] |
| Fresh-tab escape via Home/Back | [ ] |
| JS disabled → explanation + Home | [ ] |
| 360px, keyboard-only, reduced motion | [ ] |
| Offline reload of broken URL | [ ] |

## AI disclosure

> To be filled honestly by the humans (Gate 04).

| Tool | Used for |
|---|---|
| Claude (this agent) | scaffolding, engine, art code |

Human work: design, copy direction, testing, assets.

## Credits

- Fonts: IM Fell English, Special Elite, Crimson Pro (OFL); Noto Sans Devanagari / Gujarati (SIL OFL).
- Photographs: public-domain archive frames (see `CREDITS.md`).
- Audio: synthesised in-browser.

## Team

- solo · [handle]
