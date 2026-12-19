import ResumeLink from "../../components/ResumeLink";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { RotateCcw, Send, Power, ArrowDown } from "lucide-react";
import gsap from "gsap";
import "./contact.css";

const rows = ["ABCDEFGH", "IJKLMNOPQ", "RSTUVWXYZ"];
const hues = ["#ffd15b", "#f45a38", "#59ffd4", "#93caff", "#ff9dd1"];
export default function Contact({ active, motion }) {
  const room = useRef(),
    field = useRef(),
    timer = useRef(),
    queue = useRef([]);
  const [dark, switchWorld] = useState(false),
    [message, write] = useState(""),
    [light, setLight] = useState(null),
    [status, setStatus] = useState("idle");
  const sending = status === "sending";
  function transmit(text, reset = false) {
    if (reset) {
      queue.current = [];
      clearTimeout(timer.current);
      timer.current = null;
    }
    queue.current.push(
      ...(text.toUpperCase().match(/[A-Z]/g) || []).slice(-32),
    );
    if (timer.current) return;
    function next() {
      const letter = queue.current.shift();
      if (!letter) {
        setLight(null);
        timer.current = null;
        return;
      }
      setLight({ letter });
      timer.current = setTimeout(next, reset ? 360 : 175);
    }
    next();
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    if (!motion) return;
    const node = room.current;
    const context = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: node.parentElement,
          start: "top bottom",
          end: "top top",
          scrub: 0.2,
        },
      });
      tl.fromTo(
        ".interference",
        { opacity: 0 },
        { opacity: 0.48, duration: 0.16 },
        0,
      )
        .to(".interference", { opacity: 0, duration: 0.18 }, 0.16)
        .fromTo(
          ".roomSet",
          { opacity: 0 },
          { opacity: 1, duration: 0.42 },
          0.34,
        )
        .fromTo(
          ".wireRow",
          { opacity: 0.16 },
          { opacity: 1, duration: 0.09, stagger: 0.04 },
          0.52,
        )
        .to(".wireRow", { opacity: 0.42, duration: 0.07 }, 0.7)
        .to(".wireRow", { opacity: 1, duration: 0.18 }, 0.77)
        .fromTo(
          ".signalForm",
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.35 },
          0.65,
        );
    }, node);
    return () => context.revert();
  }, [motion]);
  function append(letter) {
    if (message.length >= 3000 || sending) return;
    const el = field.current;
    const pos = el.selectionStart;
    write(message.slice(0, pos) + letter + message.slice(el.selectionEnd));
    setStatus("idle");
    transmit(letter);
    requestAnimationFrame(() => el.setSelectionRange(pos + 1, pos + 1));
  }
  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget,
      body = new FormData(form);
    if (!message.trim()) {
      field.current.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("https://formspree.io/f/mreeakdy", {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
        signal: AbortSignal.timeout(18000),
      });
      if (!response.ok) throw Error();
      form.reset();
      write("");
      setStatus("sent");
      transmit("THANK YOU", true);
    } catch {
      setStatus("error");
    }
  }
  return (
    <div
      className={
        "signal " + (dark ? "alternate " : "") + (active ? "tuned" : "")
      }
      ref={room}
    >
      <div className="interference" />
      <div className="roomSet">
        <div className="roomArt" />
        {dark && <div className="otherRoom" />}
        <div className="roots" />
        <div className="alphabet">
          {rows.map((letters, row) => (
            <div key={letters} className="wireRow">
              <svg
                aria-hidden="true"
                viewBox="0 0 100 12"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 1Q50 12 100 1"
                  stroke="#160e0b"
                  strokeWidth=".55"
                  fill="none"
                />
              </svg>
              {[...letters].map((c, i) => {
                const amount = (i + 0.5) / letters.length;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-label={"Type " + c}
                    disabled={sending}
                    className={light?.letter === c ? "shining" : ""}
                    onClick={() => append(c)}
                    style={{
                      "--hue": hues[(i + row * 2) % 5],
                      "--drop":
                        ((1 + 22 * amount * (1 - amount)) / 12) * 100 + "%",
                      "--turn": ((i * 13 + row * 3) % 17) - 8 + "deg",
                    }}
                  >
                    <i key={light?.letter === c ? "on" : "off"} />
                    {c}
                  </button>
                );
              })}
            </div>
          ))}
          <button
            className="switch"
            aria-pressed={dark}
            onClick={() => switchWorld(!dark)}
          >
            <Power size={15} />
            {dark ? "Return to living room" : "Switch dimension"}
          </button>
        </div>
        <form
          className="signalForm"
          onSubmit={submit}
          onChange={() => {
            if (!sending) setStatus("idle");
          }}
        >
          <small>06 / Contact</small>
          <h2>Send me a signal</h2>
          <label>
            Name
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              disabled={sending}
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={sending}
            />
          </label>
          <label>
            Message
            <textarea
              name="message"
              ref={field}
              value={message}
              maxLength={3000}
              required
              disabled={sending}
              placeholder="Type here or tap the lights"
              onChange={(e) => {
                write(e.target.value);
                if (e.nativeEvent.data) transmit(e.nativeEvent.data);
              }}
            />
          </label>
          <button className="transmit" disabled={sending || !message.trim()}>
            {sending ? "Sending…" : "Send transmission"} <Send size={15} />
          </button>
          <div role="status">
            {status === "sent" ? (
              <>Thank you! Message sent.</>
            ) : status === "error" ? (
              "Couldn’t confirm delivery. Retry or email me below."
            ) : (
              ""
            )}
          </div>
          <div className="socials">
            <a href="mailto:jainmayukh@gmail.com">Email</a>
            <a href="https://github.com/Mayukh-Jain">GitHub</a>
            <a href="https://www.linkedin.com/in/mayukh-jain-b4732128a">
              LinkedIn
            </a>
            <ResumeLink />
          </div>
        </form>
        <a className="mobileCredits" href="#credits">
          End credits <ArrowDown size={14} />
        </a>
      </div>
    </div>
  );
}
export function Credits({ active, replay }) {
  return (
    <div id="credits" className={active ? "rolling" : ""}>
      <div className="roll">
        <small>Written, designed &amp; developed by</small>
        <strong>Mayukh Jain</strong>
        <small>Built with</small>
        <strong>React · Vite · GSAP</strong>
        <p>Thank you for watching.</p>
      </div>
      <div className="fin">
        <h2>The End</h2>
        <button onClick={replay}>
          <RotateCcw size={16} /> Replay
        </button>
      </div>
    </div>
  );
}
