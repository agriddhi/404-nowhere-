"use client";

import { useEffect, useState } from "react";
import styles from "../page.module.css";

/**
 * /guestbook — side quest 01, local-first. Leave a note for the next
 * person who gets lost. No server yet; notes live in localStorage and
 * are shown as luggage-tag scratches on a small corkboard.
 */

type Note = { id: number; text: string; ts: number };

const KEY = "t404.guestbook.notes";

const SEED_NOTES: Note[] = [
  { id: 1, text: "Seat 12 is warm. Don't ask why.", ts: 0 },
  { id: 2, text: "The conductor is nicer than he looks.", ts: 0 },
  { id: 3, text: "I found the key under the lamp. Be brave.", ts: 0 },
  { id: 4, text: "Whoever reads this: you are almost out.", ts: 0 },
  { id: 5, text: "Third window. Trust the fog.", ts: 0 },
];

const BAD =
  /(http|https|www\.|@|\.com|\.in|\.io|\b\d{10,}\b|\b\d{2,4}[-/.]\d{0,4}\b)/i;

function load(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return SEED_NOTES;
    const parsed = JSON.parse(raw) as Note[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Guestbook() {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    setNotes(load());
  }, []);

  return (
    <main className={styles.wrap}>
      <p className="eyebrow">The wall of the lost</p>
      <h1 className={styles.title}>Guestbook</h1>
      <p className={styles.lede}>
        Leave a note for the next person who gets lost. Keep it kind, 140
        characters or fewer, no addresses, no URLs. The railway keeps them on a
        corkboard in the dark carriage.
      </p>

      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem(
            "note",
          ) as HTMLTextAreaElement;
          let text = (input?.value ?? "").trim();
          text = text.replace(/[\u0000-\u001F\u007F]/g, "");
          if (text.length < 3 || text.length > 140 || BAD.test(text)) return;
          const next = [...notes, { id: Date.now(), text, ts: Date.now() }].slice(
            -50,
          );
          setNotes(next);
          window.localStorage.setItem(KEY, JSON.stringify(next));
          e.currentTarget.reset();
        }}
      >
        <textarea
          name="note"
          className={styles.textarea}
          rows={3}
          maxLength={160}
          placeholder="Something for the next passenger…"
          aria-label="Leave a note for the next person who gets lost"
        />
        <button className={styles.btnPrimary} type="submit">
          Post a note
        </button>
      </form>

      <ul className={styles.notes} aria-live="polite">
        {notes.map((n) => (
          <li key={n.id} className={styles.note}>
            {n.text}
          </li>
        ))}
      </ul>

      <p className={styles.footnote}>
        Your note lives on this device only until the server-side guestbook
        arrives during the sprint.
      </p>
    </main>
  );
}
