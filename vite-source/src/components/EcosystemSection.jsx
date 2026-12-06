import { useEffect, useId, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Award,
  CalendarDays,
  Code2,
  Compass,
  LayoutDashboard,
  Sparkles,
  UsersRound,
} from "lucide-react";
import logo from "../assets/campuscode-logo-mark.png";
import "../styles/student-ecosystem.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WORKSPACE_ENTRY = "/login";
const FEATURES = [
  { title: "Discover", detail: "Find your next challenge.", icon: Compass, x: -57, y: -62, rotation: -4 },
  { title: "Team up", detail: "Build together.", icon: UsersRound, x: 57, y: -62, rotation: 4 },
  { title: "Build", detail: "Ideas into products.", icon: Code2, x: -57, y: 62, rotation: 3 },
  { title: "Achieve", detail: "Showcase your skills.", icon: Award, x: 57, y: 62, rotation: -3 },
];
const PREVIEW_METRICS = [
  { label: "Events joined", value: "03" },
  { label: "Active events", value: "01" },
  { label: "Completed", value: "02" },
];
const PREVIEW_DOCK = [LayoutDashboard, Compass, CalendarDays, Award, Sparkles];

const ORBITS = [
  { tilt: 0, speed: 0.55, phase: 0, color: "#7665ff" },
  { tilt: 60, speed: 0.55, phase: (Math.PI * 2) / 3, color: "#a8e62e" },
  { tilt: -60, speed: 0.55, phase: (Math.PI * 4) / 3, color: "#7665ff" },
];

const RX = 210;
const RY = 72;

function orbitPoint(tiltDeg, angle) {
  const rad = (tiltDeg * Math.PI) / 180;
  const x0 = Math.cos(angle) * RX;
  const y0 = Math.sin(angle) * RY;
  const x = 320 + x0 * Math.cos(rad) - y0 * Math.sin(rad);
  const y = 320 + x0 * Math.sin(rad) + y0 * Math.cos(rad);
  const depth = Math.sin(angle);
  const scale = 0.78 + (depth + 1) * 0.16;
  const opacity = 0.45 + (depth + 1) * 0.275;
  return { x, y, depth, scale, opacity };
}

