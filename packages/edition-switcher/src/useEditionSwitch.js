import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearTransitionMarker,
  hasIncomingTransition,
  prefersReducedMotion,
  writeTransitionMarker,
} from "./editions.js";

const OUTGOING_DURATION_MS = 640;
const OUTGOING_REDUCED_MS = 260;
const INCOMING_DURATION_MS = 680;
const INCOMING_REDUCED_MS = 260;
const FAILSAFE_TIMEOUT_MS = 2400;

export function useEditionSwitch(currentEdition) {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [emphasizedEdition, setEmphasizedEdition] = useState(null);
  const [transitionPhase, setTransitionPhase] = useState(() =>
    hasIncomingTransition(currentEdition) ? "in" : null,
  );
  const [transitionTarget, setTransitionTarget] = useState(null);

  const triggerRef = useRef(null);
  const navigatingRef = useRef(false);
  const outgoingTimerRef = useRef(null);
  const incomingTimerRef = useRef(null);
  const failsafeTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    clearTimeout(outgoingTimerRef.current);
    clearTimeout(incomingTimerRef.current);
    clearTimeout(failsafeTimerRef.current);
  }, []);

  // Complete incoming reveal once the destination app is mounted.
  useEffect(() => {
    if (transitionPhase !== "in") return undefined;

    const reduced = prefersReducedMotion();
    const duration = reduced ? INCOMING_REDUCED_MS : INCOMING_DURATION_MS;

    // Wait a frame so the destination renders underneath the burn layer cleanly.
    const raf = requestAnimationFrame(() => {
      incomingTimerRef.current = setTimeout(() => {
        clearTransitionMarker();
        setTransitionPhase(null);
      }, duration);
    });

    // Fail-safe so the transition layer can never permanently block the site.
    failsafeTimerRef.current = setTimeout(() => {
      clearTransitionMarker();
      setTransitionPhase(null);
    }, FAILSAFE_TIMEOUT_MS);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(incomingTimerRef.current);
      clearTimeout(failsafeTimerRef.current);
    };
  }, [transitionPhase]);

  // Recover cleanly from browser back/forward cache (bfcache).
  useEffect(() => {
    function handlePageShow(event) {
      if (event.persisted) {
        clearTimers();
        clearTransitionMarker();
        navigatingRef.current = false;
        setTransitionPhase(null);
        setTransitionTarget(null);
        setSelectorOpen(false);
      }
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      clearTimers();
    };
  }, [clearTimers]);

  const openSelector = useCallback((options = {}) => {
    if (navigatingRef.current) return;
    if (options.trigger instanceof HTMLElement) {
      triggerRef.current = options.trigger;
    } else if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    setEmphasizedEdition(options.emphasize ?? null);
    setSelectorOpen(true);
  }, []);

  const closeSelector = useCallback(() => {
    setSelectorOpen(false);
    setEmphasizedEdition(null);
    const trigger = triggerRef.current;
    if (trigger && trigger.isConnected) {
      requestAnimationFrame(() => {
        try {
          trigger.focus({ preventScroll: true });
        } catch {
          trigger.focus();
        }
      });
    }
  }, []);

  const switchEdition = useCallback(
    (edition, event) => {
      // Allow standard browser behavior for Ctrl/Cmd/Shift/middle-click.
      if (
        event &&
        (event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0)
      ) {
        return;
      }

      if (event) event.preventDefault();

      // Selecting the current edition simply closes the selector without reloading.
      if (edition.id === currentEdition) {
        closeSelector();
        return;
      }

      // Prevent duplicate navigations from rapid clicks.
      if (navigatingRef.current) return;
      navigatingRef.current = true;

      const reduced = prefersReducedMotion();
      const duration = reduced ? OUTGOING_REDUCED_MS : OUTGOING_DURATION_MS;

      setTransitionTarget(edition);
      setTransitionPhase("out");
      writeTransitionMarker(currentEdition, edition.id);

      outgoingTimerRef.current = setTimeout(() => {
        window.location.assign(edition.href);
      }, duration);

      // Fail-safe reset in case navigation is aborted by the browser.
      failsafeTimerRef.current = setTimeout(() => {
        navigatingRef.current = false;
        setTransitionPhase(null);
        setTransitionTarget(null);
        clearTransitionMarker();
      }, FAILSAFE_TIMEOUT_MS + 1500);
    },
    [currentEdition, closeSelector],
  );

  return {
    selectorOpen,
    emphasizedEdition,
    transitionPhase,
    transitionTarget,
    openSelector,
    closeSelector,
    switchEdition,
  };
}
