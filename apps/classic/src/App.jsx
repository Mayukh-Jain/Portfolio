import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import {
  FilmBurn,
  hasIncomingTransition,
  isPreviewMode,
  useEditionSwitch,
} from "@portfolio/edition-switcher";
import "@portfolio/edition-switcher/styles.css";
import CustomCursor from "./components/CustomCursor";

// UI Components
import NeuralMatrixBackground from "./components/ui/NeuralMatrixBackground";
import Preloader from "./components/ui/Preloader";

// Page Sections
import Navbar from "./components/Navbar";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Featured from "./components/Featured";
import LeetCode from "./components/sections/LeetCode";
import Skills from "./components/sections/Skills";
import Projects from "./components/sections/Projects";
import Experience from "./components/sections/Experience";
import CertificatesGallery from "./components/CertificatesGallery";
import Contact from "./components/sections/Contact";
import Footer from "./components/Footer";

const EditionSelector = lazy(() =>
  import("@portfolio/edition-switcher").then((mod) => ({
    default: mod.EditionSelector,
  })),
);

const previewMode = isPreviewMode();

export default function App() {
  const {
    selectorOpen,
    emphasizedEdition,
    transitionPhase,
    openSelector,
    closeSelector,
    switchEdition,
  } = useEditionSwitch("classic");

  const [selectorMounted, setSelectorMounted] = useState(false);
  // Skip preloader when arriving from Cinematic Edition or in preview mode.
  const [loading, setLoading] = useState(
    () => !previewMode && !hasIncomingTransition("classic"),
  );

  useEffect(() => {
    if (selectorOpen) setSelectorMounted(true);
  }, [selectorOpen]);

  // Honor deep-link hashes once preloader completes.
  useEffect(() => {
    if (loading) return;
    const hash = window.location.hash.slice(1);
    if (hash) {
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
      });
    }
  }, [loading]);

  const handleOpenEditions = useCallback(
    (e) => {
      openSelector({ trigger: e?.currentTarget });
    },
    [openSelector],
  );

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="bg-black min-h-screen text-white selection:bg-blue-500/30 selection:text-blue-200 overflow-hidden font-sans">
      <FilmBurn phase={transitionPhase} />

      {!previewMode && selectorMounted && (
        <Suspense fallback={null}>
          <EditionSelector
            isOpen={selectorOpen}
            currentEdition="classic"
            emphasizedEdition={emphasizedEdition}
            onClose={closeSelector}
            onSelect={switchEdition}
          />
        </Suspense>
      )}

      {!selectorOpen && <CustomCursor />}

      {/* 1. Preloader */}
      <AnimatePresence>
        {loading && <Preloader onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {/* 2. Main App Content */}
      <div
        inert={selectorOpen}
        className={
          loading
            ? "opacity-0 h-screen overflow-hidden"
            : "opacity-100 transition-opacity duration-1000"
        }
      >
        <NeuralMatrixBackground />

        {/* Scroll Progress Bar */}
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-blue-500 origin-left z-60"
          style={{ scaleX }}
        />

        <Navbar
          onOpenEditions={handleOpenEditions}
          hideEditions={previewMode}
        />

        <main>
          <Hero />
          <About />
          <Featured />
          <LeetCode />
          <Skills />
          <Projects />
          <Experience />
          <CertificatesGallery />
          <Contact />
          <Footer />
        </main>
      </div>
    </div>
  );
}
