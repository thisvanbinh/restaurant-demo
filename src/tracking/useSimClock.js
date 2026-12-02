import { useCallback, useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";

const { STAGES, ETA_START_MIN } = CONFIG;
const TOTAL_REAL = STAGES.reduce((s, st) => s + st.ms, 0);
const STARTS = STAGES.reduce((acc, st, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + STAGES[i - 1].ms);
  return acc;
}, []);
const DELIVERING = STAGES.findIndex((s) => s.id === "delivering");

// Horloge unique : tout est dérivé de Date.now() - t0, jamais d'un compteur de ticks.
export function useSimClock() {
  // base/anchor permettent de changer de vitesse ou de sauter d'étape sans saut incohérent.
  const [t0] = useState(() => Date.now());
  const clock = useRef({ anchor: t0, base: 0, factor: 1 });
  const [startedAt, setStartedAt] = useState(() => new Date(t0));
  const [elapsed, setElapsed] = useState(0);
  const [factor, setFactorState] = useState(1);

  const compute = () => {
    const c = clock.current;
    return Math.min(c.base + (Date.now() - c.anchor) * c.factor, TOTAL_REAL);
  };

  useEffect(() => {
    const tick = () => setElapsed(compute());
    const id = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const restart = useCallback(() => {
    clock.current = { anchor: Date.now(), base: 0, factor: clock.current.factor };
    setStartedAt(new Date());
    setElapsed(0);
  }, []);

  const setSpeed = useCallback((f) => {
    clock.current = { anchor: Date.now(), base: compute(), factor: f };
    setFactorState(f);
  }, []);

  const nextStage = useCallback(() => {
    const now = compute();
    const i = STARTS.findLastIndex((s) => s <= now);
    const target = Math.min(i + 1, STAGES.length - 1);
    clock.current = { anchor: Date.now(), base: STARTS[target], factor: clock.current.factor };
    setElapsed(STARTS[target]);
  }, []);

  const done = elapsed >= TOTAL_REAL;
  const stageIndex = done ? STAGES.length - 1 : STARTS.findLastIndex((s) => s <= elapsed);
  // ETA_START_MIN affiché à t=0, 0 à la fin (évite 29 min dû à 170 s × 10 = 28,3 min).
  const etaMin = Math.max(0, Math.ceil(ETA_START_MIN * (1 - elapsed / TOTAL_REAL)));
  const dur = STAGES[DELIVERING].ms;
  const progress = Math.min(Math.max((elapsed - STARTS[DELIVERING]) / dur, 0), 1);
  const estimatedAt = new Date(startedAt.getTime() + ETA_START_MIN * 60000);
  const deliveredAt = done ? new Date(startedAt.getTime() + ETA_START_MIN * 60000) : null;

  return { stageIndex, etaMin, progress, done, estimatedAt, deliveredAt, factor, restart, nextStage, setSpeed };
}
