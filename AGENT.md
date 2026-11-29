# AGENT.md — The 4:04 to Nowhere

> Instructions for the AI coding agent building this project. Read this whole file before writing any code. It is the source of truth. If this file and your instincts disagree, follow this file. If something is genuinely ambiguous, make the smallest reasonable assumption, write it into `README.md` under "Assumptions", and keep going. Do not stop to ask questions unless you are fully blocked.

---

## 0. Humans-only tasks (you cannot do these; leave clear TODOs and keep the build working without them)

1. **Photos.** Download 12–15 public-domain Victorian-era photos (see §12) into `public/tunnel/`. Until then, generate placeholder frames with `scripts/make-placeholders.mjs` (sepia noise + frame number) so everything builds and works.
2. **Upstash Redis (free) env vars** for the guestbook and passenger counter: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. The app MUST work without them (graceful fallback, see §9.1).
3. **Native-speaker review** of Hindi and Gujarati strings. Log every non-English string in `TRANSLATION_REVIEW.md`.
4. **Deploy** to Vercel and run the verification in §14 against the live URL.
5. **AI disclosure** in the README must be filled in honestly by the humans (Gate 04).

---

## 1. The competition (hard constraints)

Event: **haX.baby 404 Hackathon**. Deliverable: **one deployed custom error page** served for any missing route. 24-hour sprint. Window closes **30 Nov, 17:17 IST**. Teams of 1–3. Any web stack.

**World chosen: HAUNTED** ("The Last Transmission" family: static, distance, restraint). Our original place inside it: a Victorian train that never reaches the station you asked for.

> The brief lists "an abandoned railway departure board where only one midnight platform still leads to your homepage" as *inspiration only*. Our project must go far beyond a departure board. The departure board is only Act 1.

### Mandatory pass/fail gates (fail one and we cannot be ranked)

| Gate | Requirement | How we guarantee it |
|---|---|---|
| 01 | Any invented URL (shallow `/ghost` and nested `/deep/lost/page`) shows our custom experience | `app/not-found.tsx`, no catch-all routes, no rewrites |
| 02 | Document status is **HTTP 404** (DevTools Network → Doc, and `curl -I`) | Next.js App Router native 404; never redirect, never SPA-catch-all |
| 03 | Built inside the 24h sprint | Commit early and often, meaningful messages, no code predating kickoff (29 Nov 17:17 IST) |
| 04 | Honest AI and asset disclosure | README "AI disclosure" + "Credits" filled with real info |

### Rubric (100 pts) and where we earn it

| Pts | Criterion | Our plan |
|---|---|---|
| 30 | Weirdness & originality | Path-aware journey: the broken URL *becomes* the train's destination, the conductor, the key location. Varies per URL and per visit count. Original story logic, not a template |
| 20 | Helpfulness while lost | Persistent "Take me home" + "Back", server-rendered plain explanation, fuzzy "did you mean", works with JS off |
| 20 | Craft & code quality | Clean TS repo, README, zero console errors, no broken assets, 360px to desktop |
| 15 | Delight & interaction | Ghost-runner game, fogged-window wipe, lantern search, chain pull, souvenir ticket PNG |
| 15 | Accessibility & performance | Keyboard everything, Calm mode, reduced motion, AA contrast, budgets in §10 |

Tie-breakers: weirdness first, helpfulness second. Protect both.

### Rules to never violate
- No jumpscares, no loud or sudden audio, **audio starts OFF**, visible mute always.
- No malware, trackers, analytics, crypto, pop-up traps, third-party scripts. No gore, no hateful or explicit content. Creepy ≠ cruel.
- Don't copy the Lunar / Clover Lane / Side B sample themes.
- No flashing faster than 3 times per second (WCAG 2.3.1). One white flash maximum, replaced by a crossfade in Calm/reduced-motion mode.

---

## 2. The concept

**Title:** *The 4:04 to Nowhere*
**Tone:** Victorian bureaucratic horror. Dry, polite, uncanny. The railway company regrets everything and apologises for nothing.
**Feeling:** gaslight amber, soot, fog, film grain, brass. Unease that builds slowly, then relief at arrival.

The visitor requested a URL that does not exist. The railway sells them a ticket to it anyway.

### The journey (one continuous scroll; deeper scroll = deeper into the place)

