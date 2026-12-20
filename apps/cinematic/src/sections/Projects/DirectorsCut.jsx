import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { caseStudies } from "../../data/caseStudies";
import profile from "../../data/profile.json";
import "./cut.css";

const number = (value) => String(value).padStart(2, "0");

export default function DirectorsCut({ index, onClose }) {
  const dialog = useRef(null);
  const project = profile.projects[index];
  const study = caseStudies[project.image];
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return createPortal(
    <dialog
      className="cut"
      ref={dialog}
      aria-labelledby="cutTitle"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      <div className="cutBar">
        {number(index + 1)} / {number(profile.projects.length)}
        <span>Director’s Cut</span>
        <button
          aria-label="Close case study"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
      </div>
      <div className="cutPage">
        <div className="cutTitle">
          <div>
            <small>{project.category}</small>
            <h2 id="cutTitle">{project.name}</h2>
          </div>
          <img
            src={imagePath(project.image)}
            alt=""
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
          />
        </div>
        <h3>
          <small>Act I</small>The problem
        </h3>
        <p>{study.problem}</p>
        <h3>
          <small>Act II</small>Architecture
        </h3>
        <div className="cutDiagram">
          {study.flows.map((flow) => (
            <ol key={flow[0]} aria-label={flow[0] + " flow"}>
              {flow.map((node, i) => (
                <li key={node}>
                  {i > 0 && <ArrowRight size={16} aria-hidden="true" />}
                  {node}
                </li>
              ))}
            </ol>
          ))}
        </div>
        <h3>
          <small>Act III</small>Engineering challenges
        </h3>
        <p>{study.challenge}</p>
        <h3>
          <small>Act IV</small>Results and limitations
        </h3>
        <p>{study.result}</p>
        <div className="cutSources">
          <small>Implementation notes · {study.revision.slice(0, 7)}</small>
          {study.sources.map((path) => (
            <a
              key={path}
              href={
                project.repo + "/blob/" + study.revision + "/" + encodeURI(path)
              }
              target="_blank"
              rel="noreferrer"
            >
              {path.split("/").pop()} <ArrowUpRight size={13} />
            </a>
          ))}
        </div>
        <div className="cutActions">
          <a href={project.demo} target="_blank" rel="noreferrer">
            Live demo ↗
          </a>
          <a href={project.repo} target="_blank" rel="noreferrer">
            Source code ↗
          </a>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

function imagePath(image) {
  return "/shots/" + image + "-card.webp";
}
