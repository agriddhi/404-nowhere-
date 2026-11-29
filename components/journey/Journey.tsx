"use client";

import { useEffect, useRef, useState } from "react";
import { seedFromPath, type PathSeed } from "@/lib/pathSeed";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { createEngine, type AudioEngine } from "@/lib/audio";
import { didYouMean } from "@/lib/fuzzy";
import { t, LOCALES, LOCALE_LABELS, LOCALE_NAMES, type Locale } from "@/lib/i18n";
import { downloadTicket } from "@/lib/ticket";
import { greetingFor, readVisitCount } from "@/lib/visits";
import StationArt from "./StationArt";
import FlapBoard from "./FlapBoard";
import Tunnel from "./Tunnel";
import GhostRunner from "./GhostRunner";
import DarkCarriage from "./DarkCarriage";
import DoorChain from "./DoorChain";
import styles from "./Journey.module.css";

/** SSR-safe neutral seed: renders "THIS LINE" until the real path is read post-mount. */
const NEUTRAL_SEED = seedFromPath("");

/** Scroll segments. Fog + game each own a window; boundaries ascending. */
const SEGMENTS = [0.15, 0.33, 0.36, 0.46, 0.56, 0.58, 0.82, 0.9];
/** Which scene each segment renders. */
const SEGMENT_TO_SCENE = [0, 1, 2, 3, 3, 3, 4, 5, 6];
const FOG_SEGMENT = 4;

