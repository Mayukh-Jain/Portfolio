import ResumeLink from "../../components/ResumeLink";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { X, MapPin, Search } from "lucide-react";
import photo from "../../assets/artwork/mayukh.webp";
import profile from "../../data/profile.json";
import "./board.css";

const records = [
  ["Mayukh Jain", profile.about.profile.text, "Bhopal, India"],
  ["VIT Bhopal", profile.about.education.text, "CGPA 8.46 / 10"],
  [
    "The Bombay file",
    profile.experience.fellowship.text,
    "April – July 2026",
    "https://fossee.in/",
    "Visit FOSSEE",
  ],
  [
    "Cloud credentials",
    profile.about.credentials.text,
    "Azure Data Fundamentals",
    profile.about.credentials.url,
    "Verify credentials on Credly",
  ],
  [
    "Off the clock",
    "I’m drawn to cinema and coding puzzles. Movie title sequences inspired this portfolio, and I practice problem solving on LeetCode and Codeforces.",
    "Codeforces / jackspar",
    "https://leetcode.com/u/jainmayukh/",
    "LeetCode",
  ],
  [
    profile.experience.openSource.title,
    profile.experience.openSource.text,
    "Merged PR #59",
    profile.experience.openSource.doubtDesk,
    "View DoubtDesk pull request",
  ],
  [
    "Confidential",
    profile.about.profile.text,
    "Mayukh Jain · Professional record",
  ],
];
const annotations = [
  "Builds retrieval systems",
  "Cloud & automation",
  "Osdag · PDF rendering",
  "Two credentials",
  "Competitive programming",
  "Two merged pull requests",
];
function CityMap() {
  return (
    <svg
      className="cityMap"
      viewBox="0 0 340 130"
      role="img"
      aria-label="Illustrated location of Bhopal, Madhya Pradesh, India"
    >
      <path
        fill="#a2b9ad"
        d="M0 37Q52 11 81 45T144 54L125 82Q98 60 69 79T0 75ZM143 83Q169 65 187 95L150 101Z"
      />
      <g stroke="#907550" strokeWidth="2" fill="none">
        <path d="M0 12L116 31L178 62L209 42L340 70M12 130L72 99L120 109L151 67L190 62L262 0M141 0L150 43L234 99L340 111M197 0L170 51L207 130M310 0L281 60L313 130" />
        <path strokeDasharray="4 4" d="M0 97Q118 140 164 69T340 37" />
      </g>
      <path fill="#93231b" d="M171 68Q138 24 171 22Q204 24 171 68" />
      <circle cx="171" cy="37" r="6" fill="#fbe5b2" />
      <text x="210" y="88" fill="#551912" fontFamily="Caveat" fontSize="30">
        Bhopal
      </text>
      <text x="14" y="65" fontSize="12" fill="#234742">
        Upper Lake
      </text>
    </svg>
  );
}
function Evidence({ inspect, hidden = false }) {
  const tags = [
    <>
      <img src={photo} alt="" />
      <em>Mayukh Jain</em>
    </>,
    <>
      <MapPin size={19} /> Bhopal, India <em>VIT Bhopal</em>
      <span>CSE · 2023–27</span>
    </>,
    <>
      <span>THE ENGINEERING POST</span>
      <strong>
        IIT Bombay
        <br />
        Summer Fellow
      </strong>
      <span>Open-source software • Osdag</span>
    </>,
    <>
      <span>Certificate of achievement</span>
      <strong>AWS Certified</strong>Solutions Architect
      <br />
      Associate
    </>,
    <>
      <em>After hours…</em>Cinema &amp;
      <br />
      coding puzzles <u>Open note ↗</u>
    </>,
    <>
      <span>OPEN SOURCE</span>
      <strong>DoubtDesk</strong>PDF exports for teachers
    </>,
  ];
  return (
    <div className="evidence">
      <button
        className="dossier"
        onClick={() => inspect(6)}
        aria-label="Open confidential case file and résumé"
      >
        <span>Confidential</span>
      </button>
      {tags.map((tag, i) => (
        <button
          key={i}
          className={"paper pin" + i}
          aria-label={"Read " + records[i][0]}
          onClick={() => inspect(i)}
        >
          {tag}
          {hidden && <small>{annotations[i]}</small>}
        </button>
      ))}
      <svg
        className="thread"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          pathLength="1"
          d="M18 17L50 19L81 14L86 56L50 19L15 54L37 78L86 56"
        />
      </svg>
    </div>
  );
}
export default function Board({ motion }) {
  const desk = useRef(),
    dialog = useRef(),
    lens = useRef();
  const [selected, choose] = useState(0);
  const [title, text, detail, url, link] = records[selected];
  function inspect(i) {
    choose(i);
    dialog.current.showModal();
  }
  function position(x, y) {
    const style = desk.current.style;
    style.setProperty("--lx", Math.min(98, Math.max(2, x)) + "%");
    style.setProperty("--ly", Math.min(95, Math.max(4, y)) + "%");
  }
  function move(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = desk.current.getBoundingClientRect();
    position(
      ((e.clientX - r.left) / r.width) * 100,
      ((e.clientY - r.top) / r.height) * 100,
    );
  }
  function key(e) {
    const r = desk.current.getBoundingClientRect(),
      l = lens.current.getBoundingClientRect();
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    position(
      ((l.left + l.width / 2 - r.left) / r.width) * 100 +
        (e.key === "ArrowLeft" ? -4 : e.key === "ArrowRight" ? 4 : 0),
      ((l.top + l.height / 2 - r.top) / r.height) * 100 +
        (e.key === "ArrowUp" ? -4 : e.key === "ArrowDown" ? 4 : 0),
    );
  }
  useEffect(() => {
    if (!motion) return;
    const el = desk.current.closest("section");
    const context = gsap.context(() => {
      // Limit inherited progress to the small subtrees that consume it.
      gsap
        .timeline({
          defaults: { duration: 1, ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        })
        .fromTo(
          el.querySelectorAll(".equations, .directions, .deskMist"),
          { "--exit": 0 },
          { "--exit": 1 },
          0,
        )
        .fromTo(
          el.querySelectorAll(".evidence"),
          { opacity: 1 },
          { opacity: 0.3 },
          0,
        );
    }, el);
    return () => context.revert();
  }, [motion]);
  return (
    <div className="board" ref={desk}>
      <h2>Every detail tells a story.</h2>
      <Evidence inspect={inspect} />
      <div className="glassView" aria-hidden="true" inert>
        <Evidence hidden />
      </div>
      <button
        ref={lens}
        className="loupe"
        aria-label="Magnifying glass. Drag or use arrow keys to reveal hidden notes"
        onKeyDown={key}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={move}
      />
      <div className="directions">
        <Search size={14} /> Drag the lens · Open a clue
      </div>
      <div className="equations" aria-hidden="true">
        <span>Every detail tells a story.</span>
        <span>ΔG = ΔH − TΔS　·　2H₂ + O₂ → 2H₂O</span>
      </div>
      <dialog
        ref={dialog}
        className={"record" + selected}
        aria-labelledby="fileTitle"
      >
        <button
          aria-label="Close record"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <small>About / File 0{selected + 1}</small>
        <h3 id="fileTitle">{title}</h3>
        {selected === 1 && <CityMap />}
        <p>{text}</p>
        <em>{detail}</em>
        {selected === 6 && (
          <>
            <h4>Education & specialization</h4>
            <p>{profile.about.education.text}</p>
            <h4>Selected achievements</h4>
            <p>{profile.experience.fellowship.text}</p>
            <p>{profile.experience.openSource.text}</p>
            <p>{profile.about.credentials.text}</p>
            <ResumeLink />
          </>
        )}
        {selected === 5 && (
          <a
            href={profile.experience.openSource.sahidawa}
            target="_blank"
            rel="noreferrer"
          >
            View Sahidawa India pull request ↗
          </a>
        )}
        {url && (
          <a href={url} target="_blank" rel="noreferrer">
            {link} ↗
          </a>
        )}
        {selected === 4 && (
          <a
            href="https://codeforces.com/profile/jackspar"
            target="_blank"
            rel="noreferrer"
          >
            Codeforces ↗
          </a>
        )}
      </dialog>
    </div>
  );
}
