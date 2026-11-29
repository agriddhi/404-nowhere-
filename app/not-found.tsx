import Journey from "@/components/journey/Journey";

/**
 * THE 404. Served by Next.js for every unmatched route with a true
 * HTTP 404 status (no catch-alls, no rewrites, no redirects).
 *
 * The escape route (explanation + "Take me home") is part of the
 * server-rendered output — it exists in the HTML before any JavaScript
 * runs, so it works with JS disabled and in a fresh tab with zero
 * history. <Journey/> is also server-rendered; it only reads
 * window.location.pathname after mount to fill in the destination board.
 */
export default function NotFound() {
  return (
    <>
      <Journey />
      <noscript>
        <p
          style={{
            position: "fixed",
            bottom: 8,
            left: 8,
            right: 8,
            zIndex: 60,
            margin: 0,
            padding: "12px 14px",
            background: "#12090c",
            border: "1px solid rgba(241,230,214,0.4)",
            color: "#f1e6d6",
            fontFamily: "var(--font-ticket), monospace",
            fontSize: 13,
          }}
        >
          JavaScript is off, which is fine — the “Take me home”
          link above works either way.
        </p>
      </noscript>
    </>
  );
}