Progress `p` runs 0 → 1 over the scroll container (~900vh desktop, ~1000vh mobile; the main path should take 60–90 s of steady scrolling). Games and puzzles are **optional side-events** that do NOT block scrolling, but the final door needs all 3 tokens (with a Skip, see §8.6).

| Act | p range | What happens |
|---|---|---|
| 1 Platform | 0.00–0.12 | Victorian station at dusk. Departure board shows destination = the broken URL (path-derived, see §5). A faded enamel notice on the wall: **"IN CASE OF EMERGENCY, PULL THE CHAIN."** (Easy to miss. It pays off later.) Steam, gas lamp flicker. |
| 2 Carriage | 0.12–0.28 | Scrolling boards the train. A faceless conductor (top hat, blank face, pocket watch) asks for your ticket. Interaction: **punch the ticket** (drag ticket to conductor, or press a button). Conductor says something off. Train starts to move, window parallax begins. |
| 3 White light | 0.28–0.34 | Train accelerates. Whistle. Screen blooms to white (single slow bloom, not a strobe), then dims into the tunnel. |
| 4 Tunnel | 0.34–0.80 | Window shows a continuous gallery of old photographs sliding past ("the history of the lost": stations, crowds, trains, platforms, gradually drifting from real to dreamlike via filters/glitch). Events: lamp flickers (0.40), **fogged window** puzzle (0.50), conductor's seat is empty and his ticket-punch is left behind (0.58), **ghost corridor runner** (0.66), lamp dies (0.74). The passenger's worry grows: copy shifts from calm to uneasy. |
| 5 Dark carriage | 0.80–0.97 | Almost black. Lantern light follows the pointer/keys. Find the **brass key** (token 3). With all 3 tokens, the **hidden door** in the wall slides open, revealing the **alarm chain**. |
| 6 Arrival | state-driven | Pull the chain: brake screech (soft), single bloom, then dawn-coloured **HOME** station. Relief. Primary button **Take me home**. Souvenir ticket download. Guestbook prompt. Credits link. |

The final photo in the tunnel is a dark window reflection with the passenger's own silhouette (hat, SVG) captioned "You are here."

### Tokens (3 brass tokens in a pocket HUD)
1. **Window token**: wipe the fogged window (Act 4).
2. **Runner token**: survive the ghost corridor (Act 4).
3. **Key token**: find it in the dark carriage (Act 5). Its hiding spot depends on the URL (see §8.5).

---

## 3. Tech stack

- **Next.js (latest stable), App Router, TypeScript**, deployed on **Vercel**.
- Styling: **CSS Modules or Tailwind** (pick one, stay consistent). Heavy use of CSS variables for the palette.
- Scroll engine: **custom `useScrollProgress` hook** (native scroll + `position: sticky` stage). GSAP ScrollTrigger is allowed only if the custom hook proves insufficient; if used, credit it. **Never hijack wheel/touch events, never use scroll-jacking libraries (no Lenis).**
- Graphics: inline SVG + CSS for station, train, conductor, ghosts. Canvas 2D for the runner and fog-wipe. No video, no Three.js.
- Audio: **WebAudio synthesis only** (no audio files, so no licensing and works offline).
- Guestbook/counter: **Upstash Redis REST** (`@upstash/redis`) behind Next route handlers, with fallback.
- Fonts via `next/font/google` (self-hosted at build): **IM Fell English** (display), **Special Elite** (ticket/HUD), **Crimson Pro** (body), **Noto Sans Devanagari** and **Noto Sans Gujarati** (i18n). All OFL; credit in README.
- Offline: hand-written `public/sw.js`.

### File tree (target)

```
app/
  layout.tsx            # fonts, <RegisterSW/>, lang handling, skip link
  page.tsx              # "/" Booking Office (200): short in-world intro, links to sample 404s, credits
  not-found.tsx         # THE 404: SSR base layer + <Journey/>
  credits/page.tsx      # real route (fuzzy target)
  guestbook/page.tsx    # real route (fuzzy target): list notes + form
  api/notes/route.ts    # GET/POST guestbook
  api/passengers/route.ts
components/
  journey/Journey.tsx   # state machine + layout
  journey/Stage.tsx     # sticky stage, scene layers
  journey/acts/*.tsx    # Platform, Carriage, WhiteLight, Tunnel, DarkCarriage, Arrival
  journey/Conductor.tsx
  journey/FoggedWindow.tsx
  journey/GhostRunner.tsx
  journey/Lantern.tsx
  journey/Chain.tsx
  journey/Hud.tsx       # tokens, mute, language, Calm mode, Skip, Home/Back (always visible)
  journey/Ticket.tsx    # ticket + PNG export
  calm/CalmStory.tsx    # linear no-motion version
lib/
  pathSeed.ts  fuzzy.ts  i18n.ts  audio.ts  progress.ts  notes.ts  visits.ts
public/
  tunnel/*.webp  tunnel/photos.json  sw.js  favicon.svg
scripts/make-placeholders.mjs
README.md  AGENT.md  TRANSLATION_REVIEW.md  CREDITS.md
```

