import { useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUpRight, FileText, X } from "lucide-react";
import "./fellowship.css";

export default function Fellowship({ entry }) {
  const dialog = useRef(null);
  const { work } = entry;
  return (
    <>
      <button
        className="examineWork"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current.showModal();
          dialog.current.scrollTop = 0;
        }}
      >
        Examine the work <ArrowUpRight size={16} />
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="osdagWork"
          aria-labelledby="osdagTitle"
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current.close();
          }}
        >
          <div className="osdagBar">
            {entry.title} · FOSSEE
            <button
              aria-label="Close fellowship details"
              onClick={() => dialog.current.close()}
            >
              <X size={20} />
            </button>
          </div>
          <div className="osdagBody">
            <h2 id="osdagTitle">Osdag without a desktop</h2>
            <h3>Technical challenge</h3>
            <p>
              Osdag’s steel connection calculations still referenced Qt widgets.
              Even when the command line could run a design check, the PDF
              generator depended on the desktop viewer to capture the connection
              from four angles.
            </p>
            <h3>My contribution</h3>
            <p>
              I removed interface dependencies from more than 20 core files,
              moved checkbox handling into the GUI and converted the GUI package
              to relative imports. I also fixed a timing bug that could leave
              the desktop viewer disconnected from the design logic.
            </p>
            <p>
              For command-line runs, I built a PythonOCC renderer that draws the
              connection offscreen. The CLI saves isometric, top, front and side
              views as PNGs before generating the PDF.
            </p>
            <figure className="osdagFlow">
              <figcaption>Report architecture</figcaption>
              <div>Design input (.osi) → Osdag CLI</div>
              <ArrowDown aria-hidden="true" />
              <div>osdag-core · steel connection design</div>
              <ArrowDown aria-hidden="true" />
              <div className="osdagBranches">
                <span>
                  Calculation results
                  <br />
                  Design checks
                </span>
                <span>
                  CAD geometry
                  <br />
                  Offscreen renderer → 4 PNGs
                </span>
              </div>
              <ArrowDown aria-hidden="true" />
              <div>PDF report · checks and views</div>
            </figure>
            <h3>Generate a report</h3>
            <code>
              osdag-cli run module -i TensionBolted.osi -t generate_report -o
              result.pdf
            </code>
            <a
              className="osdagExample"
              href={work.example}
              target="_blank"
              rel="noreferrer"
            >
              <FileText aria-hidden="true" /> Fin plate report · PDF, 7 pages{" "}
              <ArrowUpRight size={17} />
            </a>
            <p>
              This Osdag example dates from 2018, before my fellowship. See page
              4 for the design checks and page 6 for the connection views.
            </p>
            <h3>Code and contributions</h3>
            <div className="osdagLinks">
              {Object.entries(work.links).map(([label, href]) => (
                <a key={href} href={href} target="_blank" rel="noreferrer">
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
