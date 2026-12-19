import { Menu, X } from "lucide-react";
import { EditionButton } from "@portfolio/edition-switcher";

export default function Navigation({
  names,
  active,
  menu,
  open,
  onOpenEditions,
  hideEditions = false,
}) {
  return (
    <header>
      <a href="#home" className="logo" onClick={() => open(false)}>
        MJ.
      </a>
      <nav className={menu ? "open" : ""}>
        {names.map((name, i) => (
          <a
            key={name}
            aria-current={active === i ? "page" : undefined}
            onClick={() => open(false)}
            href={"#" + name.toLowerCase()}
          >
            {name}
          </a>
        ))}
        {!hideEditions && (
          <button
            type="button"
            className="navEditionMobile"
            onClick={(e) => {
              open(false);
              onOpenEditions(e);
            }}
          >
            Switch edition ↗
          </button>
        )}
      </nav>
      <div className="headerActions">
        {!hideEditions && (
          <EditionButton
            onClick={(e) => {
              open(false);
              onOpenEditions(e);
            }}
            tooltip="Switch edition"
            ariaLabel="Switch portfolio edition"
            tooltipPosition="bottom"
            variant="cinematic"
            className="headerEditionBtn"
          />
        )}
        <button
          className="menu"
          aria-label="Navigation"
          aria-expanded={menu}
          onClick={() => open(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
