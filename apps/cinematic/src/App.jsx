import SceneBridge from "./components/SceneBridge";
import Board from "./sections/About/Board";
import Gallery from "./sections/Projects/Gallery";
import Lab from "./sections/Skills/Lab";
import { Fragment, Suspense, lazy, useCallback, useEffect, useState } from "react";
import Navigation from "./components/Navigation";
import { useSceneNavigation } from "./hooks/useSceneNavigation";
import Titles from "./components/Preloader/Titles";
import IntroSound from "./components/Preloader/IntroSound";
import Forest from "./sections/Experience/Forest";
import {
  FilmBurn,
  hasIncomingTransition,
  isPreviewMode,
  useEditionSwitch,
} from "@portfolio/edition-switcher";
import "@portfolio/edition-switcher/styles.css";
import "./components/Preloader/intro.css";
import "./styles/global.css";
import Ink from "./sections/Home/Ink";
import Contact, { Credits } from "./sections/Contact/Contact";

const EditionSelector = lazy(() =>
  import("@portfolio/edition-switcher").then((mod) => ({
    default: mod.EditionSelector,
  })),
);

const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const previewMode = isPreviewMode();

export default function App() {
  const [loop, repeat] = useState(0);
  const {
    selectorOpen,
    emphasizedEdition,
    transitionPhase,
    openSelector,
    closeSelector,
    switchEdition,
  } = useEditionSwitch("cinematic");

  function returnHome() {
    history.replaceState(history.state, "", "#home");
    window.scrollTo({ top: 0, behavior: "instant" });
    setActive(0);
  }
  function replayIntro() {
    returnHome();
    show(true);
  }
  function replayFilm() {
    returnHome();
    repeat((n) => n + 1);
    show(motion);
  }
  const [project, setProject] = useState({ id: 0, version: 0 });
  const [selectorMounted, setSelectorMounted] = useState(false);
  function openProject(id) {
    setProject((prev) => ({ id, version: prev.version + 1 }));
    location.hash = "projects";
  }

  useEffect(() => {
    if (selectorOpen) {
      setSelectorMounted(true);
    }
  }, [selectorOpen]);

  const [active, setActive] = useSceneNavigation(),
    [menu, open] = useState(false),
    // Skip preloader when arriving via edition switch or inside preview mode.
    [intro, show] = useState(
      () => motion && !previewMode && !hasIncomingTransition("cinematic"),
    ),
    [blending, blend] = useState(false);

  const handleOpenEditions = useCallback(
    (e, options = {}) => {
      openSelector({
        trigger: e?.currentTarget,
        ...options,
      });
    },
    [openSelector],
  );

  useEffect(() => {
    if (!intro) {
      blend(false);
      const id = location.hash.slice(1);
      if (id)
        document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
      return;
    }
    // Let the bloom develop behind the departing title card.
    const bloom = setTimeout(() => blend(true), 3300);
    const timer = setTimeout(() => show(false), 4600);
    return () => {
      clearTimeout(bloom);
      clearTimeout(timer);
    };
  }, [intro]);

  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") {
        if (selectorOpen) return;
        open(false);
        show(false);
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [selectorOpen]);

  const scenes = {
    Home: (
      <Ink
        intro={intro && !blending}
        replay={replayIntro}
        motion={motion}
        active={active < 2}
        loop={loop}
      />
    ),
    About: (
      <>
        <div className="boardTrack">
          <div className="caseScene">
            <Board motion={motion} />
          </div>
        </div>
        <div className="deskMist" aria-hidden="true" />
      </>
    ),
    Skills: (
      <Lab motion={motion} onProject={openProject} />
    ),
    Projects: <Gallery request={project} active={!intro && active === 3} />,
    Experience: (
      <Forest
        motion={motion}
        onExploreTimeline={
          previewMode
            ? undefined
            : (trigger) =>
                openSelector({ trigger, emphasize: "classic" })
        }
      />
    ),
    Contact: <Contact motion={motion} active={active === 5} />,
  };
  const names = Object.keys(scenes);
  const next = names[active + 1];
  return (
    <>
      <FilmBurn phase={transitionPhase} />
      {!previewMode && selectorMounted && (
        <Suspense fallback={null}>
          <EditionSelector
            isOpen={selectorOpen}
            currentEdition="cinematic"
            emphasizedEdition={emphasizedEdition}
            onClose={closeSelector}
            onSelect={switchEdition}
          />
        </Suspense>
      )}
      {intro && (
        <div className="intro">
          <Titles />
          <IntroSound />
          <button onClick={() => show(false)}>Skip intro ↗</button>
        </div>
      )}
      <div
        inert={intro || selectorOpen}
        className={"app current" + active}
      >
        <Navigation
          names={names}
          active={active}
          menu={menu}
          open={open}
          onOpenEditions={handleOpenEditions}
          hideEditions={previewMode}
        />
        {names.map((name) => (
          <Fragment key={name}>
          <SceneBridge name={name}/>
          <section
            id={name.toLowerCase()}
            aria-label={name}
            onPointerMove={(e) => {
              if (motion && name === "Experience") {
                e.currentTarget.style.setProperty(
                  "--x",
                  (e.clientX / innerWidth - 0.5) * 32 + "px",
                );
                e.currentTarget.style.setProperty(
                  "--y",
                  (e.clientY / innerHeight - 0.5) * 24 + "px",
                );
              }
            }}
          >
            {scenes[name]}
          </section></Fragment>
        ))}
        <Credits
          replay={replayFilm}
          active={active === 6}
          returnHome={returnHome}
          switchEdition={switchEdition}
          motion={motion}
        />
        {active < names.length && (
          <footer>
            {String(active + 1).padStart(2, "0")}
            <i />
            {String(names.length).padStart(2, "0")}
            <a href={"#" + (next?.toLowerCase() ?? "credits")}>
              {next ? "Next / " + next : "End credits"} &darr;
            </a>
          </footer>
        )}
      </div>
    </>
  );
}
