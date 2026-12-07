import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { entranceMotion } from "./lib/motion.js";
import BackgroundCubesGridDemo from "./components/background-cubes-grid-demo.tsx";
import { MagneticButton } from "./components/ui/magnetic-button.tsx";
import {
  BuildersSection,
  VideoSection,
} from "./components/NewLandingSections.jsx";
import WindingPathSection from "./components/R2WindingPath.jsx";
import { MarqueeSection, TracksSection } from "./components/R3Sections.jsx";
import EcosystemSection from "./components/EcosystemSection.jsx";
import HackathonsSection from "./components/r5/HackathonsSection.jsx";
import MissionSection from "./components/r5/MissionSection.jsx";
import AboutSection from "./components/AboutSection.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import R4Footer from "./components/R4Footer.jsx";
import SiteModals from "./components/SiteModals.jsx";
import AuthPage from "./components/AuthPage.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import campuscodeLogoMark from "./assets/campuscode-logo-mark.png";

function SiteHeader({ menuOpen, setMenuOpen, homePrefix = "" }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}`}
      id={"top"}
    >
      {" "}
      <a
        className={"brand"}
        href={homePrefix ? homePrefix : "#top"}
        aria-label={"CAMPUSCODE home"}
      >
        {" "}
        <img
          className={"brand-mark"}
          src={campuscodeLogoMark}
          alt=""
          aria-hidden="true"
        />{" "}
        <span className={"brand-wordmark"}>CAMPUSCODE</span>
      </a>{" "}
      <button
        type={"button"}
        className={`menu-toggle${menuOpen ? " is-open" : ""}`}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls={"primary-nav"}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span></span>
        <span></span>
      </button>{" "}
      <nav
        className={`nav-links${menuOpen ? " nav-open" : ""}`}
        id={"primary-nav"}
        aria-label={"Primary navigation"}
      >
        {" "}
        <a href={`${homePrefix}#about`}>Ecosystem</a>{" "}
        <a href={`${homePrefix}#watch`}>Watch</a>{" "}
        <a href={`${homePrefix}#how-it-works`}>How it works</a>{" "}
        <a href={`${homePrefix}#tracks`}>Tickets</a>{" "}
        <a href={`${homePrefix}#mission`}>Mission</a>{" "}
      </nav>{" "}
      <div className={"nav-actions"}>
        {" "}
        <a className={"nav-login"} href={"/login"}>
          Login
        </a>{" "}
        <MagneticButton>
          <a className={"button button-dark button-small"} href={"/signup"}>
            Sign up <span aria-hidden={"true"}>↗</span>
          </a>
        </MagneticButton>{" "}
      </div>{" "}
    </header>
  );
}

function Hero() {
  return <BackgroundCubesGridDemo />;
}

function FinalCtaSection() {
  return (
    <section className={"final-cta reveal"} id={"final-cta"}>
      <h2>
        Your next project
        <br />
        starts here.
      </h2>
      <a className={"button button-dark final-cta-button"} href={"#tracks"}>
        Join CampusCode{" "}
        <span className={"cta-arrow"} aria-hidden={"true"}>
          →
        </span>
      </a>
    </section>
  );
}

// The landing page — no longer the root. Reachable at /landing.
function LandingPage({ menuOpen, setMenuOpen, closeMenu, reduceMotion }) {
  return (
    <div
      className="app-shell"
      onClick={(event) => {
        if (event.target.closest("a")) closeMenu();
      }}
    >
      <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <motion.main>
        <motion.div {...entranceMotion(reduceMotion, 0)}>
          <Hero />
        </motion.div>
        <motion.div {...entranceMotion(reduceMotion, 4)}>
          <MarqueeSection />
        </motion.div>
        <motion.div {...entranceMotion(reduceMotion, 4)}>
          <EcosystemSection />
        </motion.div>
        <div className="video-section-bg">
          <motion.div  {...entranceMotion(reduceMotion, 1)}>
            <VideoSection />
          </motion.div>
        </div>
        <motion.div {...entranceMotion(reduceMotion, 2)}>
          {/* <WindingPathSection /> */}
        </motion.div>
          <motion.div {...entranceMotion(reduceMotion, 9)}>
            <HowItWorks />
          </motion.div>
        {/* <motion.div {...entranceMotion(reduceMotion, 3)}>
          <BuildersSection />
        </motion.div> */}
        <motion.div {...entranceMotion(reduceMotion, 5)}>
          <TracksSection />
        </motion.div>
        {/* <motion.div {...entranceMotion(reduceMotion, 6)}>
          <HackathonsSection />
        </motion.div> */}
        <motion.div {...entranceMotion(reduceMotion, 7)}>
          <MissionSection /> 
        </motion.div>
        <motion.div {...entranceMotion(reduceMotion, 10)}>
          <FinalCtaSection />
        </motion.div>
      </motion.main>
      <R4Footer />
      <SiteModals />
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const authMatch = window.location.pathname.match(/^\/(login|signup)\/?$/);
  const isRoot = window.location.pathname === "/";
  const isLanding = /^\/landing\/?$/.test(window.location.pathname);
  const isDashboard = /^\/dashboard\/?$/.test(window.location.pathname);
  const isExplore = /^\/explore\/?$/.test(window.location.pathname);
  const isEventWorkspace = /^\/events\/rebuild-26\/?$/.test(
    window.location.pathname,
  );
  const isMyEvents = /^\/my-events\/?$/.test(window.location.pathname);
  const isHackMate = /^\/hackmate\/?$/.test(window.location.pathname);
  const isIdeaCheck = /^\/ideacheck\/?$/.test(window.location.pathname);
  const isDigitalId = /^\/digital-id\/?$/.test(window.location.pathname);
  const closeMenu = () => setMenuOpen(false);
  // Cross-page anchor links (e.g. footer About on /login -> /landing#about)
  // are full page loads: the browser tries to jump to the fragment before
  // React has rendered the section, so it stays at the top. Once the
  // page is mounted, scroll to the hash target if there is one.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return undefined;
    const el = document.querySelector(hash);
    if (!el) return undefined;
    const t = setTimeout(() => el.scrollIntoView({ behavior: "instant" }), 60);
    return () => clearTimeout(t);
  }, []);
  if (authMatch)
    return (
      <div
        className="app-shell"
        onClick={(event) => {
          if (event.target.closest("a")) closeMenu();
        }}
      >
        <SiteHeader
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          homePrefix="/landing"
        />
        <AuthPage initialMode={authMatch[1]} />
        <R4Footer homePrefix="/landing" />
        <SiteModals />
      </div>
    );
  // The student dashboard is the root page now.
  if (isRoot) return <DashboardPage />;
  if (isDashboard) return <DashboardPage />;
  if (isExplore) return <DashboardPage initialView="explore" />;
  if (isEventWorkspace) return <DashboardPage initialView="event" />;
  if (isMyEvents) return <DashboardPage initialView="my-events" />;
  if (isHackMate) return <DashboardPage initialView="hackmate" />;
  if (isIdeaCheck) return <DashboardPage initialView="ideacheck" />;
  if (isDigitalId) return <DashboardPage initialView="digital-id" />;
  if (isLanding)
    return (
      <LandingPage
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        closeMenu={closeMenu}
        reduceMotion={reduceMotion}
      />
    );
  return (
    <LandingPage
      menuOpen={menuOpen}
      setMenuOpen={setMenuOpen}
      closeMenu={closeMenu}
      reduceMotion={reduceMotion}
    />
  );
}
