"use client";

import { useEffect, type RefObject } from "react";

/**
 * Native-scroll progress engine. No scroll-jacking.
 * Writes a single unitless custom property --p (0..1) onto the sticky
 * stage every frame; scenes derive their opacity/transform from it in
 * CSS, so scrolling back up rewinds the story for free.
 *
 * React state is only touched when the act index changes.
 */
export function useScrollProgress(
  wrapRef: RefObject<HTMLDivElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  boundaries: number[],
  onActChange: (act: number) => void,
) {
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const stage = stageRef.current;
      if (!wrap || !stage) return;

      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      const p = total > 0 ? Math.min(1, Math.max(0, scrolled / total)) : 0;

      stage.style.setProperty("--p", p.toFixed(4));

      let act = 0;
      for (let i = 0; i < boundaries.length; i++) {
        if (p >= boundaries[i]) act = i + 1;
      }
      onActChange(act);
    };

    const requestUpdate = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // rAF-throttled passive scroll + resize; also run once on mount
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
