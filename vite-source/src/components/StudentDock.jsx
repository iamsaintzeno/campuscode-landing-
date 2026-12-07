import { useRef } from "react";
import {
  CalendarCheck2,
  Compass,
  IdCard,
  LayoutGrid,
  Lightbulb,
  Sparkles,
  Trophy,
} from "lucide-react";

// macOS Dock — the ONLY navigation for the student dashboard.
// Copied from the old student dashboard theme (studentoverview.html):
// floating glass bar, bottom-centre, icon + label + dot, lime active
// highlight, fisheye magnification (RANGE 110, MAX_BOOST 0.65).
const DOCK_ITEMS = [
  { key: "overview", label: "Dashboard", href: "/", icon: LayoutGrid },
  { key: "explore", label: "Explore", href: "/explore", icon: Compass },
  { key: "event", label: "Event", href: "/events/rebuild-26", icon: Trophy },
  { key: "my-events", label: "My Events", href: "/my-events", icon: CalendarCheck2 },
  { key: "hackmate", label: "HackMate", href: "/hackmate", icon: Sparkles },
  { key: "ideacheck", label: "IdeaCheck", href: "/ideacheck", icon: Lightbulb },
  { key: "digital-id", label: "Digital ID", href: "/digital-id", icon: IdCard },
];

const RANGE = 110;
const MAX_BOOST = 0.65;

export default function StudentDock({ active }) {
  const dockRef = useRef(null);

  const magnify = (event) => {
    const dock = dockRef.current;
    if (!dock) return;
    dock.querySelectorAll(".dock-cell").forEach((cell) => {
      const rect = cell.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const dist = Math.abs(event.clientX - centerX);
      const scale = 1 + MAX_BOOST * Math.max(0, 1 - dist / RANGE);
      const btn = cell.querySelector(".dock-item");
      if (btn) btn.style.transform = `scale(${scale.toFixed(3)})`;
    });
  };

  const resetDock = () => {
    const dock = dockRef.current;
    if (!dock) return;
    dock.querySelectorAll(".dock-item").forEach((btn) => {
      btn.style.transform = "scale(1)";
    });
  };

  return (
    <nav
      id="macDock"
      className="student-dock"
      aria-label="Student navigation"
    >
      <div
        id="macDockScroll"
        ref={dockRef}
        className="dock-scroll student-dock-bar"
        onMouseMove={magnify}
        onMouseLeave={resetDock}
      >
        {DOCK_ITEMS.map(({ key, label, href, icon: Icon }) => {
          const isActive = active === key;
          return (
            <div className="dock-cell" key={key}>
              <span className="dock-tooltip">{label}</span>
              <a
                href={href}
                data-section={key}
                className={`dock-item${isActive ? " is-active" : ""}`}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={26} strokeWidth={1.9} />
              </a>
              <span className="dock-label">{label}</span>
              <span
                className={`dock-dot${isActive ? " is-active" : ""}`}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>
    </nav>
  );
}