function orbitPath(tiltDeg, front) {
  const rad = (tiltDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const startAngle = front ? 0 : Math.PI;
  const endAngle = front ? Math.PI : Math.PI * 2;
  const steps = 36;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / steps;
    const x0 = Math.cos(a) * RX;
    const y0 = Math.sin(a) * RY;
    const x = 320 + x0 * cosT - y0 * sinT;
    const y = 320 + x0 * sinT + y0 * cosT;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

const orbitPaths = ORBITS.map(({ tilt }) => ({
  front: orbitPath(tilt, true),
  back: orbitPath(tilt, false),
}));
const initialOrbitPoints = ORBITS.map(({ tilt, phase }) => orbitPoint(tilt, phase));

function avatarTransform({ x, y, scale }) {
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(2)})`;
}

function AtomScene({ active, energized }) {
  const id = useId().replaceAll(":", "");
  const elapsed = useRef(0);
  const svgRef = useRef(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || !active) return;

    const backAvatars = el.querySelectorAll('[data-orbit-avatar="back"]');
    const frontAvatars = el.querySelectorAll('[data-orbit-avatar="front"]');
    const spokes = el.querySelectorAll("[data-orbit-spoke]");
    const network = el.querySelector("[data-orbit-network]");
    const speedMultiplier = energized ? 2.6 : 1;
    let rafId = null;
    let visible = false;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed.current += dt * speedMultiplier;
      const vertices = ORBITS.map(({ tilt, phase, speed }, index) => {
        const point = orbitPoint(tilt, phase + elapsed.current * speed);
        const front = point.depth >= 0;
        const transform = avatarTransform(point);
        for (const avatar of [backAvatars[index], frontAvatars[index]]) {
          avatar.setAttribute("transform", transform);
          avatar.setAttribute("opacity", point.opacity);
        }
        backAvatars[index].setAttribute("visibility", front ? "hidden" : "visible");
        frontAvatars[index].setAttribute("visibility", front ? "visible" : "hidden");
        spokes[index].setAttribute("x2", point.x);
        spokes[index].setAttribute("y2", point.y);
        return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
      });
      network.setAttribute("points", vertices.join(" "));
      if (visible) rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (!visible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, energized]);

  function renderAvatars(front) {
    return initialOrbitPoints.map((point, index) => (
      <g
        key={index}
        data-orbit-avatar={front ? "front" : "back"}
        transform={avatarTransform(point)}
        opacity={point.opacity}
        visibility={(point.depth >= 0) === front ? "visible" : "hidden"}
      >
        <circle
          r="24"
          fill="var(--white, #ffffff)"
          stroke="var(--purple, #7665ff)"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
        <circle
          cy="-6"
          r="6"
          fill="none"
          stroke="var(--purple, #7665ff)"
          strokeWidth="1.8"
        />
        <path
          d="M-11 13 C-11 1 11 1 11 13"
          fill="none"
          stroke="var(--purple, #7665ff)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    ));
  }

  return (
    <svg
      ref={svgRef}
      className="h-auto w-full max-w-[460px] select-none"
      viewBox="0 0 640 640"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-sphere`} cx="32%" cy="25%" r="80%">
          <stop stopColor="#ffffff" />
          <stop offset="0.63" stopColor="#f0eeff" />
          <stop offset="1" stopColor="#7665ff" stopOpacity="0.24" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#7665ff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#7665ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-rim`}>
          <stop offset="0.7" stopColor="#7665ff" stopOpacity="0" />
          <stop offset="0.85" stopColor="#7665ff" stopOpacity="0.09" />
          <stop offset="1" stopColor="#7665ff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="320" cy="320" r="91" />
        </clipPath>
      </defs>

      <ellipse cx="320" cy="486" rx="128" ry="29" fill={`url(#${id}-shadow)`} />

      {ORBITS.map((orbit, index) => (
        <path
          key={`back-${index}`}
          d={orbitPaths[index].back}
          stroke={orbit.color}
          strokeOpacity={orbit.color === "#a8e62e" ? "0.45" : "0.24"}
          strokeWidth="1.25"
        />
      ))}

      <g
        stroke="var(--lime, #a8e62e)"
        strokeWidth={energized ? "1.8" : "1.1"}
        opacity={energized ? "0.75" : "0.45"}
      >
        <polygon
          data-orbit-network=""
          points={initialOrbitPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
        />
        {initialOrbitPoints.map((p, index) => (
          <line key={index} data-orbit-spoke="" x1="320" y1="320" x2={p.x} y2={p.y} />
        ))}
      </g>

      {renderAvatars(false)}

      <g>
        <circle cx="320" cy="320" r="115" fill={`url(#${id}-rim)`} />
        <circle cx="320" cy="320" r="91" fill="#ffffff" />
        <circle
          cx="320"
          cy="320"
          r="91"
          fill={`url(#${id}-sphere)`}
          stroke="#7665ff"
          strokeOpacity="0.14"
        />
        <g clipPath={`url(#${id}-clip)`}>
          <text
            x="320"
            y="337"
            textAnchor="middle"
            fill="#7665ff"
            fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
            fontSize="49"
            fontWeight="900"
            letterSpacing="-3"
          >
            CC
          </text>
        </g>
      </g>

      {ORBITS.map((orbit, index) => (
        <path
          key={`front-${index}`}
          d={orbitPaths[index].front}
          stroke={orbit.color}
          strokeOpacity={orbit.color === "#a8e62e" ? "0.6" : "0.34"}
          strokeWidth="1.25"
        />
      ))}

      <circle
        cx="320"
        cy="320"
        r={energized ? "5" : "3.5"}
        fill="var(--lime, #a8e62e)"
      />

      {renderAvatars(true)}
    </svg>
  );
}

function tiltPreview(event) {
  if (event.pointerType !== "mouse") return;
  const preview = event.currentTarget;
  const bounds = preview.parentElement.getBoundingClientRect();
  const normalize = (position, origin, size) =>
    Math.max(-1, Math.min(1, ((position - origin) / size - 0.5) * 2));
  const x = normalize(event.clientX, bounds.left, bounds.width);
  const y = normalize(event.clientY, bounds.top, bounds.height);
  preview.style.setProperty("--preview-rotate-x", `${-y * 5}deg`);
  preview.style.setProperty("--preview-rotate-y", `${x * 6}deg`);
}

function resetPreviewTilt(event) {
  event.currentTarget.style.removeProperty("--preview-rotate-x");
  event.currentTarget.style.removeProperty("--preview-rotate-y");
}

