import { animateKnot } from "../sections/Experience/animateKnot";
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
    const media = gsap.matchMedia();
    media.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        portrait: "(max-aspect-ratio: 1/1)",
      },
      ({ conditions }) => {
        if (!conditions.motion) return;
        animateKnot(document.getElementById("experience"), conditions.portrait);
        scenes.forEach((incoming) => {
          if (incoming.id === "projects") {
            // Keep the section anchor still while the print overlaps the lab.
            const lab = incoming.previousElementSibling;
            gsap
              .timeline({
                defaults: { ease: "sine.inOut" },
                scrollTrigger: {
                  trigger: incoming,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.12,
                  toggleClass: { targets: incoming, className: "printing" },
                },
              })
              .to(
                lab.querySelector(".lab"),
                { yPercent: -6, opacity: 0.38, duration: 0.57 },
                0.06,
              )
              .fromTo(
                incoming.querySelector(".posterSheet"),
                { scale: 1, rotation: 0 },
                { scale: 1.32, rotation: -3, duration: 0.44 },
                0,
              )
              .to(
                incoming.querySelector(".posterSheet"),
                { scale: 1, rotation: 0, duration: 0.56 },
                0.44,
              )
              .from(
                incoming.querySelector(".spread"),
                { yPercent: 9, opacity: 0, duration: 0.43 },
                0.35,
              )
              .from(
                incoming.querySelector(".negatives"),
                { y: 22, opacity: 0, duration: 0.32 },
                0.64,
              );
            return;
          }
          const bridge = incoming.previousElementSibling;
          const outgoing = bridge.previousElementSibling;
          const find = (selector) => bridge.querySelector(selector);
          const tl = gsap.timeline({
            defaults: { ease: "sine.inOut" },
            scrollTrigger: {
              trigger: incoming,
              start: "top bottom",
              end: "top top",
              scrub: 0.12,
              toggleClass: { targets: bridge, className: "crossing" },
            },
          });
          // The artwork straddles the boundary without changing anchor positions.
          tl.fromTo(
            find(".passage"),
            { opacity: 0 },
            { opacity: 1, duration: 0.32 },
            0,
          ).to(find(".passage"), { opacity: 0, duration: 0.32 }, 0.68);
          if (incoming.id === "experience") {
            tl.to(
              outgoing.querySelector(".gallery"),
              { scale: 0.94, opacity: 0.18, duration: 0.54 },
              0.06,
            )
              .fromTo(
                find(".archiveTrail"),
                { xPercent: 12 },
                { xPercent: -12, ease: "none", duration: 1 },
                0,
              )
              .to(find(".filmTail"), { opacity: 0, duration: 0.42 }, 0.4)
              .fromTo(
                find(".chalkTrace"),
                { attr: { "stroke-dasharray": 1, "stroke-dashoffset": 1 } },
                { attr: { "stroke-dashoffset": 0 }, duration: 0.47 },
                0.17,
              )
              .from(
                bridge.querySelectorAll(".yearTick"),
                { opacity: 0, duration: 0.16, stagger: 0.06 },
                0.29,
              )
              .from(
                incoming.querySelector(".forest-copy"),
                { opacity: 0, y: 24, duration: 0.44 },
                0.49,
              );
          } else {
            tl.to(
              outgoing.querySelector(".knot"),
              { color: "#ef412c", duration: 0.4 },
              0,
            )
              .fromTo(
                find(".conductor"),
                {
                  attr: { "stroke-dasharray": 1, "stroke-dashoffset": 1 },
                  color: "#efcf8d",
                },
                {
                  attr: { "stroke-dashoffset": 0 },
                  color: "#f23b26",
                  duration: 0.53,
                },
                0.03,
              )
              .from(
                bridge.querySelectorAll(".pilotLight"),
                { opacity: 0, stagger: 0.07, duration: 0.13 },
                0.27,
              )
              .from(
                incoming.querySelector(".roomSet"),
                { opacity: 0, duration: 0.6 },
                0.25,
              )
              .from(
                incoming.querySelectorAll(".wireRow"),
                { opacity: 0, duration: 0.18, stagger: 0.075 },
                0.44,
              )
              .from(
                incoming.querySelector(".signalForm"),
                { opacity: 0, y: 18, duration: 0.34 },
                0.61,
              );
          }
        });
      },
    );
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
      media.revert();
      context.revert();
    };
  }, []);
  return [active, setActive];
}
