import { useState, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import profile from "../../data/profile.json";
import "./lab.css";

import { elements, types } from "../../data/elements";
const { projects, skills } = profile;
export default function Lab({ onProject, motion }) {
  const lab = useRef(null);
  useLayoutEffect(() => {
    if (!motion) return;
    const media = gsap.matchMedia();
    media.add(
      {
        compact: "(max-width: 760px), (max-height: 520px)",
        animate: "(prefers-reduced-motion: no-preference)",
      },
      ({ conditions: { compact, animate } }) => {
        if (!animate) return;
        const arrival = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: lab.current.parentElement,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
        arrival
          .fromTo(
            ".labMist",
            { opacity: 0, yPercent: 15 },
            { opacity: 0.75, yPercent: 0, duration: 0.35 },
            0.18,
          )
          .to(".labMist", { opacity: 0, yPercent: -15, duration: 0.47 }, 0.53)
          .fromTo(
            ".formula",
            { opacity: 0 },
            { opacity: 0.8, duration: 0.16 },
            0.48,
          )
          .to(".formula", { opacity: 0, yPercent: -60, duration: 0.28 }, 0.64)
          .from(
            compact ? ".elements" : ".elements button",
            {
              opacity: 0,
              y: compact ? 0 : 16,
              duration: 0.24,
              stagger: compact ? 0 : { grid: [4, 6], amount: 0.19 },
            },
            0.45,
          );
      },
      lab,
    );
    return () => media.revert();
  }, [motion]);
  const [mix, setMix] = useState([]),
    [burst, react] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const matches = projects
    .map(({ elements: stack }, i) =>
      mix.every((id) => stack.includes(id)) ? i : -1,
    )
    .filter((i) => i >= 0);
  const add = (id) => {
    if (elements.some(([symbol]) => symbol === id))
      setMix((prev) =>
        prev.includes(id) ? prev : prev.length < 3 ? [...prev, id] : [id],
      );
  };
  function launch(i) {
    if (burst) return;
    react(true);
    timer.current = setTimeout(
      () => {
        onProject(i);
        react(false);
      },
      motion ? 530 : 0,
    );
  }
  return (
    <div ref={lab} className={burst ? "lab reacting" : "lab"}>
      <div className="labMist" aria-hidden="true" />
      <div className="formula" aria-hidden="true">
        2H₂ + O₂ → 2H₂O　　ΔG = ΔH − TΔS
      </div>
      <div className="bench">
        <label>Skills / 03</label>
        <h2>
          Alchemist’s
          <br />
          <em>Table.</em>
        </h2>
        <p>Select up to three elements to find projects built with them.</p>
        <div
          className="mixture"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.getData("text/plain"));
          }}
        >
          {motion && matches.length > 0 && mix.length >= 2 && (
            <svg
              key={mix.join("-")}
              className="reaction"
              aria-hidden="true"
              viewBox="0 0 240 110"
            >
              <g className="vapour">
                <path d="M23 103C20 42 120 83 80 14S148 45 145 3Q226 56 151 76T23 103" />
                <path d="M210 106C217 48 131 86 171 35S72 37 88 64Q125 80 210 106" />
              </g>
              <g
                className="bonds"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="#193523"
              >
                <path
                  pathLength="1"
                  fill="none"
                  d="M46 91L82 60L120 80L158 60L194 91M82 60L82 28M158 60L158 28"
                />
                {[
                  [46, 91],
                  [82, 60],
                  [120, 80],
                  [158, 60],
                  [194, 91],
                  [82, 28],
                  [158, 28],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r={i % 2 ? 7 : 4} />
                ))}
              </g>
            </svg>
          )}
          {[0, 1, 2].map((i) => (
            <span key={i}>
              {i > 0 && <i>+</i>}
              <button
                disabled={!mix[i]}
                aria-label={mix[i] ? "Remove " + mix[i] : "Empty slot"}
                onClick={() => setMix(mix.filter((id) => id !== mix[i]))}
              >
                {mix[i] || "·"}
              </button>
            </span>
          ))}
          <button
            className="clear"
            aria-label="Reset selection"
            onClick={() => setMix([])}
          >
            <RotateCcw size={18} />
          </button>
        </div>
        <div className="matches" aria-live="polite">
          {!mix.length ? (
            <button onClick={() => setMix(["Re", "Rg"])}>
              Try React + RAG →
            </button>
          ) : matches.length ? (
            matches.map((i) => (
              <button
                key={i}
                aria-label={"Explore project " + projects[i].name}
                onClick={() => launch(i)}
              >
                {matches.length === 1 && mix.length > 1 && "Explore · "}
                {projects[i].name} <ArrowUpRight size={14} />
              </button>
            ))
          ) : (
            <span>No listed project matches. Remove an element or reset.</span>
          )}
        </div>
      </div>
      <div className="rack">
        <div className="legend">
          {types.map((type, i) => (
            <span key={type} className={"type" + i}>
              {type}
            </span>
          ))}
        </div>
        <div className="elements">
          {elements.map(([id, name], i) => {
            const selected = mix.includes(id);
            const compatible =
              !mix.length ||
              matches.some((j) => projects[j].elements.includes(id));
            return (
              <button
                key={id}
                className={
                  "type" + Math.floor(i / 6) + (compatible ? "" : " muted")
                }
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
                aria-pressed={selected}
                aria-label={name}
                onClick={() =>
                  selected ? setMix(mix.filter((s) => s !== id)) : add(id)
                }
              >
                <sup>{String(i + 1).padStart(2, "0")}</sup>
                <b>{id}</b>
                <span>{name}</span>
              </button>
            );
          })}
        </div>
        <details>
          <summary>Full skill list</summary>
          <div>
            {skills.map(({ name, items }) => (
              <p key={name}>
                <strong>{name}</strong> {items}
              </p>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
