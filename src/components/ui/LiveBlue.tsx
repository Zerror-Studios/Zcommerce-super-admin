/* SYNCED FILE (zcom-ui-consistency): keep byte-identical in store-dashboard and super-admin */
/**
 * The moving gradient inside every blue card (owner, 2026-12-04: "more AI-like"; follow-up the same day: "all blue
 * card gradient should be moving by default … and have some move interaction"). Put it as the first child of a blue
 * card that is `position: relative` with `isolation: isolate` (the summary panel, the Home and Help heroes, the AI
 * card). Four soft lights drift on 11–17s offset loops and a light sweep crosses the card every 9s, always on (phones
 * too); the pointer brings a glow that follows it and the whole field leans towards it, easing back when it leaves.
 * A tap on a touch screen shows the glow where the finger landed. Styles `.zc-live-blue` in src/styles/ai-motion.css.
 *
 * It listens on its parent (the card), updates CSS variables once per frame, and never re-renders. Paused while the
 * tab is hidden; the loops stop with reduced motion (CSS).
 */
import { useEffect, useRef } from "react";

/** How far the lights lean towards the pointer, at the card's edge. */
const LEAN_PX = 36;
/** How long a tap's glow stays before it fades. */
const TAP_GLOW_MS = 900;

export function LiveBlue() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const card = layer?.parentElement;
    if (!layer || !card) return undefined;
    let frame = 0;
    let tapTimer = 0;
    let last: PointerEvent | null = null;

    const paint = () => {
      frame = 0;
      if (!last) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const left = last.clientX - rect.left;
      const top = last.clientY - rect.top;
      const x = left / rect.width;
      const y = top / rect.height;
      layer.style.setProperty("--_mx", `${left.toFixed(0)}px`);
      layer.style.setProperty("--_my", `${top.toFixed(0)}px`);
      layer.style.setProperty("--_px", `${((x - 0.5) * 2 * LEAN_PX).toFixed(1)}px`);
      layer.style.setProperty("--_py", `${((y - 0.5) * 2 * LEAN_PX).toFixed(1)}px`);
    };
    const show = (event: PointerEvent) => {
      last = event;
      layer.dataset.hover = "";
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") show(event);
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      show(event);
      window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(onLeave, TAP_GLOW_MS);
    };
    const onLeave = () => {
      last = null;
      delete layer.dataset.hover;
      layer.style.setProperty("--_px", "0px");
      layer.style.setProperty("--_py", "0px");
    };
    const onVisibility = () => {
      if (document.hidden) layer.dataset.paused = "";
      else delete layer.dataset.paused;
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerdown", onDown);
    card.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(tapTimer);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerdown", onDown);
      card.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <span ref={ref} aria-hidden className="zc-live-blue">
      <span className="zc-live-blue__field">
        <span className="zc-live-blue__blob zc-live-blue__blob--1" />
        <span className="zc-live-blue__blob zc-live-blue__blob--2" />
        <span className="zc-live-blue__blob zc-live-blue__blob--3" />
        <span className="zc-live-blue__blob zc-live-blue__blob--4" />
      </span>
      <span className="zc-live-blue__sweep" />
      <span className="zc-live-blue__glow" />
    </span>
  );
}
