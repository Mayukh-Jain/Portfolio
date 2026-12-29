import gsap from "gsap";

// Timeline units are viewport heights. At 1 the board is centered.
// One playhead owns both directions, including jumps directly to #experience.
export function animateKnot(section, portrait) {
  const knot = section.querySelector(".knot");
  const select = gsap.utils.selector(knot);
  const tl = gsap.timeline({
    defaults: { ease: "sine.inOut" },
    scrollTrigger: {
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.12,
    },
  });
  tl.to({}, { duration: 2 }, 0);

  // On phones the diagram sits above the copy and leaves the screen earlier.
  const enter = portrait ? 0.22 : 0.36;
  const exit = portrait ? 1.02 : 1.07;
  const speed = portrait ? 0.68 : 1;
  const guides = select(".guideLayer");
  const rings = select("svg > circle");
  const paths = select(".strand");
  const nodes = select(".timepoint");
  const captions = select(".year, small");

  tl.fromTo(
    guides,
    { opacity: 0, rotation: -24, scale: 0.72, force3D: true },
    { opacity: 1, rotation: 0, scale: 1, duration: 0.33 },
    enter,
  ).fromTo(
    rings,
    { scale: 1.45, svgOrigin: "250 263", opacity: 0 },
    {
      scale: 1,
      opacity: (_, el) => Number(el.getAttribute("opacity")),
      duration: 0.28,
      stagger: 0.055,
    },
    enter + 0.04,
  );

  // Each pair of ink strokes belongs to one of the three rotated arcs.
  paths.forEach((stroke, i) => {
    const delay = Math.floor(i / 2) * 0.053;
    tl.fromTo(
      stroke,
      { attr: { "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, y: -40 },
      { attr: { "stroke-dashoffset": 0 }, y: 0, duration: 0.32 },
      enter + 0.09 + delay,
    ).to(
      stroke,
      { attr: { "stroke-dashoffset": -1 }, y: -48, duration: 0.31 * speed },
      exit + delay * speed,
    );
  });

  nodes.forEach((node, i) => {
    const spread = {
      x: [0, 38, -38][i],
      y: [-42, 23, 23][i],
      scale: 0.45,
      autoAlpha: 0,
    };
    tl.fromTo(
      node,
      spread,
      { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.16 },
      enter + 0.31 + i * 0.05,
    ).to(
      node,
      { ...spread, duration: 0.18 * speed },
      exit + (2 - i) * 0.04 * speed,
    );
  });
  tl.fromTo(
    captions,
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.16 },
    enter + 0.4,
  )
    .to(captions, { opacity: 0, y: -12, duration: 0.17 * speed }, exit)
    .to(
      rings,
      {
        scale: 0.55,
        opacity: 0,
        duration: 0.28 * speed,
        stagger: 0.04 * speed,
      },
      exit + 0.1 * speed,
    )
    .to(
      guides,
      { scale: 1.25, rotation: 27, opacity: 0, duration: 0.38 * speed },
      exit + 0.08 * speed,
    );
}
