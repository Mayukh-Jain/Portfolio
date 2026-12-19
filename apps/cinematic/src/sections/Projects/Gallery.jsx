import gsap from "gsap";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import profile from "../../data/profile.json";
import "./gallery.css";
const { projects } = profile;
const image = (i, suffix = "") =>
  "/shots/" + projects[i].image + suffix + ".webp";
export default function Gallery({ active, request }) {
  const [preview, setPreview] = useState(false);
  const [index, pick] = useState(request.id);
  const viewer = useRef(),
    touch = useRef(null);
  const panel = useRef(),
    drag = useRef(null);
  useLayoutEffect(() => {
    const section = panel.current.parentElement;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.28,
        },
      });
      timeline
        .fromTo(
          section,
          { "--arrival": 1 },
          { "--arrival": 0, duration: 0.94 },
          0,
        )
        .fromTo(
          section,
          { "--departure": 0 },
          { "--departure": 1, duration: 0.94, ease: "power2.in" },
          1.06,
        );
      // Feed the frames into the strip one after the other.
      timeline.from(
        panel.current.querySelectorAll(".negatives button"),
        { opacity: 0, y: 18, stagger: 0.035, duration: 0.31 },
        0.36,
      );
    });
    return () => media.revert();
  }, []);
  function tilt(e) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width,
      y = (e.clientY - rect.top) / rect.height;
    const style = e.currentTarget.style;
    style.setProperty("--pitch", (0.5 - y) * 10 + "deg");
    style.setProperty("--yaw", (x - 0.5) * 12 + "deg");
    style.setProperty("--shine", 100 * x + "%");
  }
  function scrub(e) {
    if (drag.current !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const position = (e.clientX - rect.left) / rect.width;
    pick(
      Math.max(
        0,
        Math.min(projects.length - 1, Math.floor(position * projects.length)),
      ),
    );
  }
  function grab(e) {
    if (e.button !== 0 || !e.isPrimary) return;
    const button = e.target.closest("button");
    if (!button) return;
    drag.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    pick(Number(button.dataset.index));
    touch.current = null;
  }
  const { category, name, description, demo, repo, tools } = projects[index];
  const shift = (delta) =>
    pick((i) => (i + delta + projects.length) % projects.length);
  useEffect(() => {
    pick(request.id);
  }, [request]);
  useEffect(() => {
    if (!active) return;
    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        shift(e.key === "ArrowRight" ? 1 : -1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
  function end(e) {
    const start = touch.current;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
      shift(dx < 0 ? 1 : -1);
    touch.current = null;
  }
  return (
    <div
      className="gallery"
      ref={panel}
      onTouchStart={(e) =>
        (touch.current = e.target.closest(".negatives") ? null : e.touches[0])
      }
      onTouchEnd={end}
    >
      <div className="spread">
        <article aria-live="polite" key={name}>
          <div className="folio">
            Selected work <i /> {String(index + 1).padStart(2, "0")} /{" "}
            {String(projects.length).padStart(2, "0")}
          </div>
          <h2>{name}</h2>
          <p>{description}</p>
          <div className="tools">{tools}</div>
          <div className="external">
            <a href={demo} target="_blank" rel="noreferrer">
              Live demo <ArrowUpRight size={16} />
            </a>
            <a href={repo} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </article>
        <figure
          onPointerMove={tilt}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--yaw");
            e.currentTarget.style.removeProperty("--pitch");
          }}
        >
          <button
            className="print"
            aria-label={"Enlarge " + name}
            onClick={() => {
              setPreview(true);
              viewer.current.showModal();
            }}
          >
            <img
              key={index}
              src={image(index, "-card")}
              alt={name + " homepage"}
              loading="lazy"
            />
            <Expand size={18} />
          </button>
          <figcaption>
            {category}
            <div>
              <button aria-label="Previous project" onClick={() => shift(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next project" onClick={() => shift(1)}>
                <ArrowRight />
              </button>
            </div>
          </figcaption>
        </figure>
      </div>
      <div
        className="negatives"
        aria-label="Project contact sheet"
        onPointerDown={grab}
        onPointerMove={scrub}
        onLostPointerCapture={() => (drag.current = null)}
        onDragStart={(e) => e.preventDefault()}
      >
        {projects.map(({ name: title }, i) => (
          <button
            key={title}
            data-index={i}
            title={title}
            aria-label={title}
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            <img loading="lazy" src={image(i, "-thumb")} alt="" />
            <span>{String(i + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={viewer}
        onClose={() => setPreview(false)}
        aria-label={name + " preview"}
        onClick={() => viewer.current.close()}
      >
        <button aria-label="Close preview">
          <X />
        </button>
        {preview && <img src={image(index)} alt={name} />}
      </dialog>
    </div>
  );
}
