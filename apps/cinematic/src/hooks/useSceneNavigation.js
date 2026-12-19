import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useSceneNavigation() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    // Fetch the next scene only when it approaches the viewport.
    // The desk must be ready immediately for the Home ink dissolve.
    const scenes = document.querySelectorAll(
      "#projects, #experience, #contact",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.dataset.near = "";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "600px 0px" },
    );
    scenes.forEach((scene) => observer.observe(scene));
    const context = gsap.context(() => {
      document.querySelectorAll("section, #credits").forEach((section, i) => {
        ScrollTrigger.create({
          trigger: section,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });
    });
    return () => {
      observer.disconnect();
      context.revert();
    };
  }, []);
  return [active, setActive];
}
