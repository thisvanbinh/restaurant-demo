import { useRef, useState } from "react";
import { CONFIG } from "../tracking/config";
import { useSimClock } from "../tracking/useSimClock";
import "./OrderTracking.css";

const { TEXTS, STAGES, ROUTE } = CONFIG;

const fmt = (d) =>
  d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

// Point à la fraction t (0..1) le long de la polyligne ROUTE, proportionnel à la longueur.
function pointAt(t) {
  const lens = ROUTE.slice(1).map((p, i) => Math.hypot(p.x - ROUTE[i].x, p.y - ROUTE[i].y));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = t * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(d / lens[i], 1);
      return {
        x: ROUTE[i].x + (ROUTE[i + 1].x - ROUTE[i].x) * k,
        y: ROUTE[i].y + (ROUTE[i + 1].y - ROUTE[i].y) * k,
      };
    }
    d -= lens[i];
  }
  return ROUTE[ROUTE.length - 1];
}

export default function OrderTracking({ cart, total, orderNumber, onFinish }) {
  const clock = useSimClock();
  const { stageIndex, etaMin, progress, done, estimatedAt, deliveredAt } = clock;
  const [debugOpen, setDebugOpen] = useState(
    () => new URLSearchParams(window.location.search).get("debug") === "1"
  );
  const pressTimer = useRef(null);

  const current = STAGES[stageIndex].id;
  const courier = pointAt(progress);
  const start = ROUTE[0];
  const end = ROUTE[ROUTE.length - 1];
  const path = ROUTE.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");

  const startPress = () => {
    pressTimer.current = setTimeout(() => setDebugOpen((v) => !v), 700);
  };
  const endPress = () => clearTimeout(pressTimer.current);

  const imminent = !done && etaMin === 0;
  const etaNode = imminent ? (
    TEXTS.etaImminent
  ) : (
    <>
      {TEXTS.etaPrefix} <span className="trk-eta-num">{etaMin}</span> {TEXTS.etaUnit}
    </>
  );

  return (
    <div className="trk-overlay">
      <div className="trk">
        <header className="trk-header">
          <span className="trk-dot" aria-hidden="true" />
          <h2
            className="trk-title"
            onPointerDown={startPress}
            onPointerUp={endPress}
            onPointerLeave={endPress}
          >
            {TEXTS.title}
          </h2>
        </header>

        <section className="trk-eta">
          {done ? (
            <>
              <p className="trk-eta-main">
                {TEXTS.deliveredAt} {fmt(deliveredAt)}
              </p>
              <p className="trk-eta-sub">{TEXTS.end}</p>
            </>
          ) : (
            <>
              <p className="trk-eta-main">{etaNode}</p>
              <p className="trk-eta-sub">
                {TEXTS.etaAround} {fmt(estimatedAt)}
              </p>
            </>
          )}
        </section>

        <div className="trk-live" aria-live="polite" role="status">
          {TEXTS.stages[current].label} : {TEXTS.stages[current].state}
        </div>

        <ol className="trk-timeline">
          {STAGES.map((st, i) => {
            const state = i < stageIndex || (done && i === stageIndex) ? "done" : i === stageIndex ? "current" : "todo";
            const t = TEXTS.stages[st.id];
            return (
              <li key={st.id} className={`trk-step trk-step--${state}`} aria-current={state === "current" ? "step" : undefined}>
                <span className="trk-marker" aria-hidden="true">{state === "done" ? "✓" : ""}</span>
                <div>
                  <p className="trk-step-label">{t.label}</p>
                  <p className="trk-step-state">{t.state}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <svg className="trk-map" viewBox="0 0 340 200" role="img" aria-label="Carte du trajet du livreur">
          <rect width="340" height="200" fill="#EEF3F2" />
          <path d={path} fill="none" stroke="#C9D8D6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d={path} fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 7" />
          <circle cx={start.x} cy={start.y} r="9" fill="var(--color-accent-ink)" />
          <text x={start.x + 14} y={start.y + 4} fontSize="11" fill="var(--color-text)">{CONFIG.RESTAURANT}</text>
          <circle cx={end.x} cy={end.y} r="9" fill="var(--color-accent)" />
          <text x={end.x - 8} y={end.y + 24} fontSize="11" textAnchor="end" fill="var(--color-text)">Destination</text>
          <circle className="trk-courier" cx={courier.x} cy={courier.y} r="7" fill="#fff" stroke="var(--color-badge)" strokeWidth="3" />
        </svg>

        <details className="trk-recap">
          <summary>{TEXTS.recap}</summary>
          <p className="trk-recap-meta">{orderNumber} · {CONFIG.RESTAURANT}</p>
          <ul>
            {cart.map((item, i) => (
              <li key={i}>
                <span>{item.emoji} {item.name}</span>
                <span>€{(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <p className="trk-recap-total"><span>Total</span><span>€{total.toFixed(2)}</span></p>
          <p className="trk-recap-meta">{CONFIG.ADDRESS} · Livreur : {CONFIG.COURIER_NAME}</p>
        </details>

        {done && (
          <button className="trk-finish" onClick={onFinish}>{TEXTS.finish}</button>
        )}

        {debugOpen && (
          <div className="trk-debug" role="group" aria-label="Contrôles PM">
            <button onClick={clock.restart}>Redémarrer</button>
            <button onClick={clock.nextStage}>Étape suivante</button>
            {[1, 10, 50].map((f) => (
              <button key={f} className={clock.factor === f ? "on" : ""} onClick={() => clock.setSpeed(f)}>×{f}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
