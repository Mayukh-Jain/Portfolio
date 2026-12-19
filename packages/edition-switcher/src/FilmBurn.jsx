import React from "react";

export default function FilmBurn({ phase }) {
  if (!phase) return null;

  return (
    <div
      className={`dc-burn dc-burn--${phase}`}
      aria-hidden="true"
      data-transition-phase={phase}
    >
      {/* Inline SVG filter for organic analogue burn edges */}
      <svg className="dc-burn-defs" width="0" height="0" focusable="false">
        <defs>
          <filter id="dc-burn-edge" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.018 0.032"
              numOctaves="3"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="64"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="dc-burn-base" />
      <div className="dc-burn-leak dc-burn-leak--amber" />
      <div className="dc-burn-leak dc-burn-leak--ember" />
      <div className="dc-burn-flash" />
      <div className="dc-burn-grain" />
      <div className="dc-burn-vignette" />
    </div>
  );
}
