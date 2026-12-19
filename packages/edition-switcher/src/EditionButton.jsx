import React from "react";

export function FilmstripIcon({ className = "", size = 22 }) {
  return (
    <svg
      className={`dc-film-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="4.5" width="19" height="15" rx="1.6" />
      <line x1="7" y1="4.5" x2="7" y2="19.5" />
      <line x1="17" y1="4.5" x2="17" y2="19.5" />
      <g className="dc-film-perfs">
        <line x1="2.5" y1="8.25" x2="7" y2="8.25" />
        <line x1="2.5" y1="12" x2="7" y2="12" />
        <line x1="2.5" y1="15.75" x2="7" y2="15.75" />
        <line x1="17" y1="8.25" x2="21.5" y2="8.25" />
        <line x1="17" y1="12" x2="21.5" y2="12" />
        <line x1="17" y1="15.75" x2="21.5" y2="15.75" />
      </g>
    </svg>
  );
}

export default function EditionButton({
  onClick,
  tooltip = "Switch edition",
  ariaLabel = "Switch portfolio edition",
  className = "",
  tooltipPosition = "bottom",
  variant = "cinematic",
}) {
  return (
    <button
      type="button"
      className={`dc-trigger dc-trigger--${variant} ${className}`.trim()}
      onClick={(e) => onClick?.(e)}
      aria-label={ariaLabel}
      aria-haspopup="dialog"
      data-tooltip-pos={tooltipPosition}
    >
      <FilmstripIcon size={21} />
      <span className="dc-tooltip" role="tooltip">
        {tooltip}
      </span>
    </button>
  );
}
