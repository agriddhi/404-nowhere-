"use client";

import { useEffect, useState } from "react";
import { seedFromPath } from "@/lib/pathSeed";
import styles from "./Journey.module.css";

/**
 * Client layer for the 404. Reads window.location.pathname AFTER mount
 * (never usePathname() — the prerendered not-found shell can report a
 * placeholder and cause hydration mismatch). SSR renders the neutral
 * board text "THIS LINE"; the real path-derived destination replaces it
 * on mount.
 */
export default function Journey() {
  const [dest, setDest] = useState<string | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const seed = seedFromPath(window.location.pathname);
    setDest(seed.destination);
    setPath(window.location.pathname);
    setAnnouncement(
      `Destination board set to ${seed.destination}. Requested path ${window.location.pathname}.`,
    );
  }, []);

  return (
    <section className={styles.board} aria-label="Destination board">
      <p className={styles.boardLabel}>DESTINATION</p>
      <p className={styles.boardDest}>{dest ?? "THIS LINE"}</p>
      <p className={styles.boardPath}>
        {path ? `requested: ${path}` : "requested: —"}
      </p>
      <p className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
