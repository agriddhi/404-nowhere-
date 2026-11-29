"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./GhostRunner.module.css";

const LOGICAL_W = 800;
const LOGICAL_H = 300;
const GRAVITY = 0.55;
const JUMP_V0 = 11.5;
const HOLD_JUMP_V0 = 13.5;
const SPEED = 235; // px/s
const DISTANCE_GOAL = 25; // 250m @ 10px per metre

type Phase = "idle" | "running" | "won";

export default function GhostRunner({
  onWin,
}: {
  onWin: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [candles, setCandles] = useState(3);
  const [assist, setAssist] = useState(false);
  const [mutedByAssist, setMutedByAssist] = useState(false);

  const phaseRef = useRef<Phase>("idle");
  const candlesRef = useRef(3);
  const assistRef = useRef(false);
  const mutedRef = useRef(false);
  const ghostsRef = useRef<{ x: number; gap: number; hue: number }[]>([]);
  const playerRef = useRef({ x: 180, y: 250, vy: 0, grounded: true });
  const distRef = useRef(0);
  const invulnRef = useRef(0);
  const rafRef = useRef(0);

  phaseRef.current = phase;
  candlesRef.current = candles;
  assistRef.current = assist;
  mutedRef.current = mutedByAssist;

  const reset = () => {
    setPhase("running");
    setCandles(3);
    setAssist(false);
    setMutedByAssist(false);
    mutedRef.current = false;
    ghostsRef.current = [];
    playerRef.current = { x: 180, y: 250, vy: 0, grounded: true };
    distRef.current = 0;
    invulnRef.current = 0;
  };

  const start = () => reset();

  const skip = () => {
    if (phaseRef.current === "won") return;
    setPhase("won");
    onWin();
  };

  useEffect(() => {
    if (phase !== "running") {
      cancelAnimationFrame(rafRef.current);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const player = playerRef.current;
      const ghosts = ghostsRef.current;

      if (ghosts.length === 0) {
        ghostsRef.current = [{ x: LOGICAL_W + 120, gap: 60 + Math.random() * 70, hue: 0 }];
      }
      const g = ghostsRef.current[0];
      g.x -= 235 * dt;
      if (g.x + 60 < -20) {
        ghostsRef.current = ghosts.slice(1);
        ghostsRef.current.push({ x: LOGICAL_W + 120, gap: 60 + Math.random() * 70, hue: Math.random() });
      }

      if (!player.grounded) {
        player.vy = Math.max(-player.vy, -JUMP_V0);
        if (player.vy >= 0) player.grounded = true;
      }
      if (player.grounded) player.vy = 0;
      player.x += 235 * dt;
      player.y += player.vy * dt;
      if (player.y >= 250) {
        player.y = 250;
        player.vy = 0;
        player.grounded = true;
      }

      distRef.current += 235 * dt;
      if (distRef.current >= DISTANCE_GOAL) {
        setPhase("won");
        onWin();
        return;
      }
      if (invulnRef.current > 0) invulnRef.current -= dt;
      const ghost = ghostsRef.current[0];
      if (ghost && ghost.x < 400 && invulnRef.current <= 0) {
        const hit =
          player.x + 12 > ghost.x - 24 &&
          player.x + 12 < ghost.x + 38 &&
          player.y + 34 > 216 &&
          player.y < 256;
        if (hit) {
          if (candlesRef.current > 0) {
            setCandles((c) => {
              const n = c - 1;
              candlesRef.current = n;
              setAssist(false);
              setMutedByAssist(false);
              return n;
            });
            invulnRef.current = 2;
          } else {
            setAssist(true);
            setCandles(5);
            candlesRef.current = 5;
          }
        }
      }

      draw(t);
      raf = requestAnimationFrame((tt) => tick(tt));
    };
    raf = requestAnimationFrame((tt) => tick(tt));
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  function draw(t: number) {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const parent = cv.parentElement;
    if (parent) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w > 0 && h > 0) {
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
    }
    const scale = Math.min((cv.clientWidth || 800) / 800, (cv.clientHeight || 300) / 300);
    const ox = ((cv.clientWidth || 800) - 800 * scale) / 2;
    const oy = ((cv.clientHeight || 300) - 300 * scale) / 2;
    ctx.fillStyle = "#0b0809";
    ctx.fillRect(0, 0, 800 * scale, 300 * scale);
    const gg = ctx.createRadialGradient(60, 90, 5, 60, 90, 140);
    gg.addColorStop(0, "rgba(232,165,75,0.25)");
    gg.addColorStop(1, "rgba(232,165,75,0)");
    ctx.fillStyle = gg;
    ctx.fillRect(60 - 140, -20, 280, 220);

    const player = playerRef.current;
    const ghosts = ghostsRef.current;
    for (const g of ghosts) {
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = "#0d0a09";
      ctx.beginPath();
      ctx.roundRect(g.x, player.y - 30, 42, 34, 8);
      ctx.lineTo(g.x + 42, player.y + 34);
      ctx.quadraticCurveTo(g.x + 36, player.y + 34, g.x + 30, player.y + 34);
      ctx.quadraticCurveTo(g.x + 24, player.y + 34, g.x + 18, player.y + 34);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(157,255,122,0.85)";
      ctx.beginPath();
      ctx.arc(g.x + 16, player.y - 12, 3, 0, Math.PI * 2);
      ctx.arc(g.x + 26, player.y - 12, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    const px = player.x;
    ctx.fillStyle = "#f1e6d6";
    ctx.fillRect(px - 6, player.y - 30, 12, 30);
    ctx.fillStyle = "#0d0a09";
    ctx.fillRect(px - 12, player.y - 46, 24, 18);
    ctx.restore();

    ctx.strokeStyle = "rgba(241,230,214,0.18)";
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(800, 250);
    ctx.stroke();
  };

  const jump = () => {
    const player = playerRef.current;
    if (player.grounded && phaseRef.current === "running") {
      player.grounded = false;
      player.vy = HOLD_JUMP_V0;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== "running") return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
        setPhase("idle");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className={styles.runner}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        style={{ touchAction: phase === "running" ? "none" : "auto" }}
        onPointerDown={() => phaseRef.current === "running" && jump()}
        aria-label="Ghost corridor runner. Space or tap to jump."
      />
      {phase === "idle" && (
        <div className={styles.runnerControls}>
          <button className={styles.btnPrimary} onClick={start}>
            Run the corridor
          </button>
          <button className={styles.btnGhost} onClick={skip}>
            Skip this part
          </button>
          {assist && <p className={styles.assist}>Assist: slower train, five candles.</p>}
        </div>
      )}
      {phase === "won" && (
        <p className={styles.srOnly} role="status">
          Token found: the corridor.
        </p>
      )}
    </div>
  );
}
