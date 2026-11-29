"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./GhostRunner.module.css";

/**
 * The corridor between carriages: a small endless-runner.
 * You are a passenger running the length of a night train that should
 * not exist; pale shapes drift toward you. Keep three candles lit and
 * reach the far door. Space / ↑ / W / tap to jump.
 */

const W = 800;
const H = 320;
const GROUND = 262;
const PLAYER_X = 158;
const GOAL = 260; // metres
const GRAVITY = 2150;
const JUMP_V = 720;
const SPEED = 250;

type Phase = "idle" | "running" | "won";
type Ghost = { x: number; h: number; wob: number };

export default function GhostRunner({
  onWin,
  active = true,
}: {
  onWin: () => void;
  active?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [candles, setCandles] = useState(3);
  const phaseRef = useRef<Phase>("idle");
  const candlesRef = useRef(3);
  const jumpRef = useRef({ y: 0, vy: 0, grounded: true });
  const ghostsRef = useRef<Ghost[]>([]);
  const distRef = useRef(0);
  const offsetRef = useRef(0);
  const invulnRef = useRef(0);
  const onWinRef = useRef(onWin);
  const [metres, setMetres] = useState(0);
  const [banner, setBanner] = useState("");

  phaseRef.current = phase;
  candlesRef.current = candles;
  onWinRef.current = onWin;

  const start = () => {
    ghostsRef.current = [];
    jumpRef.current = { y: 0, vy: 0, grounded: true };
    distRef.current = 0;
    offsetRef.current = 0;
    invulnRef.current = 0;
    setCandles(3);
    setMetres(0);
    setBanner("");
    setPhase("running");
  };

  const skip = () => {
    setPhase("won");
    setBanner("The corridor opens. A brass token sits in the door lock.");
    onWinRef.current();
  };

  const jump = () => {
    const j = jumpRef.current;
    if (j.grounded && phaseRef.current === "running") {
      j.grounded = false;
      j.vy = JUMP_V;
    }
  };

  // single rAF loop: preview animation while idle, full sim while running
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (!active) {
      draw(performance.now(), 0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let frame = 0;

    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      frame++;

      const running = phaseRef.current === "running";
      const spd = running ? SPEED : SPEED * 0.28;
      offsetRef.current += spd * dt;

      if (running) {
        const j = jumpRef.current;
        if (!j.grounded) {
          j.vy -= GRAVITY * dt;
          j.y += j.vy * dt;
          if (j.y <= 0) {
            j.y = 0;
            j.vy = 0;
            j.grounded = true;
          }
        }
        if (invulnRef.current > 0) invulnRef.current -= dt;

        distRef.current += (spd / 10) * dt;

        // spawn / recycle ghosts
        const gh = ghostsRef.current;
        if (gh.length === 0) gh.push({ x: W + 200, h: 44, wob: Math.random() * 6 });
        for (const g of gh) g.x -= spd * dt;
        if (gh[0] && gh[0].x < -120) {
          gh.shift();
          gh.push({
            x: W + 160 + Math.random() * 220,
            h: 38 + Math.random() * 46,
            wob: Math.random() * 6,
          });
        }

        // collision
        const g = gh[0];
        if (g && invulnRef.current <= 0) {
          const dx = Math.abs(g.x - PLAYER_X);
          if (dx < 26 && j.y < g.h - 6) {
            if (candlesRef.current > 1) {
              candlesRef.current -= 1;
              setCandles(candlesRef.current);
              setBanner("A candle gutters out. Keep going.");
            } else if (candlesRef.current === 1) {
              candlesRef.current = 0;
              setCandles(0);
              setBanner("The last candle dies. The dark carries you to the door.");
              setPhase("won");
              onWinRef.current();
              return;
            }
            invulnRef.current = 1.6;
          }
        }

        if (frame % 6 === 0) setMetres(Math.floor(distRef.current));
        if (distRef.current >= GOAL) {
          setPhase("won");
          setBanner("You reach the far door. A brass token is pressed into your hand.");
          onWinRef.current();
          return;
        }
      }

      draw(t, spd);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function draw(t: number, spd: number) {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = cv.clientWidth || W;
    const ch = cv.clientHeight || H;
    if (cw === 0 || ch === 0) return;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
    }
    const scale = Math.min(cw / W, ch / H);
    const ox = (cw - W * scale) / 2;
    const oy = (ch - H * scale) / 2;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#070607";
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    // ---- tunnel walls: receding rib arches ----
    const ribs = 10;
    const phaseShift = (offsetRef.current / 60) % 1;
    for (let i = ribs; i >= 0; i--) {
      const k = (i - phaseShift) / ribs;
      const depth = 0.18 + k * 0.82;
      const rw = W * 0.62 * depth + 70;
      const rh = H * 0.72 * depth + 40;
      const alpha = 0.06 + depth * 0.1;
      ctx.strokeStyle = `rgba(127,179,166,${alpha})`;
      ctx.lineWidth = 2 * depth + 0.6;
      ctx.beginPath();
      ctx.ellipse(W * 0.52, GROUND - 26, rw, rh, 0, Math.PI, 0);
      ctx.stroke();
    }

    // ---- passing gas lamps ----
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const lx = ((i * 300 - offsetRef.current * 0.9) % 1200) - 200;
      const g = ctx.createRadialGradient(lx, 74, 2, lx, 74, 150);
      g.addColorStop(0, "rgba(246,201,143,0.55)");
      g.addColorStop(0.4, "rgba(232,165,75,0.16)");
      g.addColorStop(1, "rgba(232,165,75,0)");
      ctx.fillStyle = g;
      ctx.fillRect(lx - 160, -10, 320, 240);
      ctx.fillStyle = "rgba(255,225,180,0.9)";
      ctx.beginPath();
      ctx.arc(lx, 74, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    // ---- floor + sleepers rushing past ----
    const floorG = ctx.createLinearGradient(0, GROUND, 0, H);
    floorG.addColorStop(0, "#14100e");
    floorG.addColorStop(1, "#080607");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.strokeStyle = "rgba(241,230,214,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND);
    ctx.lineTo(W, GROUND);
    ctx.stroke();
    const gap = 64;
    const shift = offsetRef.current % gap;
    ctx.strokeStyle = "rgba(184,134,59,0.28)";
    ctx.lineWidth = 5;
    for (let x = -shift; x < W + gap; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND + 6);
      ctx.lineTo(x - 16, H);
      ctx.stroke();
    }

    // ---- ghosts ----
    const j = jumpRef.current;
    const gh = ghostsRef.current;
    for (let i = 0; i < gh.length; i++) {
      const g = gh[i];
      if (g.x > W + 60 || g.x < -60) continue;
      const bob = Math.sin(t / 420 + g.wob) * 5;
      const baseY = GROUND - 12 + bob;
      const bodyH = g.h;
      ctx.save();
      ctx.globalAlpha = i === 0 ? 0.9 : 0.5;
      // shroud
      const grad = ctx.createLinearGradient(g.x, baseY - bodyH, g.x, baseY);
      grad.addColorStop(0, "rgba(210,232,224,0.34)");
      grad.addColorStop(1, "rgba(120,160,150,0.02)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(g.x - 20, baseY);
      ctx.quadraticCurveTo(g.x - 24, baseY - bodyH, g.x, baseY - bodyH - 8);
      ctx.quadraticCurveTo(g.x + 24, baseY - bodyH, g.x + 20, baseY);
      // ragged hem
      for (let k = 0; k < 4; k++) {
        const hx = g.x + 20 - k * 10;
        ctx.quadraticCurveTo(hx - 5, baseY + 9, hx - 10, baseY);
      }
      ctx.closePath();
      ctx.fill();
      // hollow eyes
      ctx.fillStyle = "rgba(157,255,122,0.9)";
      ctx.beginPath();
      ctx.arc(g.x - 6, baseY - bodyH + 16, 2.4, 0, Math.PI * 2);
      ctx.arc(g.x + 6, baseY - bodyH + 16, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---- the player ----
    const py = GROUND - 52 - j.y;
    const stride = Math.sin(t / 90) * (j.grounded ? 1 : 0.3);
    ctx.save();
    ctx.translate(PLAYER_X, py);
    // coat
    ctx.fillStyle = "#0d0908";
    ctx.strokeStyle = "rgba(241,230,214,0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-13, 44);
    ctx.quadraticCurveTo(-6, 50, 0, 44);
    ctx.quadraticCurveTo(6, 50, 13, 44);
    ctx.lineTo(10, 0);
    ctx.quadraticCurveTo(0, -6, -10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // legs
    ctx.strokeStyle = "rgba(241,230,214,0.6)";
    ctx.beginPath();
    ctx.moveTo(-4, 44);
    ctx.lineTo(-6 + stride * 6, 54);
    ctx.moveTo(4, 44);
    ctx.lineTo(6 - stride * 6, 54);
    ctx.stroke();
    // head + top hat
    ctx.fillStyle = "#0d0908";
    ctx.strokeStyle = "rgba(241,230,214,0.85)";
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0d0908";
    ctx.fillRect(-8, -30, 16, 16);
    ctx.strokeRect(-8, -30, 16, 16);
    ctx.fillRect(-11, -15, 22, 2.5);
    // lantern in hand
    const lg = ctx.createRadialGradient(13, 20, 1, 13, 20, 44);
    lg.addColorStop(0, "rgba(246,201,143,0.85)");
    lg.addColorStop(1, "rgba(246,201,143,0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(13, 20, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f6c98f";
    ctx.fillRect(11, 14, 4, 8);
    // invulnerability flicker
    if (invulnRef.current > 0 && Math.floor(t / 90) % 2 === 0) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = "#ff5c61";
      ctx.fillRect(-14, -34, 28, 92);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // ---- distance readout ----
    ctx.font = "600 13px ui-monospace, monospace";
    ctx.fillStyle = "rgba(157,255,122,0.9)";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.floor(distRef.current)} / ${GOAL} m`, W - 16, 26);
    ctx.textAlign = "left";

    ctx.restore();
  }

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

  return (
    <div className={styles.runner}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        style={{ touchAction: phase === "running" ? "none" : "auto" }}
        onPointerDown={() => phaseRef.current === "running" && jump()}
        aria-label="Corridor runner: press space or tap to jump over the drifting shapes."
      />

      <div className={styles.topHud} aria-hidden="true">
        <span className={styles.candles}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={i < candles ? styles.flame : styles.flameOut}
            >
              ◆
            </span>
          ))}
        </span>
        <span className={styles.metres}>{metres} m</span>
      </div>

      {phase === "idle" && (
        <div className={styles.panel}>
          <p className={styles.panelTitle}>THE CORRIDOR</p>
          <p className={styles.panelBody}>
            Run the length of the night train. Keep three candles lit, and
            reach the far door.
          </p>
          <div className={styles.panelBtns}>
            <button className={styles.runBtn} onClick={start}>
              Enter the corridor
            </button>
            <button className={styles.skipBtn} onClick={skip}>
              Skip the run
            </button>
          </div>
          <p className={styles.keys}>Space · ↑ · W · tap to jump</p>
        </div>
      )}

      {phase === "running" && (
        <p className={styles.liveHint} aria-hidden="true">
          jump: space / tap
        </p>
      )}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {banner}
        {phase === "won" ? " Token found: the corridor." : ""}
      </p>
    </div>
  );
}