---

## 4. The 404 mechanics (Gate 01 and 02: the part that can disqualify us)

1. A missing route must render `app/not-found.tsx` with **real status 404**. Next.js does this automatically for unmatched routes. Do **not**:
   - add `[...slug]` / `[[...slug]]` catch-alls (if ever unavoidable, call `notFound()` for unknown slugs),
   - add `rewrites`/`redirects` that send unknown paths to `/` or `/404`,
   - add middleware that redirects unknown paths,
   - use a client-side router fallback that renders our page on a real route.
2. **Server-rendered base layer is mandatory.** `not-found.tsx` is a server component that always outputs, in plain HTML with no JS needed: an `<h1>` ("404 · This line does not exist"), a 2-sentence human explanation, a `Take me home` link to `/`, and a `<noscript>` note. The `<Journey/>` client component hydrates on top. Someone who skips everything or has JS disabled still knows what broke and how to leave.
3. **Reading the broken path:** do NOT rely on `usePathname()` alone (the prerendered not-found shell may report a placeholder). In the client component read `window.location.pathname` after mount (via `useSyncExternalStore` or `useEffect`) and render a neutral fallback ("this line") during SSR to avoid hydration mismatch.
4. Page metadata for the 404: `title: "404 · The 4:04 to Nowhere"`, `robots: { index: false }`.
5. `/` must be a normal 200 page with real assets returning 200 (judges check).
6. **Service Worker must never change the status online** (see §9.4).
7. Verification commands (run against production URL before every submission; all must show `404`, and `/` must show `200`):

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://YOUR_SITE/ghost
curl -s -o /dev/null -w "%{http_code}\n" https://YOUR_SITE/deep/lost/page
curl -s -o /dev/null -w "%{http_code}\n" "https://YOUR_SITE/a/b/c?x=1"
curl -s -o /dev/null -w "%{http_code}\n" https://YOUR_SITE/
curl -I https://YOUR_SITE/this-route-does-not-exist
```

Also check in a browser: DevTools → Network → filter Doc → hard reload → status 404, console clean.

---

## 5. Path-aware behaviour (our biggest weirdness lever)

Normalise the path: lowercase, strip query/hash, trim slashes, decode safely (try/catch), cap at 80 chars, **escape everything rendered** (use React text nodes only; never `dangerouslySetInnerHTML`).

Derive deterministically from a hash of the normalised path (`lib/pathSeed.ts`, e.g. FNV-1a 32-bit + a seeded PRNG like mulberry32):
- **Train number** (e.g. `40417`) and **platform** (never a real one: "Platform 9¾"-style is forbidden, invent your own like "Platform ∅").
- **Destination board text** = the last 1–2 path segments, uppercased, e.g. `/deep/lost/page` → `LOST PAGE`.
- **Seat / coach** on the ticket.
- **Key hiding spot** (one of 6 carriage hotspots, §8.5).
- Conductor line variant.

Same URL → same journey. Different URL → visibly different details. That is what judges see when they mistype two URLs.

### Visit memory (the "still surprises on the third visit" criterion)
`lib/visits.ts` keeps a visit count in `localStorage` (try/catch, handle unavailable storage). Conductor greeting:
- 1st visit: "First time on the line? How refreshing."
- 2nd: "You again. The tunnel remembers you."
- 3rd+: "Welcome back, passenger. Your seat has been kept warm. We do not know by what."

### Special-cased probe paths (still HTTP 404!)
Alternate conductor lines for common scanner/curious paths:
`/admin`, `/wp-admin`, `/wp-login.php`, `/login`, `/.env`, `/robots.txt`-like probes, `/api`, `/test`. Examples:
- `/admin` → "There is no administrator aboard, sir. Only passengers. And the conductor."
- `/wp-login.php` → "This is a railway, sir, not a weblog."
- `/.env` → "Secrets are kept in the left luggage office. We have lost the key."

### "It knows the way back" (side quest 02)
Real routes manifest in `lib/fuzzy.ts`: `/` (home, synonyms: home, index, main, start, station), `/guestbook` (synonyms: notes, wall, messages, comments, feedback), `/credits` (synonyms: about, thanks, attribution, license, team). Use Levenshtein distance + prefix match + synonym lookup on each path segment. If best score passes the threshold, the conductor squints at the board: *"Did you mean Platform `/guestbook`?"* with a link. If nothing matches, offer Home only. Never auto-redirect.

---

## 6. Scroll engine spec

- Outer container `height: calc(var(--scenes) * 100dvh)`; inner `Stage` is `position: sticky; top: 0; height: 100dvh; overflow: hidden`.
- `useScrollProgress(ref)`: single passive scroll listener (or `requestAnimationFrame` loop while visible), writes `--p` (0..1) on the stage element and updates a React ref (not state) for per-frame values; promote to state only at act boundaries.
- Helper `range(p, a, b)` → clamped 0..1 with easing, used for every transform. Scrolling back up must rewind the story seamlessly (everything is a pure function of `p` plus token state).
- Animate only `transform` and `opacity`. Use `will-change` sparingly. Parallax layers: sky/fog, far hills, poles, near fence, window frame. Rail "clack" speed and window-slide speed derive from scroll velocity.
- Use `IntersectionObserver` / progress thresholds to mount heavy pieces (runner, fog canvas, lantern) only when in range; unmount after.
- The page must remain fully scrollable at all times; no `overflow: hidden` on body.

---

## 7. Design system

### Palette (all body text ≥ 4.5:1 contrast on its background)
```
--soot:        #0d0a09   /* blackout */
--smoke:       #1a1411
--bone:        #f1e6d6   /* text, station lettering */
--gaslight:    #e8a54b   /* lamp glow, accents */
--brass:       #b8863b   /* tokens, ticket, chain */
--verdigris:   #5f8f84   /* tunnel mood */
--ink-red:     #ff5c61   /* warnings, notice, stamps (use sparingly) */
--dawn:        #f6c98f   /* arrival only; warm relief */
```

### Effects
Film grain overlay (tiny tiled noise, CSS only or inline SVG filter, static in Calm mode), vignette, slow fog drift, lamp flicker (irregular, ≤ 2 Hz), chromatic aberration on late-tunnel photos, sepia → desaturated → slightly cyan drift on the photo gallery. Subtle "film frame" jitter on photos only when motion is allowed.

### Creepy-but-kind writing rules
Short sentences. Polite menace. Never explicit. The unease comes from wrongness (an empty seat, a punched ticket that says 4:04, a window reflecting nobody), not gore. The ending is warm.

### Sound (WebAudio, synthesised, `lib/audio.ts`)
- `AudioContext` is created **only** after the visitor clicks "Sound: Off → On". Default state every visit: OFF. Do not persist "on".
- Master gain ≤ 0.25, 400 ms fade in/out.
- Layers: low drone (55 Hz saw → lowpass, slow LFO); rail clack (filtered noise bursts, tempo follows scroll velocity); distant whistle; wood creak (noise sweep); lamp buzz; chain rattle; brake screech (band-passed glide, ≤ 600 ms, ≈ −12 dB); arrival chord.
- **No voices, no screams, no sudden spikes.**
- Visible mute button, always on screen, `aria-pressed`, keyboard shortcut `M`. Pause audio on `visibilitychange`.

---

## 8. Interactive pieces

### 8.1 Ticket punch (Act 2)
Drag the ticket onto the conductor (pointer events) **or** press the "Show ticket" button (keyboard equivalent). Conductor punches a hole shaped like `4:04`. Ticket shows: train number, destination (broken path), coach/seat (from seed), "ONE WAY · NOT VALID FOR RETURN". This ticket becomes the souvenir in §8.7.

### 8.2 Fogged window (Token 1, Act 4)
Canvas covered in condensation. Pointer/touch wipes it (destination-out brush). Behind the fog, a brass token and a faint handwritten hint. Keyboard/AT alternative: a button "Wipe the glass" that clears in steps (repeat presses or hold), announced via `aria-live="polite"`. Token awarded when ≥ 40% cleared.

### 8.3 Ghost runner (Token 2) — the jumping game
Side-scrolling endless runner on a canvas inside the sticky stage, themed as a ghost-filled corridor between carriages.
- Logical canvas 800×300, scaled to fit, DPR capped at 2.
- Player: a small silhouette in a top hat running on the floor. **Jump** with Space / ArrowUp / W / click / tap (hold = slightly higher). Fixed-timestep loop (60 Hz) with `requestAnimationFrame`.
- Obstacles: low translucent ghosts (wavy-bottomed shapes, hollow eyes, not gory) sliding in at varying gaps; occasional lantern-flame pickups (cosmetic score).
- "Candles" = lives (start 3). Hit a ghost → lose a candle, brief invulnerability. Lose all → gentle restart, no punishment text.
- Win: reach **250 m** → Token 2 + ghosts dissolve into steam.
- Kindness rules: after 1 failed run show **Assist mode** (slower, 5 candles); after 2 show **Skip this part** (awards token, with a wry line: *"The ghosts have been bribed. Do not ask with what."*).
- Pause automatically on blur/`visibilitychange`. In reduced-motion/Calm mode do not auto-start; offer Start and Skip.
- Optional: `navigator.vibrate(30)` on hit (mobile, try/catch).
- Screen-reader: `aria-label` on the canvas region explaining the game and pointing at the Skip button; the game itself is not required for completion.

### 8.4 Dark carriage and lantern (Act 5)
Near-black scene; a radial-gradient mask follows pointer/touch; arrow keys move the lantern for keyboard users. Six hotspots (invisible buttons, visible focus ring when focused): *seat cushion, luggage rack, window ledge, gas lamp, ticket rack, floor boards*. Tab cycles them; the lantern jumps to the focused one; `aria-live` announces "You find: nothing / a button / the brass key".

### 8.5 Key location depends on the URL
`keySpot = seed % 6`. Different broken URL → different hiding spot. (Judges will not notice unless they test, but it supports the "no two 404s the same" story.) Other five spots reveal small eerie trinkets, one per spot (e.g., a cold cup of tea, a child's glove, a note in the guestbook style).

### 8.6 Door, tokens, skip
HUD shows 3 token slots. When all 3 are collected, a keyhole glows; the wall panel slides open and the chain drops into view.
- If the visitor reaches the end of Act 5 without all tokens, show a gentle, clear panel listing the missing tokens with buttons to jump straight to each activity.
- **"Show me the way out" button** (always in the HUD menu): grants all tokens and opens the door immediately. This is a feature, not a cheat. No one is ever locked out.

### 8.7 Chain pull and arrival
- Pointer: drag the chain downward past a threshold with spring resistance; rattle sound; on release past threshold, trigger arrival.
- Keyboard/AT: focus the chain button, **hold Space/Enter ~1.2 s** (visible progress ring), or press once if Calm mode is on.
- Arrival: brake screech (soft), single white bloom (crossfade in Calm mode), then dawn palette **HOME** station sign, birdsong-free silence (relief through contrast), text: *"You have arrived at the only station that was ever really yours."* Buttons: **Take me home** (primary), **Download my ticket**, **Leave a note** (guestbook), **Credits**.
- **Souvenir ticket PNG:** render via `<canvas>` (no external lib): train number, destination = broken path, passenger number (§9.7), date, seat, "ARRIVED · PULLED THE CHAIN". Triggers a download with `a[download]`. This is the "moment people screenshot."

---

## 9. Side quests (all six, plus extras)

### 9.1 The guestbook of the lost
- UI: notes appear as scratches/luggage tags on the carriage window or a corkboard-like wall; form with 140-char limit, label "Leave a note for the next person who gets lost. Keep it kind."
- `GET /api/notes?limit=20` returns newest first. `POST /api/notes` body `{ text, lang }`.
- Server validation: trim, collapse whitespace, 3–140 chars, strip control characters, **reject URLs/emails/phone-like patterns**, small profanity/hate blocklist, honeypot field `website` must be empty, per-IP rate limit (hash the IP, `INCR` + `EXPIRE` 60 s, max 3/min). Store with `LPUSH` + `LTRIM` to 200 entries. Respond with JSON only.
- Render with text nodes only. No HTML ever.
- **Fallback with no env vars or on error:** show ~10 seeded notes written by us (below) and store new notes in `localStorage` only, with the UI saying "Your note stays in this carriage." Never throw.
- Seed notes (edit freely, keep them eerie but kind): "Seat 12 is warm. Don't ask why." · "The conductor is nicer than he looks." · "I found the key under the lamp. Be brave." · "Whoever reads this: you are almost out." · "Third window. Trust the fog." · "I ran from the ghosts and they waved." · "It's okay to be lost. Pull the chain when ready." · "The tunnel photographs knew my grandmother." · "Say hello to the empty seat." · "Home is further than it looks, and nearer."
- Provide a documented way to delete a note (Upstash console or REST) in the README. No admin UI.

### 9.2 It knows the way back
See §5 (fuzzy matching and "Did you mean").

### 9.3 Sound, with a mute
See §7. Mute button in HUD, `M` shortcut, default OFF.

### 9.4 Works offline
`public/sw.js`, registered in production only, from `components/RegisterSW.tsx` mounted in `layout.tsx`.
- **Navigation requests: network-first.** Online behaviour must be identical to no SW (true 404 status preserved). If the response is an HTML document with `status === 404`, store a clone with `cache.put('/__offline-404', response)`. If the network fails, respond with that cached 404 document; if none cached, respond with a tiny inline offline HTML page (still with Home link and an explanation).
- **Static assets: stale-while-revalidate** for same-origin `GET` of `/_next/static/`, `/tunnel/`, fonts and icons.
- **Cache warming:** after the SW becomes active, the page posts `performance.getEntriesByType('resource')` same-origin URLs to the SW, which fetches and `put`s them, so first-ever-offline works without a second visit.
- Use `clients.claim()` and `skipWaiting()`; version the cache name; delete old caches on `activate`.
- API calls (`/api/*`) are never cached.
- Test: DevTools → Application → Service Workers → Offline → reload a broken URL → the full experience still loads (games, audio synthesis and Calm mode work; guestbook falls back to local).

### 9.5 A secret for the curious
Implement at least three, all subtle:
1. **Pocket watch:** the conductor's watch is clickable. Set/click it so it reads **4:04** (or click it 4 times, then 4 more) → a hidden compartment opens containing a "lost property" tag and a tiny secret line: *"Passengers who look closely are rarely lost for long."* Awards a small hidden badge in the HUD.
2. **Console message:** `console.info` an ASCII train plus a one-line riddle and a hint about the pocket watch. (`info`, not `error`: console must stay free of errors/warnings.)
3. **Konami code** (↑↑↓↓←→←→BA): the conductor takes off his hat (nothing underneath, polite wave) and the train briefly runs with the lamp on.
4. Probe-path jokes (§5).

### 9.6 Lost in three languages
English, **Hindi (हिन्दी)**, **Gujarati (ગુજરાતી)**. Language switcher in the HUD (EN / हिं / ગુ), default from `navigator.language`, set `document.documentElement.lang`, remember choice in `localStorage`. Translate **all escape-critical copy first** (what broke, Home, Back, Skip, mute, tokens), then conductor lines, notice board, puzzle hints, arrival text. Use the right fonts and avoid clipping with generous `line-height`. Do not machine-translate sloppily; keep sentences short and natural.

Seed strings (verify with native speakers, log in `TRANSLATION_REVIEW.md`):

| Key | English | Hindi | Gujarati |
|---|---|---|---|
| what_broke | 404 · This line does not exist. The page you asked for was never built, or it has already left the station. | 404 · यह पटरी मौजूद नहीं है। आप जो पेज ढूँढ रहे थे, वह या तो कभी बना ही नहीं, या स्टेशन छोड़कर जा चुका है। | 404 · આ પાટા અસ્તિત્વમાં નથી. તમે જે પેજ શોધી રહ્યા હતા તે કાં તો ક્યારેય બન્યું જ નથી, અથવા સ્ટેશન છોડીને જતું રહ્યું છે. |
| home | Take me home | मुझे घर ले चलो | મને ઘરે લઈ જાઓ |
| back | Go back | वापस जाएँ | પાછા જાઓ |
| notice | In case of emergency, pull the chain. | आपातकाल में ज़ंजीर खींचें। | કટોકટીમાં સાંકળ ખેંચો. |
| skip | Show me the way out | मुझे बाहर का रास्ता दिखाओ | મને બહાર જવાનો રસ્તો બતાવો |
| sound_on | Sound: on | आवाज़: चालू | અવાજ: ચાલુ |
| sound_off | Sound: off | आवाज़: बंद | અવાજ: બંધ |
| ticket_prompt | Ticket, please. | टिकट, कृपया। | ટિકિટ, મહેરબાની કરીને. |
| arrived | You have arrived at the only station that was ever really yours. | आप उस इकलौते स्टेशन पर पहुँच गए हैं जो सचमुच आपका था। | તમે એ એકમાત્ર સ્ટેશન પર પહોંચી ગયા છો જે ખરેખર તમારું હતું. |

### 9.7 Extras (implement after P0/P1; each is small)
- **Passenger counter:** `POST /api/passengers` once per session after arrival (`INCR passengers`); show "You are passenger no. N of the lost." Fallback: hide the line.
- **Souvenir ticket PNG** (§8.7).
- **Time-aware conductor:** use the visitor's local clock ("It is 2:17 a.m. Most passengers are asleep.") without storing or sending it anywhere.
- **Haptics:** short vibration on chain pull and ghost hit (try/catch).
- **Calm mode** (§10) doubles as a showcase of care.
- **Credits page** as a real route (fuzzy target) listing every photo and font.

---

## 10. Accessibility and performance (15 pts, plus Gate-adjacent)

- First focusable element: **"Skip to Take me home"** link. HUD buttons always reachable: Home, Back (`history.length > 1 ? history.back() : location.assign('/')`), Language, Sound, Calm, Show me the way out.
- Every interactive piece has a keyboard path and `aria-live` feedback. Focus rings visible (≥ 3:1). Hit targets ≥ 44px.
- **Calm mode** (auto-enabled by `prefers-reduced-motion: reduce`, also a manual toggle): replaces the scroll animation with `CalmStory`, a linear list of illustrated panels (static SVG + text), no parallax, no flicker, no bloom (crossfade only), games offered with Skip. The story still ends at Home.
- Contrast ≥ 4.5:1 for text. Never put dim text on near-black (`--bone` on `--soot` minimum). Dark-carriage hint text uses `--bone`, not grey.
- Semantics: one `<h1>`, landmarks (`header`, `main`), `lang` set correctly (also on inline Hindi/Gujarati spans), meaningful `alt` on every photo plus a caption.
- **Performance budgets:** JS for the 404 route ≤ 200 kB gzipped; tunnel photos 12–15 × ≤ 120 kB WebP at ≤ 1280 px wide; first 3 photos eager, rest `loading="lazy"`, `decoding="async"`; fonts `display: swap`, subset; no third-party requests at runtime except none (guestbook is same-origin); target Lighthouse mobile Performance ≥ 85, Accessibility ≥ 95, zero console errors/warnings; page usable at 360px width.
- Test on a throttled "Slow 4G" profile in DevTools: base HTML + explanation + Home link must appear before any heavy asset.

---

## 11. Build phases and priorities

Work in this order, committing after each step (`feat:`, `fix:`, `docs:`). Ship deployable increments early.

**P0 (must exist before anything fancy):**
1. Scaffold Next.js (TS, App Router), Vercel config, lint, `.gitignore`.
2. `/` Booking Office page (200) + `app/not-found.tsx` SSR base layer + persistent Home/Back. **Deploy and run the curl checks now.**
3. Path normalisation + seed (`pathSeed.ts`) and destination board.
4. Scroll stage + Acts 1–3 + conductor + ticket punch.
5. Tunnel with photos (placeholders OK) + events + dark carriage skeleton + chain pull + arrival + Take me home.
6. Calm mode / reduced-motion linear story. HUD with Skip. README v1.

**P1 (the wow):**
7. Fogged window, ghost runner, lantern + key hotspots, tokens and door.
8. Sound engine + mute. Three languages. Fuzzy "Did you mean". Visit memory. Probe paths.
9. Souvenir ticket PNG.

**P2 (depth):**
10. Guestbook API + UI with fallback. Passenger counter.
11. Service worker offline. Secrets (watch, console, Konami).
12. Credits page, polish (grain, aberration, copy), perf pass.

**Cut order if time runs out (cut from the bottom, never the top):** Konami → counter → time-aware lines → lantern hotspots variety → guestbook server (keep local fallback) → offline SW → sound variety. **Never cut:** real 404, SSR base layer, Home/Back, Calm mode, README, disclosure, accessibility basics.

Reserve the **last 2 hours** for QA (§14) and the README. Deploy continuously; don't discover hosting problems at 17:00.

---

## 12. Assets and credits

**Photographs (human-sourced, public domain only):** Library of Congress (Free to Use), Wikimedia Commons (public domain / CC0 categories, e.g. historic railway stations, Victoria Terminus, Howrah, Victorian railways), Internet Archive, British Library public-domain Flickr, Smithsonian Open Access. For each photo record in `public/tunnel/photos.json`:

```json
{ "file": "01.webp", "alt": "...", "caption": { "en": "...", "hi": "...", "gu": "..." }, "source": "...", "sourceUrl": "...", "license": "Public domain", "credit": "..." }
```

Never invent a source URL or license. If unknown, mark `"license": "TODO verify"` and flag it in `CREDITS.md`. Process: resize to ≤ 1280 px wide, WebP q≈70, strip metadata. Style them with CSS filters (sepia, contrast, vignette, grain) rather than baking effects in.

**Everything else is original or synthesised** (SVG art by us, audio via WebAudio). Libraries and fonts go in `CREDITS.md` and the README.

---

## 13. Copy library (English seeds, extend with hi/gu)

Conductor (calm to uneasy):
- Platform notice: "In case of emergency, pull the chain."
- Boarding: "Ticket, please. No, the other one. The one you do not know you have."
- After punch: "Four oh four. A popular destination. No one has returned to complain."
- Tunnel start: "Do keep your hands inside the window. The window is not ours."
- Mid-tunnel: "Those photographs are of previous passengers. Do not wave."
- Empty seat: *(no speech: the seat is empty, a punched ticket on the cushion)*
- Dark carriage hint: "Third window. Trust the fog." / "The lamp remembers what the dark forgets."
- Arrival: "Welcome home. We apologise for nothing."

Page microcopy stays plain and helpful. The poetry is in the journey, the escape explanation is never cryptic.

---

## 14. Acceptance checklist (do all of this, and write results into the README "Verification" section)

- [ ] `curl` shows **404** for: `/ghost`, `/deep/lost/page`, `/a/b/c?x=1`, `/x.html`, `/.env`; **200** for `/`, `/credits`, `/guestbook`.
- [ ] DevTools Network (Doc filter) confirms 404 on two invented URLs; **zero console errors/warnings**.
- [ ] Fresh tab, zero history, open a broken URL → "Take me home" works; "Back" falls back to `/`.
- [ ] JS disabled: explanation + Home link visible.
- [ ] Two different broken URLs give visibly different destination/train number; same URL repeats consistently.
- [ ] 360px width: no horizontal scroll, no clipped text (check Hindi and Gujarati too).
- [ ] Keyboard-only: complete the whole journey, including all three tokens and the chain, without a mouse.
- [ ] `prefers-reduced-motion: reduce` → Calm mode, no flashing, still reaches Home.
- [ ] Sound starts OFF; mute is visible; `M` works; no sound before the first click.
- [ ] Offline test passes (§9.4) and online status is still 404.
- [ ] Runner: playable on touch and keyboard; Assist and Skip appear as specified.
- [ ] Guestbook: posting works with env vars; the fallback works without; no HTML injection (`<img onerror>` renders as plain text).
- [ ] Lighthouse mobile: Perf ≥ 85, A11y ≥ 95; contrast audit clean.
- [ ] README complete: stack, local run, 404 routing explanation, verification results, story, assumptions, AI disclosure, credits.
- [ ] Git history shows steady commits after kickoff; repo public; live URL public.

---

## 15. Things you must NOT do

- Do not make the 404 a redirect or a client-only route; do not return 200 for unknown URLs, ever.
- Do not auto-play audio or flash the screen rapidly.
- Do not trap the visitor: Home and Back always visible and working.
- Do not use real people's likenesses in generated art, copyrighted characters, or unverified-license images.
- Do not add analytics, trackers, or third-party runtime scripts.
- Do not fabricate credits, licenses, or AI-disclosure statements. If unsure, leave a visible `TODO` for the humans.
- Do not leave `console.log` noise, dead code, or unused dependencies.
- Do not spend the first 6 hours polishing Act 1. Get a complete, deployable journey first; then deepen.
