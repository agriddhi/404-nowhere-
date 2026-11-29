"use client";

import { useEffect, useRef, useState } from "react";
import type { PathSeed } from "@/lib/pathSeed";
import styles from "./DarkCarriage.module.css";

type Spot =
  | "seat cushion"
  | "luggage rack"
  | "window ledge"
  | "gas lamp"
  | "ticket rack"
  | "floor boards";

/** Where each hotspot sits in the frame (percent of the carriage). */
const SPOTS: { name: Spot; x: number; y: number }[] = [
  { name: "seat cushion", x: 20, y: 74 },
  { name: "luggage rack", x: 74, y: 16 },
  { name: "window ledge", x: 52, y: 46 },
  { name: "gas lamp", x: 86, y: 34 },
  { name: "ticket rack", x: 12, y: 30 },
  { name: "floor boards", x: 44, y: 86 },
];

/** Eerie but kind finds for the five wrong spots. */
const TRINKETS: Record<Spot, string> = {
  "seat cushion": "A cold cup of tea, still faintly warm at the rim.",
  "luggage rack": "A child's glove. Left hand. Nobody claims it.",
  "window ledge": "A pressed flower from a station that closed in 1911.",
  "gas lamp": "The lamp is lit. It has been lit for a long time.",
  "ticket rack": "A roll of tickets for destinations that were never built.",
  "floor boards": "A coin, worn smooth. Heads on both sides.",
};

export default function DarkCarriage({
  seed,
  hasKey,
  onKeyToken,
}: {
  seed: PathSeed;
  hasKey: boolean;
  onKeyToken: () => void;
}) {
  const lightRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0.5, y: 0.55 });
  const [status, setStatus] = useState(
    "The carriage is dark. Move the lantern to search.",
  );

  const apply = () => {
    const el = lightRef.current;
    if (!el) return;
    el.style.setProperty("--lx", `${posRef.current.x * 100}%`);
    el.style.setProperty("--ly", `${posRef.current.y * 100}%`);
  };

  useEffect(() => {
    apply();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moveLight = (x: number, y: number) => {
    posRef.current = {
      x: Math.min(1, Math.max(0, x)),
      y: Math.min(1, Math.max(0, y)),
    };
    apply();
  };

  const search = (spot: Spot) => {
    if (spot === seed.keySpot && !hasKey) {
      onKeyToken();
      setStatus(
        "Under the lamp you find: the brass key. The wall panel glows.",
      );
      return;
    }
    if (spot === seed.keySpot && hasKey) {
      setStatus("The keyhole here is empty now. You already took the key.");
      return;
    }
    setStatus(`You find: ${TRINKETS[spot]}`);
  };

  return (
    <div
      className={styles.dark}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        moveLight((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }}
      onKeyDown={(e) => {
        const step = 0.06;
        const p = posRef.current;
        if (e.key === "ArrowLeft") moveLight(p.x - step, p.y);
        else if (e.key === "ArrowRight") moveLight(p.x + step, p.y);
        else if (e.key === "ArrowUp") moveLight(p.x, p.y - step);
        else if (e.key === "ArrowDown") moveLight(p.x, p.y + step);
        else return;
        e.preventDefault();
      }}
    >
      <div className={styles.lantern} ref={lightRef} aria-hidden="true" />
      <div className={styles.silhouette} aria-hidden="true" />

      <p className={styles.hintLine}>
        “The lamp remembers what the dark forgets.” — Tab moves the lantern;
        arrow keys carry it.
      </p>

      {SPOTS.map((s) => (
        <button
          key={s.name}
          className={styles.spot}
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          onFocus={() => moveLight(s.x / 100, s.y / 100)}
          onClick={() => search(s.name)}
          aria-label={`Search the ${s.name}`}
        />
      ))}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {status}
      </p>
      <p className={styles.visibleStatus} aria-hidden="true">
        {status}
      </p>
    </div>
  );
}
