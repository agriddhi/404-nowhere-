import Link from "next/link";
import styles from "./page.module.css";

/**
 * "/" — the Booking Office. A real route, HTTP 200.
 * In-world intro + working sample links into the 404.
 */
export default function Home() {
  return (
    <main className={styles.wrap}>
      <div className={styles.bg} aria-hidden="true">
        <span className={styles.glow} />
        <span className={styles.canopy} />
        <span className={styles.platformLine} />
      </div>

      <div className={styles.inner}>
        <p className={styles.kicker}>
          <span className={styles.rule} aria-hidden="true" />
          <span>Transweb Railway · Booking Office</span>
          <span className={styles.rule} aria-hidden="true" />
        </p>

        <h1 className={styles.title}>
          The 4:04 <em>to Nowhere</em>
        </h1>

        <p className={styles.lede}>
          One platform, one train, and one destination for every address that
          was never built. Miss a link and the night line carries you the rest
          of the way — then sets you down, gently, at home.
        </p>

        <div className={styles.ticket}>
          <span className={styles.ticketPerf} aria-hidden="true" />
          <span className={styles.ticketTop}>One way · admit one</span>
          <p className={styles.ticketDest}>Any page that isn&rsquo;t there</p>
          <div className={styles.ticketRow}>
            <span>Departs 04:04</span>
            <span>Platform NIL</span>
            <span>Not valid for return</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Link className={styles.btnPrimary} href="/this-page-does-not-exist">
            Break a link →
          </Link>
          <Link className={styles.btnGhost} href="/deep/lost/page">
            Or get properly lost
          </Link>
        </div>

        <footer className={styles.footnote}>
          <Link href="/credits">Credits of the line</Link>
          <span aria-hidden="true">·</span>
          <Link href="/guestbook">Guestbook</Link>
          <span aria-hidden="true">·</span>
          <span>haX.baby 404 Hackathon · Transmission #002 · World: Haunted</span>
        </footer>
      </div>
    </main>
  );
}
