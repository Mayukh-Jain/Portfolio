import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import "./terminal.css";

const links = {
  leetcode: "https://leetcode.com/u/jainmayukh/",
  codeforces: "https://codeforces.com/profile/jackspar",
  github: "https://github.com/Mayukh-Jain",
};
function useFeed(name) {
  const [data, set] = useState();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/terminal/?source=" + name, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) set(null);
      });
    return () => controller.abort();
  }, [name, attempt]);
  return {
    data,
    reload() {
      set(undefined);
      retry((n) => n + 1);
    },
  };
}
function Feed({ name, children, feed: { data, reload } }) {
  return (
    <section id={name} tabIndex={-1}>
      <h2>
        <a href={links[name]} target="_blank" rel="noreferrer">
          {name} ↗
        </a>
      </h2>
      {data ? (
        children(data)
      ) : (
        <p role="status">
          {data === null ? (
            <button onClick={reload}>Signal lost · Retry ↻</button>
          ) : (
            "Connecting…"
          )}
        </p>
      )}
    </section>
  );
}
function Calendar({ days }) {
  const [selected, select] = useState();
  const offset = new Date(days[0][0]).getUTCDay();
  return (
    <>
      <div
        className="calendar"
        role="img"
        aria-label="Daily GitHub contribution intensity from zero to four"
      >
        {days.map(([date, level], i) => (
          <i
            key={date}
            style={{
              gridRow: i === 0 ? offset + 1 : undefined,
              background: [
                "#193528",
                "#205a39",
                "#298952",
                "#43ce75",
                "#afffc3",
              ][level],
            }}
            onMouseEnter={() => select(i)}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <div className="legend">
        <span>{days.filter((d) => d[1]).length} active days</span>
        <input
          type="range"
          aria-label="Explore calendar by day"
          min="0"
          max={days.length - 1}
          value={selected ?? days.length - 1}
          onChange={(e) => select(+e.target.value)}
        />
        <span aria-live="polite">
          {selected === undefined
            ? days[0][0] + " → " + days.at(-1)[0]
            : days[selected][0] + " · Level " + days[selected][1] + "/4"}
        </span>
      </div>
    </>
  );
}

function report(name, data) {
  if (!data)
    return data === null ? "Signal lost. Run " + name + " again to retry." : "";
  if (name === "leetcode") {
    const { counts, recent } = data;
    return [
      "@jainmayukh  //  " + counts.All + " problems solved",
      ...["Easy", "Medium", "Hard"].map(
        (k) =>
          k.padEnd(8) +
          String(counts[k]).padStart(4) +
          "  " +
          Math.round((100 * counts[k]) / (counts.All || 1)) +
          "%",
      ),
      "Recent accepts (UTC)",
      ...(recent?.length
        ? recent.map(
            (x) =>
              new Date(x.timestamp * 1000).toISOString().slice(0, 10) +
              "  " +
              x.title,
          )
        : ["None available"]),
    ].join("\n");
  }
  if (name === "codeforces") {
    const { rating, rank, maxRating, maxRank } = data;
    return [
      "@jackspar",
      "Current   " + rating + " / " + rank,
      "Peak      " + maxRating + " / " + maxRank,
      rating === maxRating
        ? "At personal best"
        : maxRating - rating + " points below peak",
    ].join("\n");
  }
  const { days } = data;
  let streak = 0,
    best = 0;
  for (const [, level] of days) {
    streak = level ? streak + 1 : 0;
    best = Math.max(streak, best);
  }
  const active = days.filter(([, level]) => level);
  return [
    "@Mayukh-Jain  //  " + days[0][0] + " → " + days.at(-1)[0],
    "Active days      " + active.length + " / " + days.length,
    "Last 30 days     " +
      days.slice(-30).filter(([, l]) => l).length +
      " active",
    "Longest streak   " + best + " days",
    "Last activity    " + (active.at(-1)?.[0] ?? "None"),
  ].join("\n");
}

function Readout({ name, data, latest }) {
  const text = report(name, data);
  const [progress, setProgress] = useState(0);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (!latest || reduced || !text) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const elapsed = performance.now() - start;
      setProgress(elapsed);
      if (elapsed >= 2200) clearInterval(timer);
    }, 32);
    return () => clearInterval(timer);
  }, [latest, reduced, text]);
  const elapsed = latest && !reduced ? progress : 2200;
  const count = Math.floor(
    Math.max(0, elapsed - 500) * Math.max(0.09, text.length / 1700),
  );
  const bars = Math.min(12, Math.floor(elapsed / 40));
  const done = text && count >= text.length;
  return (
    <div className="readout" aria-busy={!done}>
      <span className="reserve" aria-hidden="true">
        {text}
      </span>
      {done ? (
        text
      ) : (
        <span aria-hidden="true">
          {!text || elapsed < 500
            ? "Retrieving " +
              name +
              " [" +
              "=".repeat(text ? bars : 0) +
              " ".repeat(text ? 12 - bars : 12) +
              "]"
            : text.slice(0, count)}
          ▌
        </span>
      )}
    </div>
  );
}

