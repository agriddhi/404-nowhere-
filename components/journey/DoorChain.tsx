"use client";

import { useRef } from "react";
import styles from "./DoorChain.module.css";

const HOLD_MS = 900;

export default function DoorChain({
  tokens,
  onSkip,
  onArrive,
  scrollToP,
}: {
  tokens: { window: boolean; key: boolean; runner: boolean };
  onSkip: () => void;
  onArrive: () => void;
  scrollToP: (p: number) => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);

  const missing: { label: string; go: () => void }[] = [];
  if (!tokens.window)
    missing.push({
      label: "the fogged window token",
      go: () => scrollToP(0.5),
    });
  if (!tokens.key)
    missing.push({
      label: "the brass key token",
      go: () => scrollToP(0.85),
    });
  if (!tokens.runner)
    missing.push({
      label: "the ghost-run token (optional — the door opens without it)",
      go: () => scrollToP(0.7),
    });

  const open = tokens.window && tokens.key;

  const tick = (t0: number) => {
    const el = btnRef.current;
    if (!el) return;
    const f = Math.min(1, (performance.now() - t0) / HOLD_MS);
    el.style.setProperty("--hold", String(f));
    if (f >= 1) {
      stop();
      onArrive();
      return;
    }
    rafRef.current = requestAnimationFrame(() => tick(t0));
  };

  const start = () => {
    if (rafRef.current || !open) return;
    rafRef.current = requestAnimationFrame(() => tick(performance.now()));
  };

  const stop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    btnRef.current?.style.setProperty("--hold", "0");
  };

  return (
    <div className={styles.doorway}>
      <div className={styles.panel} data-open={open}>
        <div className={styles.keyhole} aria-hidden="true" />
        <p className={styles.panelText}>
          {open
            ? "The door yields. Behind it, the emergency chain hangs where it has always hung — warm, as if someone held it a moment ago."
            : "A brass door stands in the dark, two locks empty. The line only opens for passengers who have collected what it dropped."}
        </p>
      </div>

      {open ? (
        <div className={styles.chainArea}>
          <button
            ref={btnRef}
            className={styles.holdBtn}
            onPointerDown={start}
            onPointerUp={stop}
            onPointerLeave={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                start();
              }
            }}
            onKeyUp={stop}
            onContextMenu={(e) => e.preventDefault()}
          >
            <span className={styles.holdLabel}>
              Press and hold to pull the chain
            </span>
          </button>
          <p className={styles.fine}>Hold for a second. It is heavier than it looks.</p>
        </div>
      ) : (
        <div className={styles.locked}>
          <p className={styles.missingTitle}>The door needs:</p>
          <ul className={styles.missingList}>
            {missing.map((m) => (
              <li key={m.label}>
                <button className={styles.jumpBtn} onClick={m.go}>
                  {m.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button className={styles.skipBtn} onClick={onSkip}>
        Show me the way out →
      </button>
    </div>
  );
}
