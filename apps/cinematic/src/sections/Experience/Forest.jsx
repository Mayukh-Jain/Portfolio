import { useEffect, useRef, useState } from "react";
import { Blackboard, Construction } from "./Blackboard";
import profile from "../../data/profile.json";
import "./forest.css";
import Fellowship from "./Fellowship";

const entries = Object.values(profile.experience);
const knots = [
  [50, 10],
  [87, 74],
  [13, 74],
];
// Three equal circular arcs meeting at the vertices of an equilateral triangle.
const arc = "M250 50 A185 185 0 0 0 435 370";

export default function Forest({ motion, onExploreTimeline }) {
  // One step rotates the triangle by 120 degrees. Keep the angle continuous
  // across the last and first dates so every selection takes the short way.
  const [turns, rotate] = useState(-1);
  const index = (((2 - turns) % 3) + 3) % 3;
  const [pulse, setPulse] = useState(null);
  const [ripple, setRipple] = useState(0);
  const compassTimer = useRef(null);
  function select(i) {
    rotate((current) => current + ((index - i + 4) % 3) - 1);
    if (motion) setPulse((prev) => ({ index: i, id: (prev?.id ?? 0) + 1 }));
  }
  function triggerCompass(e) {
    if (!onExploreTimeline) return;
    const trigger = e.currentTarget;
    clearTimeout(compassTimer.current);
    setRipple((n) => n + 1);
    const delay = motion ? 260 : 0;
    compassTimer.current = setTimeout(() => {
      onExploreTimeline(trigger);
    }, delay);
  }
  const { date, title, text, role, marker, doubtDesk, sahidawa } =
    entries[index];
  const scene = useRef();
  useEffect(() => () => clearTimeout(compassTimer.current), []);
  function keyboard(e) {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowLeft" ? 2 : 1)) % 3;
    select(next);
    scene.current
      .querySelectorAll(".timepoint")
      [next].focus({ preventScroll: true });
  }
  return (
    <>
      <div ref={scene} className="forest">
        <div className="slate">
          <div className="chalkSurface">
            <Blackboard />
          </div>
        </div>
        <div className="forest-copy">
          <label>05 / Experience</label>
          <article key={index} aria-live="polite">
            <h2>{title}</h2>
            <strong>{role}</strong>
            <time>{date}</time>
            <p>{text}</p>
            {entries[index].work && <Fellowship entry={entries[index]} />}
            {doubtDesk && (
              <div className="pulls">
                <a href={doubtDesk} target="_blank" rel="noreferrer">
                  DoubtDesk #59 ↗
                </a>
                <a href={sahidawa} target="_blank" rel="noreferrer">
                  Sahidawa India #59 ↗
                </a>
              </div>
            )}
          </article>
        </div>
        <div
          className="knot"
          onKeyDown={keyboard}
          role="group"
          aria-label="Explore your timeline"
        >
          <div
            className="timelineRotor"
            style={{ "--turn": turns * 120 + "deg" }}
          >
            <div className="guideLayer">
              <svg
                viewBox="0 0 500 500"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
              >
                <Construction pulse={pulse} />
              </svg>
            </div>
            <svg
              viewBox="0 0 500 500"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
            >
              <circle
                cx="250"
                cy="263"
                r="178"
                strokeDasharray="1 8"
                opacity=".7"
              />
              <circle cx="250" cy="263" r="146" opacity=".32" />
              {[0, 120, 240].map((angle, i) => (
                <g
                  key={angle}
                  transform={"rotate(" + angle + " 250 263.33)"}
                  opacity={index === i ? 1 : 0.73}
                >
                  <path
                    className="strand"
                    d={arc}
                    pathLength="1"
                    strokeWidth="3"
                  />
                  <path
                    className="strand"
                    d="M250 50 A186 186 0 0 0 435 370"
                    pathLength="1"
                    strokeWidth="1"
                  />
                </g>
              ))}
            </svg>
            {entries.map(({ title: name, marker }, i) => (
              <button
                key={name}
                className="timepoint"
                data-top={i === (index + 1) % 3}
                aria-pressed={index === i}
                aria-label={name}
                style={{ left: knots[i][0] + "%", top: knots[i][1] + "%" }}
                onClick={() => select(i)}
              >
                <i />
                <span>{marker}</span>
              </button>
            ))}
          </div>
          <div className="year">{marker.slice(-4)}</div>
          <small>Explore your timeline</small>
        </div>
        <button
          type="button"
          className={`brassDial ${ripple > 0 ? "is-rewinding" : ""}`}
          onClick={triggerCompass}
          aria-label="Explore alternate timeline"
          disabled={!onExploreTimeline}
        >
          <span key={ripple} className="compassRipple" aria-hidden="true" />
          <span className="compassAnnotation" aria-hidden="true">
            An alternate timeline…
          </span>
          <span className="compassGuide" aria-hidden="true" />
          <span className="compassRim" aria-hidden="true">
            <svg viewBox="-50 -50 100 100" aria-hidden="true">
              <circle r="31" fill="none" stroke="#a38553" strokeWidth=".5" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <g key={a} transform={"rotate(" + a + ")"}>
                  <path d="M0 -29L5 0H-5Z" fill="#957743" />
                  <path d="M0 -29V0H-5Z" fill="#413525" />
                </g>
              ))}
              {["N", "E", "S", "W"].map((t, i) => (
                <text
                  key={t}
                  x="0"
                  y="-34"
                  textAnchor="middle"
                  transform={"rotate(" + i * 90 + ")"}
                >
                  {t}
                </text>
              ))}
              <g className="compassNeedle">
                <path d="M0 -34L4 0H-4Z" fill="#9e3420" />
                <path d="M0 34L4 0H-4Z" fill="#ede0ae" />
              </g>
              <circle r="3" fill="#ad8a49" stroke="#312311" />
            </svg>
          </span>
        </button>
      </div>
    </>
  );
}
