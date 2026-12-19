import React, { useEffect, useRef, useState } from "react";

export default function EditionCard({
  edition,
  isCurrent,
  isEmphasized,
  isHovered,
  isDimmed,
  isOpen,
  onHoverStart,
  onHoverEnd,
  onSelect,
  index,
}) {
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  // Mount video source only while the selector overlay is open.
  useEffect(() => {
    if (isOpen) {
      setShouldLoadVideo(true);
      setVideoFailed(false);
      return undefined;
    }

    // Pause and release media decoder resources when the selector closes.
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    setVideoReady(false);
    setShouldLoadVideo(false);
    return undefined;
  }, [isOpen]);

  // Ensure playback resumes smoothly when open and video is ready.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isOpen || !shouldLoadVideo || videoFailed) return;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay interruption errors; poster remains visible.
      });
    }
  }, [isOpen, shouldLoadVideo, videoFailed]);

  const cardClasses = [
    "dc-card",
    isCurrent ? "is-current" : "",
    isEmphasized ? "is-emphasized" : "",
    isHovered ? "is-hovered" : "",
    isDimmed ? "is-dimmed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={edition.href}
      className={cardClasses}
      style={{ "--dc-card-index": index }}
      onClick={(e) => onSelect(edition, e)}
      onMouseEnter={() => onHoverStart(edition.id)}
      onMouseLeave={onHoverEnd}
      onFocus={() => onHoverStart(edition.id)}
      onBlur={onHoverEnd}
      aria-current={isCurrent ? "page" : undefined}
      data-edition={edition.id}
    >
      <div className="dc-frame">
        <div className="dc-frame-inner">
          {/* Poster displays immediately before video streams */}
          <img
            className="dc-preview-poster"
            src={edition.previewPoster}
            alt={edition.previewAlt}
            decoding="async"
            loading="eager"
          />

          {/* Actual animated recording streams lazily only while open */}
          {shouldLoadVideo && !videoFailed && (
            <video
              ref={videoRef}
              className={`dc-preview-video ${videoReady ? "is-ready" : ""}`}
              src={edition.previewWebm}
              poster={edition.previewPoster}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              onCanPlay={() => setVideoReady(true)}
              onError={() => setVideoFailed(true)}
            />
          )}

          {/* Subtle projector sheen and edge vignette */}
          <div className="dc-frame-sheen" aria-hidden="true" />
          <div className="dc-frame-vignette" aria-hidden="true" />
          <div className="dc-frame-corners" aria-hidden="true" />
        </div>
      </div>

      <div className="dc-card-meta">
        <span className="dc-card-index">
          {edition.number} / {edition.tag}
        </span>
        <strong className="dc-card-title">{edition.title}</strong>
        <span className="dc-card-subtitle">{edition.subtitle}</span>
        <span className={`dc-card-status ${isCurrent ? "is-playing" : ""}`}>
          {isCurrent ? (
            <>
              <span className="dc-status-dot" aria-hidden="true" />
              NOW PLAYING
            </>
          ) : (
            <>
              VIEW EDITION <span aria-hidden="true">↗</span>
            </>
          )}
        </span>
      </div>
    </a>
  );
}
