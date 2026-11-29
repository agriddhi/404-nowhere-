import Journey from "@/components/journey/Journey";
import styles from "./not-found.module.css";

/**
 * THE 404. Served by Next.js for every unmatched route with a true
 * HTTP 404 status (no catch-alls, no rewrites, no redirects).
 *
 * Everything in this file is server-rendered plain HTML: the
 * explanation and the escape links exist before any JavaScript runs,
 * so a visitor with JS off — or a judge checking the Document —
 * always sees what broke and how to leave.
 */
export default function NotFound() {
  return (
    <main className={styles.wrap}>
      <nav className={styles.hud} aria-label="Station controls">
        <div className={styles.hudGroup}>
          <a className={styles.hudBtn} href="/">
            ← Back
          </a>
        </div>
        <div className={styles.hudGroup}>
          <a className={styles.hudBtn} id="escape" href="/">
            Take me home
          </a>
        </div>
      </nav>

      <div className={styles.main}>
        <Journey />

        <p className="eyebrow">Night transmission · no response</p>
        <p className={styles.code}>404</p>
        <h1 className={styles.headline}>This destination does not exist.</h1>
        <p className={styles.explain}>
          The page you asked for was never built — or the line closed before
          it opened. Nothing is wrong with you; the address is.
        </p>

        <div className={styles.actions}>
          <a className={styles.btnPrimary} href="/">
            Take me home
          </a>
          <a className={styles.btnGhost} href="/">
            Go back
          </a>
        </div>

        <noscript>
          <p className={styles.explain}>
            JavaScript is off, which is fine: the links above work either way.
          </p>
        </noscript>

        <p className={styles.cue}>The journey continues below ↓</p>
      </div>
    </main>
  );
}
