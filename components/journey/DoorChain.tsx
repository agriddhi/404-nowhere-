"use client";

import { useEffect, useState } from "react";
import styles from "./DoorChain.module.css";

/**
 * Act 7 · THE DOOR & THE CHAIN.
 *
 * Honest, clearly-guided escape. When the two required tokens are
 * collected the brass door opens; the emergency chain is unmistakable.
 * A single clear PULL takes you to arrival. Keyboard + pointer + no-JS
 * fallback. A "Show me the way out" escape is always available so no
 * one is ever trapped.
 */

type Props = {
  tokens: { window: boolean; key: boolean; runner: boolean };
  onSkip: () => void;
  onArrive: () => void;
  scrollToP: (p: number) => void;
};

export default function DoorChain({ tokens, onSkip, onArrive, scrollToP }: Props) {
  const [pulled, setPulled] = useState(false);
  const open = tokens.window && tokens.key;

  const pull = () => {
    if (pulled) return;
    setPulled(true);
    onArrive();
  };

  useEffect(() => {
    if (!open) setPulled(false);
  }, [open]);

  const missing: { label: string; why: string; go: () => void }[] = [];
  if (!tokens.window)
    missing.push({
      label: "Wipe the fogged window",
      why: "in the tunnel — find the token in the glass",
      go: () => scrollToP(0.5),
    });
  if (!tokens.key)
    missing.push({
      label: "Find the brass key",
      why: "in the dark carriage — it is hiding in plain sight",
      go: () => scrollToP(0.85),
    });

  return (
    <div className={styles.doorway}>
      <div className={styles.panel} data-open={open}>
        <div className={styles.keyhole} aria-hidden="true" />
        <p className={styles.panelTitle}>
          {open ? "The door is open" : "The door is locked"}
        </p>
        <p className={styles.panelText}>
          {open
            ? "Two locks turn. The emergency chain hangs beside you. One pull, and you are let out."
            : "A brass door stands in the dark. Two locks, both empty. The line only opens for passengers who have collected what it dropped."}
        </p>
      </div>

      {open ? (
        <div className={styles.chainArea}>
          <button
            className={styles.pullBtn}
            onClick={pull}
            disabled={pulled}
            aria-pressed={pulled}
          >
            <ChainSvg />
            <span className={styles.pullLabel}>
              {pulled ? "The chain is pulled…" : "Pull the chain"}
            </span>
          </button>
          <p className={styles.fine}>
            A single pull is enough. It opens onto dawn.
          </p>
        </div>
      ) : (
        <div className={styles.locked}>
          <p className={styles.missingTitle}>To open, you need:</p>
          <ul className={styles.missingList}>
            {missing.map((m) => (
              <li key={m.label}>
                <button className={styles.jumpBtn} onClick={m.go}>
                  <span className={styles.jumpLabel}>{m.label}</span>
                  <span className={styles.jumpWhy}>{m.why}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* the honest escape — always here, never a trap */}
      <button
        className={styles.skipBtn}
        onClick={() => {
          onSkip();
          onArrive();
        }}
      >
        Can't find it? Show me the way out →
      </button>
    </div>
  );
}

function ChainSvg() {
  return (
    <svg viewBox="0 0 24 96" className={styles.chain} aria-hidden="true">
      <line x1="12" y1="0" x2="12" y2="8" stroke="#8a8f9c" strokeWidth="1.5" />
      {[10, 22, 34, 46, 58, 70, 82].map((y, i) => (
        <ellipse
          key={i}
          cx="12"
          cy={y}
          rx="4"
          ry="6"
          fill="none"
          stroke={i % 2 ? "#b9c2cf" : "#8a8f9c"}
          strokeWidth="2"
        />
      ))}
      <line x1="12" y1="88" x2="12" y2="96" stroke="#8a8f9c" strokeWidth="1.5" />
    </svg>
  );
}
