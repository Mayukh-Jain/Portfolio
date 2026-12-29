import ResumeLink from "../../components/ResumeLink";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, ArrowDown } from "lucide-react";
import { outline } from "../../components/Figure";
import src from "../../assets/artwork/ink.webp";
import "./ink.css";

const picture = new Image();
picture.src = src;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const [head, glasses] = outline.map((d) => new Path2D(d));
function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

// A stable field lets each patch of ink return at the same scroll position.
function makeWash() {
  const mask = document.createElement("canvas");
  mask.width = 360;
  mask.height = 240;
  const ctx = mask.getContext("2d");
  let seed = 37;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const values = new Float32Array(360 * 240);
  for (const step of [60, 30, 15, 7, 3, 1]) {
    const stride = Math.ceil(360 / step) + 1;
    const grid = Float32Array.from(
      { length: stride * (Math.ceil(240 / step) + 1) },
      random,
    );
    for (let i = 0; i < values.length; i++) {
      const x = (i % 360) / step,
        y = Math.floor(i / 360) / step;
      const a = Math.floor(y) * stride + Math.floor(x),
        u = smooth(x % 1),
        v = smooth(y % 1);
      values[i] +=
        ((grid[a] * (1 - u) + grid[a + 1] * u) * (1 - v) +
          (grid[a + stride] * (1 - u) + grid[a + stride + 1] * u) * v -
          0.5) *
        Math.sqrt(step) *
        0.037;
    }
  }
  const pixels = ctx.createImageData(360, 240);
  for (let i = 0; i < values.length; i++) {
    const distance = Math.hypot(
      ((i % 360) - 180) / 180,
      (Math.floor(i / 360) - 120) / 120,
    );
    values[i] = clamp(0.75 - distance * 0.46 + values[i]) * 0.72 + 0.12;
  }
  // Quantize the noise once. Each frame only looks up the mask alpha.
  const field = Uint16Array.from(values, (value) => Math.round(value * 1024));
  const ramp = Uint8ClampedArray.from(
    { length: 2049 },
    (_, i) => 255 * smooth(((i - 1024) / 1024 + 0.12) / 0.24),
  );
  let previous = -1;
  return (c, progress) => {
    const level = Math.round(progress * 1024);
    if (previous !== level) {
      previous = level;
      for (let i = 0; i < field.length; i++)
        pixels.data[i * 4 + 3] = ramp[1024 + level - field[i]];
      ctx.putImageData(pixels, 0, 0);
    }
    c.globalCompositeOperation = "destination-out";
    c.drawImage(mask, -600, -400, 1200, 800);
  };
}
const sheet = document.createElement("canvas");
sheet.width = 1200;
sheet.height = 800;
const g = sheet.getContext("2d");
const fontReady = document.fonts.load("132px Anton").catch(() => null);
const ready = picture
  .decode()
  .then(() => {
    g.drawImage(picture, 0, 0, 1200, 800);
    const pixels = g.getImageData(0, 0, 1200, 800),
      data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i + 3] = 255 - data[i];
      data[i] = data[i + 1] = data[i + 2] = 9;
    }
    g.putImageData(pixels, 0, 0);
    return makeWash();
  })
  .catch(() => null);
