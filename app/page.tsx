import Link from "next/link";
import styles from "./page.module.css";

/**
 * "/" — the Booking Office. A real route, HTTP 200.
 * Short in-world intro + working sample links into the 404.
 */
export default function Home() {
  return (
    <main className={styles.wrap}>
      <p className="eyebrow">Booking office · open</p>
      <h1 className={styles.title}>
        The 4:04 <em>to Nowhere</em>
      </h1>
      <p className={styles.lede}>
        This station sells one-way tickets to pages that were never built.
        Miss a link and the night line carries you the rest of the way — then
        brings you home again.
      </p>

      <div className={styles.actions}>
        <Link className={styles.btnPrimary} href="/this-page-does-not-exist">
          Break a link →
        </Link>
        <Link className={styles.btnGhost} href="/deep/lost/page">
          Or get properly lost
        </Link>
      </div>

      <p className={styles.footnote}>
        Built for the haX.baby 404 Hackathon · Transmission #002 · World: Haunted.
      </p>
    </main>
  );
}