function Console({ feeds }) {
  const serial = useRef(0);
  const output = useRef(null);

  const [input, type] = useState(""),
    [lines, log] = useState([]),
    [red, toggle] = useState(false);
  const latest = lines.at(-1)?.[0];
  const current = feeds[latest]?.data;
  useLayoutEffect(() => {
    if (lines.length) output.current.scrollIntoView({ block: "nearest" });
  }, [lines, current]);
  function run(value) {
    const command = value.trim().toLowerCase();
    type("");
    if (!command) return;
    let message = "Unknown command. Try help.";
    if (Object.hasOwn(links, command)) {
      if (feeds[command].data === null) feeds[command].reload();
      message = null;
    }
    if (command === "help")
      message =
        "leetcode · codeforces · github · whoami · clear · exit — Try bending a spoon.";
    if (command === "whoami")
      message =
        "Mayukh Jain // AI/ML Engineer & Cloud Architect // Bhopal, India";
    if (command === "spoon") message = "Spoon not found. Try redpill.";
    if (command === "redpill") {
      toggle(!red);
      message = red
        ? "Phosphor restored."
        : "Signal inverted. Run redpill again to return.";
    }
    if (command === "exit") {
      location.assign("/");
      return;
    }
    log(
      command === "clear"
        ? []
        : [...lines.slice(-3), [command, message, ++serial.current]],
    );
  }
  return (
    <div ref={output} className="console" data-red={red}>
      <div role="log">
        {lines.map(([c, m, id], i) => (
          <div key={id}>
            <b>$ {c}</b>{" "}
            {m ?? (
              <Readout
                name={c}
                data={feeds[c].data}
                latest={i === lines.length - 1}
              />
            )}
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
      >
        <b>mj:~$</b>
        <input
          aria-label="Terminal command"
          autoComplete="off"
          spellCheck="false"
          maxLength={60}
          placeholder="Type help to begin…"
          value={input}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") type(lines.at(-1)?.[0] || "");
          }}
        />
        <button>Run ↵</button>
      </form>
      <div className="shortcuts">
        {["help", "whoami", "leetcode", "codeforces", "github", "clear"].map(
          (c) => (
            <button key={c} onClick={() => run(c)}>
              {c}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
function Terminal() {
  const feeds = {
    leetcode: useFeed("leetcode"),
    github: useFeed("github"),
    codeforces: useFeed("codeforces"),
  };
  return (
    <main>
      <div className="bar">
        <a href="/">← Portfolio</a>
        <span>MJ / SYS.07</span>
      </div>
      <header>
        <div className="rain" aria-hidden="true">
          {Array.from({ length: 37 }, (_, i) => (
            <span
              key={i}
              style={{
                animationDelay: -i * 1.31 + "s",
                animationDuration: 4 + (i % 6) + "s",
              }}
            >
              {"01ア7ク9ノメ5テ3イカ0".repeat(3).slice(i % 11, (i % 11) + 15)}
            </span>
          ))}
        </div>
        <small>● MAYUKH JAIN &nbsp; / &nbsp; COMPETITIVE PROGRAMMING</small>
        <h1>
          The Terminal<span>_</span>
        </h1>
        <em>There is no spoon. Only algorithms.</em>
      </header>
      <div className="channels">
        <Feed name="leetcode" feed={feeds.leetcode}>
          {({ counts, recent }) => (
            <>
              <strong>{counts.All}</strong> solved
              <p>
                {["Easy", "Medium", "Hard"].map((k) => (
                  <span key={k}>
                    {k} <b>{counts[k]}</b>{" "}
                  </span>
                ))}
              </p>
              <h3>Recent accepts</h3>
              {recent?.length
                ? recent.map(({ title, titleSlug, timestamp }, i) => (
                    <a
                      className="solve"
                      key={i}
                      href={"https://leetcode.com/problems/" + titleSlug + "/"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <time>
                        {new Date(timestamp * 1000).toISOString().slice(5, 10)}
                      </time>
                      {title}
                    </a>
                  ))
                : "No recent solves available."}
            </>
          )}
        </Feed>
        <Feed name="codeforces" feed={feeds.codeforces}>
          {({ rating, maxRating, rank, maxRank }) => (
            <>
              <strong>{rating}</strong> {rank}
              <p>
                Peak <b>{maxRating}</b> / {maxRank}
              </p>
            </>
          )}
        </Feed>
        <Feed name="github" feed={feeds.github}>
          {(data) => <Calendar {...data} />}
        </Feed>
      </div>
      <Console feeds={feeds} />
    </main>
  );
}
createRoot(document.getElementById("root")).render(<Terminal />);
