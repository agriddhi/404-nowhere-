import type { Metadata } from "next";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "The 4:04 to Nowhere · Credits",
  robots: { index: false },
};

export default function Credits() {
  return (
    <main className={styles.wrap}>
      <p className="eyebrow">From the manifest</p>
      <h1 className={styles.title}>Credits of the Line</h1>
      <p className={styles.lede}>
        Photographs slide past the window of the line. They come from the public
        archives of the station; the station is fiction; the archives are
        real people who were somewhere else. That is the whole joke and the whole
        honour.
      </p>

      <section className={styles.sect}>
        <h2 className={styles.h2}>The archives</h2>
        <p className={styles.para}>
          Frames used in the tunnel gallery are drawn from public-domain and
          open-access collections (The Metropolitan Museum of Art Open Access,
          the New York Public Library Digital Collections, Wikimedia Commons —
          all public domain / CC0). Individual licences are recorded per frame in{" "}
          <code>public/tunnel/photos.json</code>; sources are listed on request
          in the project credits file. Where a frame could not be verified, the
          tunnel fell back to drawn-in archive frames — the line still runs.
        </p>
      </section>

      <section className={styles.sect}>
        <h2 className={styles.h2}>The letters</h2>
        <p className={styles.para}>
          Fonts: IM Fell English, Special Elite, Crimson Pro, and the
          Devanagari/Gujarati faces (SIL Open Font License). Sound is synthesised
          in-browser with the Web Audio API — there are no audio files. Art and
          illustrations are original SVG/code drawn for this project.
        </p>
      </section>

      <p className={styles.footnote}>
        The 4:04 to Nowhere · Transmission #002 · haX.baby 404 Hackathon
      </p>
    </main>
  );
}
