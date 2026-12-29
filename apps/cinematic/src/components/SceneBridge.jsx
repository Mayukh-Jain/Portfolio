import "./sceneBridge.css";

function Spool() {
  return (
    <svg className="archiveTrail" viewBox="0 0 1200 210" fill="none">
      <defs>
        <linearGradient id="filmStock">
          <stop stopColor="#100b08" />
          <stop offset=".6" stopColor="#492415" />
          <stop offset="1" stopColor="#241811" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="filmTail">
        <path fill="url(#filmStock)" d="M0 33H618V177H0Z" />
        <path
          stroke="#c99865"
          strokeDasharray="13 10"
          strokeWidth="8"
          d="M0 44H540M0 166H540"
        />
        {[0, 1, 2, 3].map((i) => (
          <g
            key={i}
            transform={"translate(" + i * 142 + " 0)"}
            opacity={1 - i * 0.19}
          >
            <rect x="5" y="56" width="132" height="98" fill="#b3502f" />
            <path fill="#1a100e" d="M5 56H137L5 154Z" />
            <circle cx="71" cy="105" r="39" stroke="#efd5a5" />
            <path d="M71 56V154M5 105H137" stroke="#efd5a5" opacity=".55" />
            <text
              x="71"
              y="122"
              textAnchor="middle"
              fontFamily="Anton"
              fontSize="42"
              fill="#ffe4ae"
            >
              {4 - i}
            </text>
          </g>
        ))}
      </g>
      <path
        className="chalkTrace"
        pathLength="1"
        stroke="#edcb8f"
        strokeWidth="2"
        d="M456 105Q622 101 776 105T1200 105"
      />
      <path
        d="M571 109H1200"
        stroke="#ebdab2"
        strokeDasharray="1 12"
        strokeWidth="6"
        opacity=".48"
      />
      {[2024, 2025, 2026].map((year, i) => (
        <g
          key={year}
          className="yearTick"
          transform={"translate(" + (631 + i * 169) + " 105)"}
        >
          <circle r="10" stroke="#f3d08f" fill="#18140f" />
          <circle r="4" fill="#ffdc9a" />
          <path d={i === 1 ? "M0 10v20" : "M0 -10v-20"} stroke="#f3d08f" />
          <text
            textAnchor="middle"
            y={i === 1 ? 65 : -37}
            fontFamily="Caveat"
            fontSize="40"
            fill="#f7dfae"
          >
            {year}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Current() {
  return (
    <svg className="liveThread" viewBox="0 0 1000 160" fill="none">
      <defs>
        <radialGradient id="pilotHalo">
          <stop stopColor="#ff953e" stopOpacity=".55" />
          <stop offset="1" stopColor="#ff953e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        className="conductor"
        pathLength="1"
        stroke="currentColor"
        strokeWidth="2.5"
        d="M-5 20Q250 140 500 80T1005 20"
      />
      {[
        [98, 62],
        [290, 99],
        [500, 80],
        [690, 43],
        [895, 22],
      ].map(([x, y], i) => (
        <g
          key={x}
          className="pilotLight"
          transform={`translate(${x} ${y}) rotate(${i % 2 ? 9 : -10})`}
        >
          <circle cy="23" r="26" fill="url(#pilotHalo)" />
          <path d="M0 0v12" stroke="#392617" strokeWidth="9" />
          <ellipse
            cy="23"
            rx="6"
            ry="11"
            fill={["#ef523c", "#ffd079", "#9ab7ef", "#ef523c", "#ffc98b"][i]}
          />
        </g>
      ))}
    </svg>
  );
}
const art = { Experience: Spool, Contact: Current };
export default function SceneBridge({ name }) {
  const Art = art[name];
  return Art ? (
    <div aria-hidden="true" className="sceneBridge">
      <div className={"passage into" + name}>
        <Art />
      </div>
    </div>
  ) : null;
}
