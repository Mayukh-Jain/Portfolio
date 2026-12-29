import { memo } from "react";

// Scatter the chalk once so the dust stays put when the year changes.
function dustTrail() {
  let seed = 91;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let d = "";
  for (let i = 0; i < 520; i++) {
    const x = 65 + random() * 370;
    const y =
      450 + Math.sin(x / 93) * 4 + (random() - 0.5) * random() ** 2 * 50;
    d +=
      "M" +
      x.toFixed(1) +
      " " +
      y.toFixed(1) +
      "h" +
      (0.25 + random() ** 5 * 4).toFixed(1);
  }
  return d;
}
const dust = dustTrail();

export const Blackboard = memo(function Blackboard() {
  return (
    <div className="labNotes" aria-hidden="true">
      <div className="relativity">
        Δτ = Δt √(1 − v²/c²)
        <br />
        <span>t₀ + nT &nbsp; ≈ &nbsp; t₁</span>
      </div>
      <div className="erasure">
        repeat the experiment
        <br />
        check the offset &nbsp; Δt = ?
      </div>
      <svg
        className="ephemeris"
        viewBox="0 0 320 210"
        fill="none"
        stroke="currentColor"
      >
        <g transform="rotate(-25 160 105)">
          <ellipse cx="160" cy="105" rx="156" ry="48" />
          <ellipse
            cx="158"
            cy="106"
            rx="153"
            ry="47"
            strokeDasharray="36 9 2 6"
          />
          <ellipse cx="124" cy="105" rx="78" ry="31" />
          <path d="M0 105H320M98 17V190M23 168L287 32" strokeDasharray="5 6" />
          <circle cx="98" cy="105" r="12" />
          <circle cx="98" cy="105" r="8" fill="currentColor" />
          <circle cx="202" cy="105" r="4" fill="currentColor" />
          <circle cx="276" cy="73" r="6" />
          <path d="M98 105L276 73M135 105Q135 99 133 99" />
        </g>
        <g fill="currentColor" stroke="none">
          <text x="183" y="123">
            θ
          </text>
          <text x="227" y="173">
            T² ∝ a³
          </text>
        </g>
      </svg>
    </div>
  );
});

export const Construction = memo(function Construction({ pulse }) {
  return (
    <g className="construction">
      <circle
        cx="250"
        cy="263"
        r="214"
        strokeDasharray="51 8 1 4"
        opacity=".25"
      />
      <circle cx="250" cy="263" r="211" opacity=".17" />
      <g className="chalkResidue">
        <path d={dust} strokeLinecap="round" strokeWidth="1.4" opacity=".42" />
        <path d="M99 451Q253 440 405 449M131 453L355 447" opacity=".19" />
      </g>
      {[0, 120, 240].map((angle, i) => (
        <g key={angle} transform={"rotate(" + angle + " 250 263.33)"}>
          <g opacity=".25">
            {Array.from({ length: 30 }, (_, j) => (
              <path
                key={j}
                transform={"rotate(" + (j * 4 - 60) + " 250 263.33)"}
                d={j % 5 ? "M250 50v6" : "M250 46v16"}
              />
            ))}
          </g>
          <g
            key={pulse?.index === i ? pulse.id : 0}
            className={pulse?.index === i ? "litGuide" : undefined}
            opacity=".28"
          >
            <path
              d="M65 370L250 50L435 370M250 18V166M239 80H261M224 50H276"
              strokeDasharray="7 4 1 4"
            />
            <path d="M151 126A169 169 0 0 1 349 126M155 125Q248 59 343 123" />
            <circle cx="250" cy="50" r="31" strokeDasharray="40 6" />
            <path d="M250 50L166 185M250 50L334 185" />
          </g>
        </g>
      ))}
    </g>
  );
});
