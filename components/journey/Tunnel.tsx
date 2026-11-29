"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Tunnel.module.css";

type Photo = { file: string; alt: string; caption?: string };

/** Styled stand-ins used while photos load or if the manifest is missing. */
const PLACEHOLDER_FRAMES = [
  "PLATFORM AT DUSK",
  "THE NIGHT TRAIN",
  "ARRIVALS, DATE UNKNOWN",
  "TUNNEL MOUTH",
  "CROWD, HOMEWARD-BOUND",
  "LAST SERVICE",
];

/**
 * Act 4 · TUNNEL — a continuous gallery of old photographs sliding past
 * the carriage window, plus the fogged-window discovery (token 1).
 *
 * The strip position is a pure function of --p (set by the scroll
 * engine on the stage), so scrolling back rewinds the gallery.
 */
export default function Tunnel({
  onWindowToken,
  fogActive = true,
}: {
  onWindowToken: () => void;
  fogActive?: boolean;
}) {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [cleared, setCleared] = useState(0);
  const [awarded, setAwarded] = useState(false);
  const [status, setStatus] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const opsRef = useRef(0);
  const wipingRef = useRef(false);

  // ---- load the archive manifest (graceful fallback) ----
  useEffect(() => {
    let alive = true;
    fetch("/tunnel/photos.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        if (Array.isArray(d) && d.length) setPhotos(d.slice(0, 12));
        else setPhotos([]);
      })
      .catch(() => alive && setPhotos([]));
    return () => {
      alive = false;
    };
  }, []);

  // ---- canvas setup ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintFog(ctx, w, h);
      wipingRef.current = false;
      opsRef.current = 0;
      setCleared(0);

      // small offscreen mask for cheap progress sampling
      const mask = document.createElement("canvas");
      mask.width = Math.max(1, Math.round(w / 8));
      mask.height = Math.max(1, Math.round(h / 8));
      const mctx = mask.getContext("2d");
      if (mctx) {
        mctx.fillStyle = "#ffffff";
        mctx.fillRect(0, 0, mask.width, mask.height);
      }
      maskRef.current = mask;
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => ro.disconnect();
  }, [photos, fogActive]);

  function paintFog(ctx: CanvasRenderingContext2D, w: number, h: number) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height);
    ctx.restore();
    // base condensation: dim glass, not a white wall — the archive
    // behind must stay legible as a smudge of shapes and light.
    ctx.fillStyle = "rgba(226, 233, 236, 0.42)";
    ctx.fillRect(0, 0, w, h);
    // uneven condensation
    for (let i = 0; i < 56; i++) {
      const r = 26 + Math.random() * 110;
      ctx.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.1})`;
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(120,140,145,0.10)";
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 8, h * 0.3, x - 8, h * 0.7, x + 4, h);
      ctx.lineWidth = 2 + Math.random() * 6;
      ctx.strokeStyle = "rgba(140,160,165,0.18)";
      ctx.stroke();
    }
  }

  function brush(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    const mask = maskRef.current;
    if (!canvas || !mask) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext("2d");
    const mctx = mask.getContext("2d");
    if (!ctx || !mctx) return;

    ctx.globalCompositeOperation = "destination-out";
    const r = Math.max(24, rect.width * 0.06);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.7, "rgba(0,0,0,0.85)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // mirror on the low-res mask
    mctx.globalCompositeOperation = "destination-out";
    mctx.fillStyle = "rgba(0,0,0,0.95)";
    mctx.beginPath();
    mctx.arc(
      (x / rect.width) * mask.width,
      (y / rect.height) * mask.height,
      (r / rect.width) * mask.width,
      0,
      Math.PI * 2,
    );
    mctx.fill();

    opsRef.current++;
    if (opsRef.current % 8 === 0) sampleProgress();
  }

  function sampleProgress() {
    const mask = maskRef.current;
    if (!mask) return;
    const mctx = mask.getContext("2d");
    if (!mctx) return;
    const data = mctx.getImageData(0, 0, mask.width, mask.height).data;
    let clear = 0;
    const total = mask.width * mask.height;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 64) clear++;
    }
    const frac = clear / total;
    setCleared(frac);
    if (frac >= 0.4 && !awarded) {
      setAwarded(true);
      setStatus("A brass token was hidden behind the fog. Token found: window.");
      onWindowToken();
    }
  }

  function wipeSteps() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    // keyboard / button wipe: sweep a broad brush across the whole window
    const N = 28;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const swing = 0.46 * Math.sin(t * Math.PI);
      brush(rect.left + rect.width * t, rect.top + rect.height * (0.5 + swing));
      brush(rect.left + rect.width * t, rect.top + rect.height * (0.5 - swing));
    }
    sampleProgress();
  }

  const frames = photos ?? [];

  return (
    <div className={styles.tunnel}>
      <div className={styles.carriageWall} aria-hidden="true" />

      <div className={styles.windowShell}>
        <div className={styles.windowHead} aria-hidden="true">
          <span className={styles.windowHeadLabel}>The line, passing</span>
          <span className={styles.windowHeadMeta}>13:04 · westward</span>
        </div>

        <div className={styles.windowFrame}>
          <div className={styles.glass}>
            <div
              className={styles.strip}
              style={{ ["--tn" as string]: Math.max(frames.length, 6) }}
            >
              {photos === null
                ? null
                : frames.length === 0
                  ? PLACEHOLDER_FRAMES.map((label, i) => (
                      <figure key={i} className={styles.frame}>
                        <div className={styles.placeholder} />
                        <figcaption className={styles.caption} lang="en">
                          {label}
                        </figcaption>
                      </figure>
                    ))
                  : frames.map((ph, i) => (
                      <figure key={ph.file} className={styles.frame}>
                        {failed.has(ph.file) ? (
                          <div className={styles.placeholder} />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            className={styles.photo}
                            src={`/tunnel/${ph.file}`}
                            alt={ph.alt || `Archive photograph ${i + 1}`}
                            loading={i < 3 ? "eager" : "lazy"}
                            decoding="async"
                            onError={() =>
                              setFailed((prev) => new Set(prev).add(ph.file))
                            }
                          />
                        )}
                        <figcaption className={styles.caption} lang="en">
                          {ph.caption || "Archive, date unknown"}
                        </figcaption>
                      </figure>
                    ))}
            </div>

            <div className={styles.glassReflection} aria-hidden="true" />

            {/* fogged window interaction — only during its window */}
            {fogActive && (
              <div className={styles.fogLayer}>
              <canvas
                ref={canvasRef}
                className={styles.fogCanvas}
                role="img"
                aria-label="A fogged carriage window. Wipe it clear to find something."
                onPointerDown={(e) => {
                  drawingRef.current = true;
                  (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
                  brush(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (drawingRef.current) brush(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  drawingRef.current = false;
                  sampleProgress();
                }}
                onPointerLeave={() => {
                  drawingRef.current = false;
                }}
                style={{ touchAction: "none" }}
              />
              <div className={styles.fogHint}>
                <p className={styles.fogText}>
                  {awarded
                    ? "Someone has scratched a message on the far side: “THIRD WINDOW. TRUST THE FOG.”"
                    : "The glass has fogged over. Something is pressed against the other side of it."}
                </p>
                <div className={styles.fogActions}>
                  <button className={styles.wipeBtn} onClick={wipeSteps}>
                    Wipe the glass
                  </button>
                  <span className={styles.progressText} aria-hidden="true">
                    {Math.round(cleared * 100)}% clear
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

          <div className={styles.mullion} aria-hidden="true" />
          <div className={styles.mullionV} aria-hidden="true" />
        </div>

        <div className={styles.sill} aria-hidden="true">
          <span className={styles.sillRule} />
          <span className={styles.sillText}>carriage 4 · the line, passing</span>
          <span className={styles.sillRule} />
        </div>
      </div>

      <p className={styles.srOnly} role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
