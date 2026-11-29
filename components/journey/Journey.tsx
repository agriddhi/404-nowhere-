"use client";

import { useEffect, useRef, useState } from "react";
import { seedFromPath, type PathSeed } from "@/lib/pathSeed";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import Tunnel from "./Tunnel";
import DarkCarriage from "./DarkCarriage";
import DoorChain from "./DoorChain";
import styles from "./Journey.module.css";

/** SSR-safe neutral seed: renders "THIS LINE" until the real path is read post-mount. */
const NEUTRAL_SEED = seedFromPath("");

/** Fine-grained scroll segments (the fogged window owns its own segment). */
const SEGMENTS = [0.14, 0.3, 0.36, 0.44, 0.64, 0.78, 0.94];
/** Which scene each segment renders. */
const SEGMENT_TO_SCENE = [0, 1, 2, 3, 3, 3, 4, 5];
const FOG_SEGMENT = 4;

export default function Journey() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [seed, setSeed] = useState<PathSeed>(NEUTRAL_SEED);
  const [segment, setSegment] = useState(0);
  const [punched, setPunched] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [arrived, setArrived] = useState(false);
  const [tokens, setTokens] = useState({
    window: false,
    runner: false,
    key: false,
  });

  const act = SEGMENT_TO_SCENE[segment];
  const fogActive = segment === FOG_SEGMENT;

  useScrollProgress(wrapRef, stageRef, SEGMENTS, setSegment);

  // Read the broken path only after mount — never during SSR.
  useEffect(() => {
    const s = seedFromPath(window.location.pathname);
    setSeed(s);
    setAnnouncement(
      `Destination board set to ${s.destination}. Requested path ${window.location.pathname}.`,
    );
  }, []);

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

  const actNames = ["Platform", "Carriage", "Light", "Tunnel", "Dark", "Door"];

  return (
    <>
      {/* Fixed HUD — always on screen, present in SSR HTML */}
      <nav className={styles.hud} aria-label="Station controls">
        <a className={styles.hudBtn} href="/" onClick={goBack}>
          ← Back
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
        <a className={styles.hudBtn} id="escape" href="/">
          Take me home
        </a>
      </nav>

      <div
        className={styles.wrap}
        ref={wrapRef}
        style={{ ["--scenes" as string]: 9 } as React.CSSProperties}
      >
        <div className={styles.stage} ref={stageRef}>
          {/* ============ ACT 1 · PLATFORM ============ */}
          <section
            className={styles.scenePlatform}
            aria-hidden={act !== 0}
            data-active={act === 0}
            inert={act !== 0}
          >
            <div className={styles.lamp} aria-hidden="true" />
            <div className={styles.fog1} aria-hidden="true" />
            <div className={styles.fog2} aria-hidden="true" />
            <div className={styles.grain} aria-hidden="true" />

            <div className={styles.main}>
              <p className="eyebrow">Night transmission · no response</p>

              <div className={styles.board} aria-label="Destination board">
                <p className={styles.boardLabel}>DESTINATION</p>
                <p className={styles.boardDest}>
                  {seed.destination.split("").map((ch, i) => (
                    <span
                      key={i}
                      className={styles.flap}
                      style={{ animationDelay: `${i * 45}ms` }}
                    >
                      {ch === " " ? "\u00A0" : ch}
                    </span>
                  ))}
                </p>
                <p className={styles.boardPath}>
                  requested: {seed.path || "—"}
                </p>
              </div>

              <p className={styles.code}>404</p>
              <h1 className={styles.headline}>
                This destination does not exist.
              </h1>
              <p className={styles.explain}>
                The page you asked for was never built — or the line closed
                before it opened. Nothing is wrong with you; the address is.
              </p>

              <div className={styles.actions}>
                <a className={styles.btnPrimary} href="/">
                  Take me home
                </a>
                <a className={styles.btnGhost} href="/" onClick={goBack}>
                  Go back
                </a>
              </div>

              <p className={styles.cue}>The journey continues below ↓</p>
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

            <div className={styles.carriageContent}>
              <Conductor />

              <div className={styles.dialogue}>
                <p className={styles.conductorName}>THE CONDUCTOR</p>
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
            <div className={styles.tunnelAwait}>
              <p className={styles.tunnelText}>
                The lamps go out one by one. Somewhere ahead, the tunnel keeps
                everything the web forgot.
              </p>
            </div>
          </section>

          {/* ============ ACT 4 · TUNNEL ============ */}
          <section
            className={styles.sceneTunnel}
            aria-hidden={act !== 3}
            data-active={act === 3}
            inert={act !== 3}
          >
            <Tunnel onWindowToken={grantWindowToken} />
            <p className={styles.tunnelCaption}>
              {seed.path
                ? "Outside, the archive of the line slides past: everything you almost asked for."
                : "Outside, the archive of the line slides past."}
            </p>
          </section>

          {/* ============ ACT 5 · DARK CARRIAGE ============ */}
          <section
            className={styles.sceneDark}
            aria-hidden={act !== 4}
            data-active={act === 4}
            inert={act !== 4}
          >
            <DarkCarriage
              seed={seed}
              hasKey={tokens.key}
              onKeyToken={grantKeyToken}
            />
          </section>

          {/* ============ ACT 6 · DOOR & CHAIN ============ */}
          <section
            className={styles.sceneDoor}
            aria-hidden={act !== 5}
            data-active={act === 5}
            inert={act !== 5}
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
          <p className={styles.arrivalEyebrow}>Arrived · dawn</p>
          <h2 className={styles.arrivalTitle}>
            You have arrived at the only station that was ever really yours.
          </h2>
          <p className={styles.arrivalSub}>
            The line is quiet now. The address you asked for was never built —
            but you know the way home, and it is only one step long.
          </p>
          <div className={styles.actions}>
            <a className={styles.btnPrimary} href="/">
              Take me home
            </a>
            <button className={styles.btnGhost} onClick={rideAgain}>
              Ride again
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
