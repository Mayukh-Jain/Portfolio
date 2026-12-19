import React, { useCallback, useEffect, useRef, useState } from "react";
import EditionCard from "./EditionCard.jsx";
import { EDITIONS, prefersReducedMotion } from "./editions.js";

const CLOSE_ANIMATION_MS = 380;
const CLOSE_REDUCED_MS = 120;

export default function EditionSelector({
  isOpen,
  currentEdition,
  emphasizedEdition = null,
  onClose,
  onSelect,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closeTimerRef = useRef(null);

  // Sync mount/unmount with closing transition choreography.
  useEffect(() => {
    clearTimeout(closeTimerRef.current);
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      setHoveredId(null);
    } else if (rendered) {
      setClosing(true);
      const delay = prefersReducedMotion()
        ? CLOSE_REDUCED_MS
        : CLOSE_ANIMATION_MS;
      closeTimerRef.current = setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, delay);
    }
    return () => clearTimeout(closeTimerRef.current);
  }, [isOpen, rendered]);

  // Body scroll lock without layout jump.
  useEffect(() => {
    if (!rendered) return undefined;
    const html = document.documentElement;
    const body = document.body;
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [rendered]);

  // Focus initial control and trap keyboard focus within the dialog.
  useEffect(() => {
    if (!isOpen || !rendered) return undefined;

    const focusTimer = setTimeout(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (emphasizedEdition) {
        const target = dialog.querySelector(
          `[data-edition="${emphasizedEdition}"]`,
        );
        if (target instanceof HTMLElement) {
          target.focus({ preventScroll: true });
          return;
        }
      }
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 60);

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, rendered, emphasizedEdition, onClose]);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  if (!rendered) return null;

  const overlayClass = [
    "dc-overlay",
    isOpen && !closing ? "is-open" : "",
    closing ? "is-closing" : "",
    emphasizedEdition ? "has-emphasis" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={dialogRef}
      className={overlayClass}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dc-heading"
      aria-describedby="dc-tagline"
      data-current-edition={currentEdition}
      onClick={handleBackdropClick}
    >
      {/* Film gates / cinematic curtains */}
      <div className="dc-curtain dc-curtain--top" aria-hidden="true" />
      <div className="dc-curtain dc-curtain--bottom" aria-hidden="true" />

      {/* Atmospheric archive layers */}
      <div className="dc-grain" aria-hidden="true" />
      <div className="dc-vignette" aria-hidden="true" />
      <div className="dc-scanlines" aria-hidden="true" />
      <div className="dc-perforations dc-perforations--left" aria-hidden="true" />
      <div className="dc-perforations dc-perforations--right" aria-hidden="true" />

      <div className="dc-shell" onClick={handleBackdropClick}>
        {/* Top bar */}
        <div className="dc-topbar">
          <span className="dc-brand" aria-hidden="true">
            MJ.
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            className="dc-close"
            onClick={onClose}
            aria-label="Close edition selector"
          >
            <span className="dc-close-label">CLOSE</span>
            <span className="dc-close-icon" aria-hidden="true">
              ×
            </span>
          </button>
        </div>

        {/* Center stage */}
        <div className="dc-stage" onClick={handleBackdropClick}>
          <div className="dc-header">
            <p className="dc-eyebrow">THE DIRECTOR’S CUT</p>
            <div className="dc-heading-mask">
              <h2 id="dc-heading" className="dc-heading">
                CHOOSE YOUR EDITION
              </h2>
            </div>
          </div>

          <div className="dc-grid">
            {EDITIONS.map((edition, index) => {
              const isCurrent = edition.id === currentEdition;
              const isEmphasized = edition.id === emphasizedEdition;
              const isHovered = hoveredId === edition.id;
              const isDimmed =
                hoveredId !== null
                  ? hoveredId !== edition.id
                  : emphasizedEdition !== null &&
                    emphasizedEdition !== edition.id;

              return (
                <EditionCard
                  key={edition.id}
                  edition={edition}
                  index={index}
                  isCurrent={isCurrent}
                  isEmphasized={isEmphasized}
                  isHovered={isHovered}
                  isDimmed={isDimmed}
                  isOpen={isOpen && !closing}
                  onHoverStart={setHoveredId}
                  onHoverEnd={() => setHoveredId(null)}
                  onSelect={onSelect}
                />
              );
            })}
          </div>

          <p id="dc-tagline" className="dc-tagline">
            Same developer. Different stories.
          </p>
        </div>
      </div>
    </div>
  );
}
