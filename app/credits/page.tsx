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

      <section className={styles.sect}>
        <h2 className={styles.h2}>Side quests on this line</h2>
        <ol className={styles.quests}>
          <li><strong>01 · The guestbook of the lost.</strong> Leave a note for the next person who gets lost — on a local-first corkboard at <a href="/guestbook">/guestbook</a>.</li>
          <li><strong>02 · It knows the way back.</strong> A near-miss address is matched against real routes and offered back — never an automatic redirect.</li>
          <li><strong>03 · Sound, with a mute.</strong> An ambient hum, a wood creak, a rail rhythm, a quiet dial-up scream, on WebAudio. <strong>Silent by default</strong>, visible mute, <kbd>M</kbd> shortcut, pauses on hidden tab.</li>
          <li><strong>04 · Works offline.</strong> A minimal service worker caches the shell + archive + a self-contained offline 404; the line still shows up when the network is gone.</li>
          <li><strong>05 · A secret for the curious.</strong> Four clicks on the conductor's pocket watch. A console riddle. A hidden ghost-run. A token chase. The always-available escape.</li>
          <li><strong>06 · Lost in three languages.</strong> English, Français, Español — switch in the header; the way home is always translated.</li>
        </ol>
      </section>

      <p className={styles.footnote}>
        The 4:04 to Nowhere · Transmission #002 · haX.baby 404 Hackathon
      </p>
    </main>
  );
}