function BuilderPreview() {
  return (
    <a
      className="student-preview-card"
      href={WORKSPACE_ENTRY}
      aria-label="Sign in to enter the CampusCode workspace"
      onPointerMove={tiltPreview}
      onPointerLeave={resetPreviewTilt}
    >
      <div className="student-preview-header">
        <span><img src={logo} alt="" /> CampusCode</span>
        <span>Builder OS</span>
      </div>
      <p className="student-preview-label">Workspace preview · Demo data</p>
      <p className="student-preview-heading">Welcome, Builder.</p>
      <dl className="student-preview-metrics">
        {PREVIEW_METRICS.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="student-preview-event">
        <span className="student-preview-event-status">Active hackathon</span>
        <strong>ReBuild ’26</strong>
        <span className="student-preview-event-action">Open workspace <ArrowUpRight size={13} /></span>
        <span className="student-preview-orb" aria-hidden="true">CC</span>
      </div>
      <div className="student-preview-dock" aria-hidden="true">
        {PREVIEW_DOCK.map((Icon, index) => (
          <span key={index}><Icon size={16} strokeWidth={1.8} /></span>
        ))}
      </div>
    </a>
  );
}

export default function EcosystemSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const boostTimer = useRef(null);
  const [orbitActive, setOrbitActive] = useState(false);
  const [energized, setEnergized] = useState(false);

  useEffect(() => () => window.clearTimeout(boostTimer.current), []);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 520px)", () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      const orbit = stage.querySelector(".student-journey-orbit");
      const cards = stage.querySelectorAll(".student-journey-feature");
      const preview = stage.querySelector(".student-preview-layer");
      let orbitVisible = true;
      setOrbitActive(true);

      gsap.set(cards, { autoAlpha: 0, scale: 0.36 });
      gsap.set(preview, { autoAlpha: 0, scale: 0.8, y: 30 });

      const sequence = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: {
          trigger: track,
          start: () => `top top+=${parseFloat(getComputedStyle(stage).top)}`,
          end: () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          const visible = this.progress() < 0.62;
          if (orbitVisible !== visible) {
            orbitVisible = visible;
            setOrbitActive(visible);
          }
        },
      });

      sequence
        .to(orbit, { scale: 0.55, duration: 0.25 }, 0.2)
        .to(orbit, { autoAlpha: 0, duration: 0.27 }, 0.35)
        .to(cards, {
          autoAlpha: 1,
          scale: 1,
          xPercent: (index) => FEATURES[index].x,
          yPercent: (index) => FEATURES[index].y,
          rotation: (index) => FEATURES[index].rotation,
          duration: 0.25,
        }, 0.2)
        .to(cards, {
          xPercent: 0,
          yPercent: (index) => (index < 2 ? -10 : 10),
          rotation: 0,
          scale: 0.85,
          duration: 0.35,
        }, 0.45)
        .to(cards, { autoAlpha: 0, duration: 0.18 }, 0.64)
        .to(preview, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35 }, 0.6)
        .to({}, { duration: 0.05 });

      // The homepage header leaves document flow when it becomes the floating nav.
      let refreshFrame;
      const layoutObserver = new ResizeObserver(() => {
        if (refreshFrame !== undefined) return;
        refreshFrame = window.requestAnimationFrame(() => {
          refreshFrame = undefined;
          sequence.scrollTrigger.refresh();
        });
      });
      layoutObserver.observe(document.body);
      layoutObserver.observe(track);

      return () => {
        layoutObserver.disconnect();
        window.cancelAnimationFrame(refreshFrame);
        setOrbitActive(false);
      };
    }, stageRef.current);

    return () => media.revert();
  }, { scope: sectionRef });

  function handleBoost() {
    window.clearTimeout(boostTimer.current);
    setEnergized(true);
    boostTimer.current = window.setTimeout(() => setEnergized(false), 1800);
  }

  return (
    <section
      id="about"
      ref={sectionRef}
      className="student-ecosystem"
      data-energized={energized}
      aria-labelledby="student-ecosystem-title"
    >
      <div className="student-ecosystem-layout">
        <div className="student-ecosystem-copy">
          <p className="student-ecosystem-index">01 / The ecosystem</p>
          <h2 id="student-ecosystem-title">
            <span>Where</span>{" "}
            <span>Students</span>{" "}
            <span className="student-ecosystem-emphasis">
              <button type="button" onClick={handleBoost} aria-description="Energize the student network">
                Build.
              </button>
            </span>
          </h2>
          <p className="student-ecosystem-lead">Big ideas. Connected people.</p>
          <p className="student-ecosystem-description">
            Discover hackathons, find your team and turn ideas into real projects.
            Your entire builder journey, in one connected workspace.
          </p>
          <a className="student-ecosystem-cta" href={WORKSPACE_ENTRY}>
            Enter workspace <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>

        <div className="student-journey-track" ref={trackRef}>
          <div className="student-journey-stage" ref={stageRef}>
            <div className="student-journey-orbit" aria-hidden="true">
              <AtomScene active={orbitActive} energized={energized} />
            </div>
            {FEATURES.map(({ title, detail, icon: Icon }) => (
              <div className="student-journey-feature" key={title} aria-hidden="true">
                <div className="student-journey-feature-card">
                  <span><Icon size={19} strokeWidth={1.8} /></span>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </div>
              </div>
            ))}
            <div className="student-preview-layer">
              <BuilderPreview />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
