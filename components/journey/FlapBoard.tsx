"use client";

import styles from "./FlapBoard.module.css";

/**
 * A split-flap departure board. Each character sits in its own brass-
 * hinged cell and clatters into place, staggered. The destination is
 * derived from the visitor's broken URL, so the board is always
 * "departing" to the page they asked for.
 */
export default function FlapBoard({
  destination,
  path,
}: {
  destination: string;
  path: string;
}) {
  const words = destination.split(/\s+/).filter(Boolean);
  let index = 0;

  return (
    <div className={styles.board} aria-label={`Destination board: ${destination}`}>
      <div className={styles.head}>
        <span className={styles.headLabel}>DEPARTURES</span>
        <span className={styles.headMeta}>
          <span className={styles.dest}>DESTINATION</span>
          <span className={styles.plat}>PLAT.</span>
          <span className={styles.time}>04:04</span>
        </span>
      </div>

      <div className={styles.body} aria-hidden="true">
        {words.map((word, wi) => (
          <span key={wi} className={styles.word}>
            {word.split("").map((ch) => {
              const i = index++;
              return (
                <span
                  key={i}
                  className={styles.cell}
                  style={{ animationDelay: `${120 + i * 46}ms` }}
                >
                  <span className={styles.cellTop}>{ch}</span>
                  <span className={styles.cellBottom}>{ch}</span>
                  <span className={styles.seam} />
                </span>
              );
            })}
          </span>
        ))}
      </div>

      <p className={styles.requested}>
        <span className={styles.reqLabel}>requested</span>
        <span className={styles.reqPath}>{path || "—"}</span>
      </p>
    </div>
  );
}