export default function Journey() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [seed, setSeed] = useState<PathSeed>(NEUTRAL_SEED);
  const [segment, setSegment] = useState(0);
  const [punched, setPunched] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [arrived, setArrived] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [visitCount, setVisitCount] = useState(0);
  const [calm, setCalm] = useState(false);
  const [locale, setLocale] = useState<Locale>("en");
  const [watchClicks, setWatchClicks] = useState(0);
  const [secret, setSecret] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);
  const [tokens, setTokens] = useState({
    window: false,
    runner: false,
    key: false,
  });

  const act = SEGMENT_TO_SCENE[segment];
  const fogActive = segment === FOG_SEGMENT;

  useScrollProgress(wrapRef, stageRef, SEGMENTS, setSegment);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setCalm(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // locale: remember on device, reflect on <html lang>
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("t404.locale");
      if (saved && (LOCALES as string[]).includes(saved)) setLocale(saved as Locale);
    } catch {
      /* ignore */
    }
  }, []);
  const changeLocale = (l: Locale) => {
    setLocale(l);
    try {
      window.localStorage.setItem("t404.locale", l);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l;
    setAnnouncement(t(l, "home"));
  };

  // Read the broken path only after mount — never during SSR.
  useEffect(() => {
    const raw = window.location.pathname;
    const s = seedFromPath(raw);
    setSeed(s);
    setAnnouncement(
      `Destination board set to ${s.destination}. Requested path ${raw}.`,
    );

    // side quest 02: does this look like a near-miss of a real route?
    const guess = didYouMean(raw);
    if (guess && guess.path !== "/") setSuggestion(guess.path);

    setVisitCount(readVisitCount());

    // side quest 05: a message for whoever opens the console
    console.info(
      "%c THE 4:04 TO NOWHERE ",
      "background:#12090c;color:#9dff7a;font-family:monospace;padding:4px 8px;border:1px solid #b8863b",
    );
    console.info(
      "  The conductor's pocket watch runs slow. Four clicks, and it tells the truth.\n" +
        "  (_)|(_)\n" +
        "   @   @   — a night train, waiting at Platform NIL.",
    );
  }, []);

  // Never let focus rest inside a deactivated scene (aria-hidden/inert).
  useEffect(() => {
    const handler = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || typeof el.closest !== "function") return;
      const sec = el.closest("section");
      const active = sec?.getAttribute("data-active");
      if (sec && active !== "true") {
        const home = document.getElementById("escape");
        if (home && typeof home.focus === "function") home.focus();
      }
    };
    document.addEventListener("focusin", handler, true);
    return () => document.removeEventListener("focusin", handler, true);
  }, []);

  // Sound is OFF by default and never persisted as on.
  const toggleSound = () => {
    if (soundOn) {
      engineRef.current?.stop();
      engineRef.current = null;
      setSoundOn(false);
      setAnnouncement("Sound off.");
    } else {
      if (!engineRef.current) engineRef.current = createEngine();
      engineRef.current.start();
      setSoundOn(true);
      setAnnouncement("Sound on. Ambient station noise.");
    }
  };

  // Never keep playing in a background tab; never resume on our own.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && soundOn) {
        engineRef.current?.stop();
        engineRef.current = null;
        setSoundOn(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "m" || e.key === "M") toggleSound();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("keydown", onKey);
      engineRef.current?.stop();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundOn]);

  // Secret 1: four clicks on the pocket watch
  const clickWatch = () => {
    const n = watchClicks + 1;
    setWatchClicks(n);
    if (n >= 4 && !secret) {
      setSecret(true);
      setAnnouncement(
        "Secret found. The watch reads 4:04. Passengers who look closely are rarely lost for long.",
      );
    }
  };

  const goBack = (e: React.MouseEvent) => {
    if (window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  };

  const punch = () => {
    if (punched) return;
    setPunched(true);
    setAnnouncement("The conductor punches your ticket: 4:04.");
  };

  const grantWindowToken = () => {
    setTokens((t) => ({ ...t, window: true }));
    setAnnouncement("Token found: the fogged window.");
  };

  const grantRunnerToken = () => {
    setTokens((t) => ({ ...t, runner: true }));
    setAnnouncement("Token found: the corridor.");
  };

  const grantKeyToken = () => {
    setTokens((t) => ({ ...t, key: true }));
    setAnnouncement("Token found: the brass key.");
  };

  const skipToEnd = () => {
    setTokens({ window: true, key: true, runner: true });
    setAnnouncement(
      "The ghosts have been bribed. Do not ask with what. The door is open.",
    );
  };

  const arrive = () => {
    setArrived(true);
    setAnnouncement(
      "You have arrived at the only station that was ever really yours.",
    );
  };

  const scrollToP = (p: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const total = wrap.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: p * total,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const rideAgain = () => {
    setArrived(false);
    scrollToP(0);
  };

  const actNames = [
    "Platform",
    "Carriage",
    "Light",
    "Tunnel",
    "Corridor",
    "Dark",
    "Door",
  ];

  return (
    <>
      {/* Fixed HUD — always on screen, present in SSR HTML */}
      <nav className={styles.hud} aria-label="Station controls">
        <a className={styles.hudBtn} href="/" onClick={goBack}>
          {t(locale, "back")}
        </a>
        <span className={styles.actMarkers} aria-hidden="true">
          {actNames.map((name, i) => (
            <span
              key={name}
              className={i === act ? styles.markerOn : styles.marker}
              title={name}
            />
          ))}
        </span>
        <span className={styles.tokenRow}>
          {(
            [
              ["window", tokens.window],
              ["runner", tokens.runner],
              ["key", tokens.key],
            ] as const
          ).map(([name, got]) => (
            <span
              key={name}
              className={got ? styles.tokenGot : styles.tokenSlot}
            >
              <span className={styles.srOnly}>
                {name} token: {got ? "found" : "not found"}
              </span>
            </span>
          ))}
        </span>
        <button
          className={styles.hudBtn}
          onClick={toggleSound}
          aria-pressed={soundOn}
        >
          {soundOn ? t(locale, "soundOn") : t(locale, "soundOff")}
        </button>
        <span className={styles.langRow} role="group" aria-label={t(locale, "lang")}>
          {LOCALES.map((l) => (
            <button
              key={l}
              className={l === locale ? styles.langOn : styles.langBtn}
              aria-pressed={l === locale}
              aria-label={LOCALE_NAMES[l]}
              title={LOCALE_NAMES[l]}
              onClick={() => changeLocale(l)}
            >
              {LOCALE_LABELS[l]}
            </button>
          ))}
        </span>
        <a className={styles.hudBtn} id="escape" href="/">
          {t(locale, "home")}
        </a>
      </nav>

      <div
        className={styles.wrap}
        ref={wrapRef}
        data-calm={calm ? "true" : "false"}
        style={{ ["--scenes" as string]: 10 } as React.CSSProperties}
      >
        <div className={styles.stage} ref={stageRef}>
          {/* ============ ACT 1 · PLATFORM ============ */}
          <section
            className={styles.scenePlatform}
            aria-hidden={act !== 0}
            data-active={act === 0}
            inert={act !== 0}
          >
            <StationArt />
            <div className={styles.fog1} aria-hidden="true" />
            <div className={styles.fog2} aria-hidden="true" />
            <div className={styles.grain} aria-hidden="true" />

            <div className={styles.main}>
              <p className={styles.kicker}>
                <span className={styles.kickerRule} aria-hidden="true" />
                <span>Transweb Railway · Service Notice Nº 404</span>
                <span className={styles.kickerRule} aria-hidden="true" />
              </p>

              <FlapBoard destination={seed.destination} path={seed.path} />

              <div className={styles.codeRow}>
                <p className={styles.code} aria-hidden="true">
                  404
                </p>
                <span className={styles.stampMark} aria-hidden="true">
                  NOT FOUND
                </span>
              </div>

              <h1 className={styles.headline}>
                {t(locale, "headline")}
              </h1>
              <p className={styles.explain}>
                {t(locale, "explain")}
              </p>

              <div className={styles.actions}>
                <a className={styles.btnPrimary} href="/">
                  {t(locale, "home")}
                </a>
                <a className={styles.btnGhost} href="/" onClick={goBack}>
                  {t(locale, "goBack")}
                </a>
              </div>

              {suggestion && (
                <p className={styles.suggest}>
                  {t(locale, "didYouMean")}{" "}
                  <a className={styles.suggestLink} href={suggestion}>
                    {suggestion}
                  </a>
                  ?
                  <span className={styles.suggestSub}>
                    {t(locale, "suggestSub")}
                  </span>
                </p>
              )}

              <div className={styles.cueRow}>
                <span className={styles.cueRule} aria-hidden="true" />
                <span>{t(locale, "journeyContinues")}</span>
                <span className={styles.cueArrow} aria-hidden="true">
                  ↓
                </span>
              </div>
            </div>
          </section>

          {/* ============ ACT 2 · CARRIAGE ============ */}
          <section
            className={styles.sceneCarriage}
            aria-hidden={act !== 1}
            data-active={act === 1}
            inert={act !== 1}
          >
            <div className={styles.carriageInterior} aria-hidden="true">
              <div className={styles.windowGlow} />
              <div className={styles.seatLine} />
            </div>
            <div className={styles.railTop} aria-hidden="true" />
            <div className={styles.railBottom} aria-hidden="true" />

            <div className={styles.carriageContent}>
              <Conductor />

              <div className={styles.dialogue}>
                <p className={styles.conductorName}>THE CONDUCTOR</p>
                <p className={styles.line}>{greetingFor(visitCount)}</p>
                <p className={styles.line}>
                  “Ticket, please. No — the other one. The one you do not know
                  you have.”
                </p>

                <div className={styles.ticket} data-punched={punched}>
                  <p className={styles.ticketTop}>
                    NIGHT LINE · {seed.platform}
                  </p>
                  <p className={styles.ticketDest}>{seed.destination}</p>
                  <p className={styles.ticketMeta}>
                    TRAIN {seed.trainNumber} · COACH {seed.coach} · SEAT{" "}
                    {seed.seat}
                  </p>
                  <p className={styles.ticketMeta}>ONE WAY · NOT VALID FOR RETURN</p>
                  {punched && <span className={styles.punchHole} aria-hidden="true" />}
                  {punched && (
                    <p className={styles.stamp} aria-hidden="true">
                      4:04
                    </p>
                  )}
                </div>

                <div className={styles.actions}>
                  <button
                    className={styles.btnPrimary}
                    onClick={punch}
                    disabled={punched}
                  >
                    {punched ? "Ticket punched" : "Punch the ticket"}
                  </button>
                </div>
                {secret && (
                  <p className={styles.secretLine}>
                    “Passengers who look closely are rarely lost for long.”
                  </p>
                )}
                <div className={styles.watchZone}>
                  <button
                    className={styles.watchBtn}
                    onClick={clickWatch}
                    aria-pressed={secret}
                    aria-label="Pocket watch of the conductor"
                  >
                    ⌛
                  </button>
                </div>
                <p className={styles.hint}>
                  {punched
                    ? "“Four oh four. A popular destination. No one has returned to complain.”"
                    : "The conductor waits, punch in hand."}
                </p>
              </div>
            </div>
          </section>

          {/* ============ ACT 3 · WHITE LIGHT → DARK ============ */}
          <section
            className={styles.sceneLight}
            aria-hidden={act !== 2}
            data-active={act === 2}
            inert={act !== 2}
          >
            <div className={styles.bloomWrap} aria-hidden="true">
              <div className={styles.bloomFill} />
            </div>
            <div className={styles.darkVeil} aria-hidden="true" />
          </section>

          {/* ============ ACT 4 · TUNNEL ============ */}
          <section
            className={styles.sceneTunnel}
            aria-hidden={act !== 3}
            data-active={act === 3}
            inert={act !== 3}
          >
            <div className={styles.tunnelSky} aria-hidden="true" />
            <div className={styles.tunnelGround} aria-hidden="true" />
            <p className={styles.sceneNote} aria-hidden="true">
              The lamps go out one by one. Somewhere ahead, the tunnel keeps
              everything the web forgot.
            </p>
            <Tunnel
              onWindowToken={grantWindowToken}
              fogActive={fogActive}
            />
            <p className={styles.tunnelCaption}>
              {seed.path
                ? "Outside, the archive of the line slides past: everything you almost asked for."
                : "Outside, the archive of the line slides past."}
            </p>
          </section>

          {/* ============ ACT 5 · THE CORRIDOR (own full act) ============ */}
          <section
            className={styles.sceneGame}
            aria-hidden={act !== 4}
            data-active={act === 4}
            inert={act !== 4}
          >
            <GhostRunner active={act === 4} onWin={grantRunnerToken} />
          </section>

          {/* ============ ACT 6 · DARK CARRIAGE ============ */}
          <section
            className={styles.sceneDark}
            aria-hidden={act !== 5}
            data-active={act === 5}
            inert={act !== 5}
          >
            <DarkCarriage
              seed={seed}
              hasKey={tokens.key}
              onKeyToken={grantKeyToken}
            />
          </section>

          {/* ============ ACT 7 · DOOR & CHAIN ============ */}
          <section
            className={styles.sceneDoor}
            aria-hidden={act !== 6}
            data-active={act === 6}
            inert={act !== 6}
          >
            <DoorChain
              tokens={tokens}
              onSkip={skipToEnd}
              onArrive={arrive}
              scrollToP={scrollToP}
            />
          </section>
        </div>
      </div>

      {/* ============ ARRIVAL ============ */}
      {arrived && (
        <div className={styles.arrival} role="region" aria-label="Arrival">
          <div className={styles.dawnArt} aria-hidden="true">
            <span className={styles.dawnSun} />
            <span className={styles.dawnCanopy} />
            <span className={styles.dawnTrack} />
          </div>

          <p className={styles.arrivalEyebrow}>Arrived · 04:04 · dawn</p>
          <h2 className={styles.arrivalTitle}>
            {t(locale, "arrived")}
          </h2>
          <p className={styles.arrivalSub}>
            The address you asked for was never built — but the way home is one
            step long, and you already know it.
          </p>

          <div className={styles.stub} aria-hidden="true">
            <span className={styles.stubDest}>{seed.destination}</span>
            <span className={styles.stubMeta}>
              TRAIN {seed.trainNumber} · COACH {seed.coach} · SEAT {seed.seat} ·
              ONE WAY
            </span>
            <span className={styles.stubStamp}>4:04</span>
          </div>

          <div className={styles.actions}>
            <a className={styles.btnPrimary} href="/">
              {t(locale, "home")}
            </a>
            <button className={styles.btnGhost} onClick={rideAgain}>
              Ride again
            </button>
            <button
              className={styles.btnGhost}
              onClick={() =>
                downloadTicket({
                  destination: seed.destination,
                  path: seed.path,
                  trainNumber: seed.trainNumber,
                  coach: seed.coach,
                  seat: seed.seat,
                  platform: seed.platform,
                })
              }
            >
              Download my ticket
            </button>
          </div>
        </div>
      )}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

/* ---------- Original inline SVG art (drawn for this project) ---------- */
function Conductor() {
  return (
    <svg
      className={styles.conductor}
      viewBox="0 0 200 320"
      role="img"
      aria-label="A faceless conductor in a long coat and top hat, pocket watch in hand"
    >
      {/* top hat */}
      <path d="M62 74 h76 l-6 -46 a32 20 0 0 0 -64 0 z" fill="#0d0a09" stroke="#f1e6d6" strokeWidth="2" />
      <ellipse cx="100" cy="76" rx="56" ry="9" fill="#0d0a09" stroke="#f1e6d6" strokeWidth="2" />
      {/* blank face */}
      <ellipse cx="100" cy="104" rx="26" ry="30" fill="#12090c" stroke="#f1e6d6" strokeWidth="2" />
      {/* coat */}
      <path d="M56 300 q4 -110 44 -150 q40 40 44 150 z" fill="#0d0a09" stroke="#f1e6d6" strokeWidth="2" />
      {/* lapels */}
      <path d="M100 152 l-16 66 16 14 16 -14 z" fill="#12090c" stroke="#f1e6d6" strokeWidth="1.5" />
      {/* arm + pocket watch */}
      <path d="M142 176 q26 24 18 62" fill="none" stroke="#f1e6d6" strokeWidth="2" />
      <circle cx="158" cy="246" r="14" fill="#12090c" stroke="#b8863b" strokeWidth="2.5" />
      <line x1="158" y1="246" x2="158" y2="237" stroke="#9dff7a" strokeWidth="2" />
      <line x1="158" y1="246" x2="165" y2="250" stroke="#9dff7a" strokeWidth="2" />
    </svg>
  );
}