export default function Ink({ intro, replay, motion, active, loop }) {
  const [fallback, setFallback] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (intro) {
      ref.current.width = ref.current.width;
      return;
    }
    if (!active) return;
    const canvas = ref.current,
      c = canvas.getContext("2d"),
      stage = canvas.parentElement;
    let frame = null,
      done = false,
      start,
      last = 0,
      x = 0,
      y = 0,
      force = 0,
      width,
      height,
      size;
    const drops = [];
    let wash;

    let scroll = -1;
    const home = stage.parentElement;
    const board = home.nextElementSibling.querySelector(".caseScene");
    const evidence = board.querySelector(".board > .evidence");
    const photo = evidence.querySelector(".pin0");
    const print = photo.querySelector("img");
    const threads = evidence.querySelector(".thread");
    function wake() {
      if (!done && frame === null) frame = requestAnimationFrame(draw);
    }
    function resize() {
      wake();

      width = canvas.clientWidth;
      height = canvas.clientHeight;
      // Bound the backing store on high-DPI displays, keeping full detail on phones.
      const ratio = Math.min(
        devicePixelRatio,
        2,
        Math.sqrt(2100000 / (width * height)),
      );
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      c.setTransform(
        ratio,
        0,
        0,
        ratio,
        (width / 2) * ratio,
        height * 0.46 * ratio,
      );
      size = Math.min(width * 0.97, height * 1.01);
    }
    function move(e) {
      if (!wash) return;
      const rect = canvas.getBoundingClientRect();
      x = (Math.abs(e.clientX - width / 2) / size) * 1200;
      y = ((e.clientY - rect.top - height * 0.46) / size) * 1200;
      force = motion ? 1 : 0;
      wake();
    }
    function splash(e) {
      if (!wash) return;
      move(e);
      const created = performance.now();
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * 6.28,
          d = Math.random() ** 2 * 165;
        drops.push({
          x,
          y,
          dx: Math.cos(a) * d,
          dy: Math.sin(a) * d,
          r: (Math.random() * 14) / (1 + d / 36) + 1,
          t: created,
        });
      }
    }
    function draw(now) {
      if (done) return;
      frame = null;
      // Use the same scroll position as the native sticky board. A second
      // easing loop lets the dissolve drift past a stop or reversal.
      const progress = motion ? clamp(window.scrollY / height) : 0;
      const dt = Math.min(40, now - last);
      if (progress === 1 && scroll === 1) return;
      if (motion && progress !== scroll) {
        const pull = 1 - smooth((progress - 0.44) / 0.39);
        evidence.style.transform = "scale(" + (1 + pull * 1.55) + ")";
        print.style.setProperty("--pull", pull);
        photo.style.setProperty("--case", smooth((progress - 0.32) / 0.36));
        threads.style.setProperty("--string", smooth((progress - 0.67) / 0.22));
        board.style.setProperty("--notes", smooth((progress - 0.79) / 0.2));
        stage.style.setProperty("--caption", 1 - smooth(progress / 0.3));
        stage.style.opacity = 1 - smooth((progress - 0.21) / 0.75);
      }
      scroll = progress;
      last = now;
      // Keep the About transition working even if the artwork never arrives.
      if (!wash) {
        return;
      }
      const t = motion ? (now - start) / 1000 : 5;
      const bloom = smooth(t / 2.65),
        reveal = smooth((t - 0.22) / 1.6);

      force *= Math.exp(-dt / 220);
      c.clearRect(-width / 2, -height * 0.46, width, height);
      if (scroll >= 0.96) {
        return;
      }
      c.save();
      c.scale(size / 1200, size / 1200);
      const zoom = 1 + scroll * 0.14 - 0.045 * (1 - bloom);
      c.scale(zoom, zoom);
      for (let sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        if (loop && t < 2.55) {
          const fold = 1 - smooth((t - 0.72) / 1.83);
          c.transform(1 - 0.18 * fold, -0.26 * fold, 0, 1 - 0.14 * fold, 0, 0);
        }
        if (force < 0.01 || bloom < 1) {
          c.drawImage(sheet, 600, 0, 600, 800, 0, -400, 600, 800);
        } else
          for (let row = 0; row < 800; row += 4) {
            const dy = row - 400;
            const flow =
              force *
              Math.exp(-(((dy - y) / 115) ** 2)) *
              Math.sin(dy * 0.028 + now * 0.005) *
              65;
            const widthAtRow = Math.max(
              0,
              600 + flow + Math.sin(dy * 0.04 + t * 2) * 4 * force,
            );

            c.drawImage(sheet, 600, row, 600, 4, 0, dy, widthAtRow, 4);
          }
        c.fillStyle = "#100f0e";
        for (const d of drops) {
          const age = (now - d.t) / 1000,
            progress = motion ? smooth(age * 2) : 1;
          c.save();
          c.globalAlpha *= 1 - smooth((age - 2) / 2);
          dot(
            c,
            d.x + d.dx * progress,
            d.y + d.dy * progress,
            d.r * (1 + progress),
          );
          c.restore();
        }
        c.restore();
      }
      while (drops.length && now - drops[0].t > 4000) drops.shift();
      c.save();
      c.globalAlpha *= reveal;
      c.scale(0.86, 0.86);
      c.translate(-326, -526 + 12 * (1 - reveal));
      c.fillStyle = "#080808";
      c.fill(head);
      c.globalCompositeOperation = "destination-out";
      c.lineWidth = 8;
      c.stroke(glasses);
      c.restore();
      c.save();
      c.globalAlpha *= smooth((t - 0.65) / 1.35);
      c.fillStyle = "#090909";
      c.beginPath();
      c.ellipse(0, 42, 415, 115, 0, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = "destination-out";
      c.font = "132px Anton, Impact, sans-serif";
      c.textAlign = "center";
      c.fillText("MAYUKH JAIN", 0, 99, 680);
      c.restore();
      const dissolve = Math.max(0.855 * (1 - bloom), smooth(scroll / 0.93));
      if (dissolve > 0) wash(c, dissolve);
      c.restore();

      // Only repaint while ink or scroll progress is changing.
      if (force >= 0.01 || drops.length || bloom < 1) wake();
    }
    resize();
    window.addEventListener("resize", resize);
    if (motion) window.addEventListener("scroll", wake, { passive: true });
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("click", splash);
    const timeout = setTimeout(() => setFallback(true), 1000);
    ready.then((mask) => {
      if (done) return;
      clearTimeout(timeout);
      setFallback(!mask);
      if (!mask) return;
      wash = mask;
      fontReady.then(wake);
      start = performance.now();
      if (window.scrollY > 0) {
        start -= 5000;
      }
      wake();
    });
    return () => {
      done = true;
      clearTimeout(timeout);
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("click", splash);
    };
  }, [intro, active, motion, loop]);
  return (
    <div className={intro ? "test preparing" : "test visible"}>
      <canvas
        ref={ref}
        aria-hidden={fallback}
        aria-label="Mayukh Jain. Move to distort the ink. Click to splash."
      />
      <div className={fallback ? "signature inkFallback" : "signature"}>
        <h1>Mayukh Jain</h1>
        <strong>AI/ML Engineer &amp; Cloud Architect</strong>
        <p>One developer. Multiple universes.</p>
      </div>
      <div className="inktools">
        <button onClick={replay}>
          <RotateCcw size={14} /> Replay intro
        </button>
        {!fallback && <span>Move to distort &middot; Click to splash</span>}
        <ResumeLink />
        <a href="#about">
          Explore <ArrowDown size={16} />
        </a>
      </div>
    </div>
  );
}
