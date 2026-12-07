import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { entranceMotion, pageEntrance } from "../lib/motion.js";
import {
  Activity,
  ArrowUpRight,
  Award,
  Bell,
  CalendarDays,
  Check,
  CircleHelp,
  MessageSquareText,
  Search,
  Sparkles,
  UsersRound,
} from "lucide-react";
import campuscodeLogoMark from "../assets/campuscode-logo-mark.png";
import { featuredEvents } from "../data/featuredEvents.js";
import { myEvents } from "../data/myEvents.js";
import ExplorePage from "./ExplorePage.jsx";
import EventWorkspacePage from "./EventWorkspacePage.jsx";
import MyEventsPage from "./MyEventsPage.jsx";
import HackMatePage from "./HackMatePage.jsx";
import IdeaCheckPage from "./IdeaCheckPage.jsx";
import DigitalIdPage from "./DigitalIdPage.jsx";
import StudentNavigation, { useStudentNavigation } from "./StudentNavigation.jsx";

const workspaceStats = [
  {
    label: "My Events",
    state: "Ongoing",
    value: "02",
    note: "Events you're participating in",
    icon: Activity,
    tone: "purple",
    href: "#my-events",
  },
  {
    label: "Upcoming deadlines",
    state: "1 approaching",
    value: "03",
    note: "Registration and submissions",
    icon: CalendarDays,
    tone: "lime",
    href: "#deadlines",
  },
  {
    label: "Completed events",
    state: "Finished",
    value: "00",
    note: "Events completed",
    icon: Check,
    tone: "ink",
    href: "#my-events",
  },
  {
    label: "Certificates",
    state: "Earned",
    value: "00",
    note: "Certificates earned",
    icon: Award,
    tone: "purple",
    href: "/events/rebuild-26?tab=Certificates",
  },
];

const activityEvents = myEvents.map((event) => ({
  ...event,
  name: event.name,
  state: event.status,
  detail: event.progress,
  image: event.banner,
  joined: true,
}));

const upcomingDeadlines = [
  {
    date: "12 NOV",
    title: "VOYAGEHACK 4.0",
    detail: "Register by 12 Nov",
    href: featuredEvents.find((event) => event.title === "VOYAGEHACK 4.0")
      ?.href,
  },
  {
    date: "22 NOV",
    title: "Eurogrip TORQ Challenge 4.0",
    detail: "Through 22 Nov 2026",
    href: featuredEvents.find(
      (event) => event.title === "Eurogrip TORQ Challenge 4.0",
    )?.href,
  },
  {
    date: "06 DEC",
    title: "INNOVATE INDIA 2026",
    detail: "Through 6 Dec 2026",
    href: featuredEvents.find((event) => event.title === "INNOVATE INDIA 2026")
      ?.href,
  },
];

const communications = [
  {
    icon: Activity,
    tag: "SUBMISSION",
    title: "ReBuild ’26",
    detail: "Round 2 · Submission pending",
    href: "/events/rebuild-26?tab=Rounds",
  },
  {
    icon: CalendarDays,
    tag: "REGISTRATION",
    title: "VOYAGEHACK 4.0",
    detail: "Register by 12 Nov",
    href: featuredEvents.find((event) => event.title === "VOYAGEHACK 4.0")
      ?.href,
    external: true,
  },
  {
    icon: Bell,
    tag: "EVENT UPDATE",
    title: "Eurogrip TORQ Challenge 4.0",
    detail: "Through 22 Nov 2026",
    href: featuredEvents.find(
      (event) => event.title === "Eurogrip TORQ Challenge 4.0",
    )?.href,
    external: true,
  },
];

const VIEW_TITLES = {
  overview: "Overview",
  explore: "Explore Hackathons",
  event: "ReBuild ’26",
  "my-events": "My Events",
  hackmate: "HackMate",
  ideacheck: "IdeaCheck",
  "digital-id": "Digital ID",
};

export default function DashboardPage({ initialView = "overview" }) {
  const reduceMotion = useReducedMotion();
  const isExploreView = initialView === "explore";
  const isEventView = initialView === "event";
  const isMyEventsView = initialView === "my-events";
  const isHackMateView = initialView === "hackmate";
  const isIdeaCheckView = initialView === "ideacheck";
  const isDigitalIdView = initialView === "digital-id";
  const view = isExploreView
    ? "explore"
    : isEventView
      ? "event"
      : isMyEventsView
        ? "my-events"
        : isHackMateView
          ? "hackmate"
          : isIdeaCheckView
            ? "ideacheck"
            : isDigitalIdView
              ? "digital-id"
              : "overview";
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  // Rushi's original bottom menu bar — restored byte-identical from f4fce55.
  const navigation = useStudentNavigation(initialView);

  return (
    <div className={"dashboard-page"}>
      {/* Rushi's bottom floating menu bar — the ONLY navigation. */}
      <StudentNavigation navigation={navigation} onNavigate={() => {}} />
      <div className={"dashboard-main"}>
        {/* Top utility bar — old theme glass bar. Non-nav items only:
            brand, breadcrumb, search, Live Sync, notifications, user pill.
            The Dock below is the ONLY navigation. */}
        <header className={"dashboard-topbar"}>
          <div className={"dashboard-topbar-heading"}>
            <div className={"dashboard-topbar-brand"}>
              <span className={"dashboard-topbar-brand-mark"}>
                <img src={campuscodeLogoMark} alt="CampusCode" />
              </span>
              <span className={"dashboard-topbar-brand-copy"}>
                <strong>CAMPUSCODE</strong>
                <small>STUDENT OS</small>
              </span>
            </div>
            <span className={"dashboard-topbar-crumb"}>
              <span className={"dashboard-topbar-crumb-root"}>WORKSPACE</span>{" "}
              <i>/</i> <b>{VIEW_TITLES[view]}</b>
            </span>
          </div>
          <div className={"dashboard-top-actions"}>
            <label className={"dashboard-topbar-search"}>
              <Search size={14} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") window.location.assign("/explore");
                }}
                placeholder="Search events, skills, AI tools..."
                aria-label="Search events, skills or AI tools"
              />
              <kbd>⌘K</kbd>
            </label>
            <span className={"dashboard-live-pill"}>
              <i aria-hidden="true" />
              Live Sync
            </span>
            <div className={"dashboard-notification-wrap"}>
              <button
                className={`dashboard-icon-button${notificationsOpen ? " is-open" : ""}`}
                aria-label={"Notifications"}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Bell size={17} />
                <span
                  className={"dashboard-notification-dot"}
                  aria-hidden={"true"}
                />
              </button>
              {notificationsOpen && (
                <div className={"dashboard-notification-popover"}>
                  <strong>You’re all caught up</strong>
                  <p>New event updates will appear here.</p>
                  <button onClick={() => setNotificationsOpen(false)}>
                    Done
                  </button>
                </div>
              )}
            </div>
            <div className={"dashboard-topbar-user"}>
              <span className={"dashboard-avatar"}>P</span>
              <span className={"dashboard-topbar-user-name"}>Piyush</span>
            </div>
          </div>
        </header>

        <motion.div
          key={initialView}
          className={"dashboard-screen-transition"}
          {...pageEntrance(reduceMotion)}
        >
          {isExploreView ? (
            <div className={"dashboard-content dashboard-explore-content"}>
              <ExplorePage embedded />
            </div>
          ) : isEventView ? (
            <div className={"dashboard-content dashboard-event-content"}>
              <EventWorkspacePage />
            </div>
          ) : isMyEventsView ? (
            <div className={"dashboard-content dashboard-my-events-content"}>
              <MyEventsPage />
            </div>
          ) : isHackMateView ? (
            <div className={"dashboard-content dashboard-hackmate-content"}>
              <HackMatePage />
            </div>
          ) : isIdeaCheckView ? (
            <div className={"dashboard-content dashboard-ideacheck-content"}>
              <IdeaCheckPage />
            </div>
          ) : isDigitalIdView ? (
            <DigitalIdPage />
          ) : (
            <main className={"dashboard-content"} id={"overview"}>
              <section className={"dashboard-welcome"}>
                <p className={"dashboard-eyebrow"}>
                  <span></span> GOOD MORNING, PIYUSH
                </p>
                <div className={"dashboard-welcome-row"}>
                  <div>
                    <h1>Your workspace</h1>
                    <p>Your hackathons, progress and upcoming activities.</p>
                  </div>
                </div>
              </section>

              <section
                className={"dashboard-metrics dashboard-workspace-stats"}
                aria-label={"Workspace summary"}
              >
                {workspaceStats.map(
                  (
                    { label, state, value, note, icon: Icon, tone, href },
                    index,
                  ) => (
                    <motion.a
                      {...entranceMotion(reduceMotion, index)}
                      className={"dashboard-metric dashboard-summary-card"}
                      href={href}
                      key={label}
                    >
                      <div className={"dashboard-metric-top"}>
                        <span>{label}</span>
                        <span className={`dashboard-metric-icon tone-${tone}`}>
                          <Icon size={15} strokeWidth={1.7} />
                        </span>
                      </div>
                      <div className={"dashboard-summary-value-row"}>
                        <strong>{value}</strong>
                        <span className={"dashboard-summary-state"}>
                          {label === "My Events" && <i></i>}
                          {state}
                        </span>
                      </div>
                      <small>{note}</small>
                    </motion.a>
                  ),
                )}
              </section>

              <div className={"dashboard-columns dashboard-overview-grid"}>
                <section
                  className={"dashboard-panel dashboard-activity-panel"}
                  id={"my-events"}
                >
                  <div className={"dashboard-panel-heading"}>
                    <div>
                      <p className={"dashboard-eyebrow"}>YOUR WORKSPACE</p>
                      <h2>My Activity</h2>
                    </div>
                    <a href={"/my-events"}>
                      View all <ArrowUpRight size={14} />
                    </a>
                  </div>
                  <div
                    className={"dashboard-activity-list"}
                    tabIndex={0}
                    aria-label={
                      "Your registered event activity, scroll vertically"
                    }
                  >
                    {activityEvents.map((event, index) => (
                      <motion.article
                        {...entranceMotion(reduceMotion, index)}
                        className={"dashboard-activity-row"}
                        key={event.name}
                      >
                        <span
                          className={`dashboard-activity-logo${event.joined ? " is-brand" : " is-event"}`}
                        >
                          <img src={event.image} alt="" />
                        </span>
                        <div className={"dashboard-activity-copy"}>
                          <h3>{event.name}</h3>
                          <p>{event.detail}</p>
                        </div>
                        <span
                          className={`dashboard-activity-status${event.joined ? " is-ongoing" : ""}`}
                        >
                          <i></i>
                          {event.state}
                        </span>
                        <a
                          className={"dashboard-activity-open"}
                          aria-label={`Open ${event.name}`}
                          href={event.href}
                        >
                          <ArrowUpRight size={16} />
                        </a>
                      </motion.article>
                    ))}
                  </div>
                </section>

                <section
                  className={"dashboard-panel dashboard-deadlines"}
                  id={"deadlines"}
                >
                  <div className={"dashboard-panel-heading"}>
                    <div>
                      <p className={"dashboard-eyebrow"}>STAY ON TRACK</p>
                      <h2>Upcoming deadlines</h2>
                    </div>
                    <CalendarDays size={17} />
                  </div>
                  <div className={"dashboard-deadline-list"}>
                    {upcomingDeadlines.map((deadline, index) => (
                      <motion.a
                        {...entranceMotion(reduceMotion, index)}
                        className={"dashboard-deadline-row"}
                        href={deadline.href || "/explore"}
                        target={"_blank"}
                        rel={"noreferrer"}
                        key={deadline.title}
                      >
                        <time>{deadline.date}</time>
                        <div>
                          <strong>{deadline.title}</strong>
                          <p>{deadline.detail}</p>
                        </div>
                        <ArrowUpRight size={14} aria-hidden={"true"} />
                      </motion.a>
                    ))}
                  </div>
                </section>

                <section
                  className={"dashboard-panel dashboard-communications"}
                  id={"communications"}
                >
                  <div className={"dashboard-panel-heading"}>
                    <div>
                      <p className={"dashboard-eyebrow"}>UPDATES</p>
                      <h2>Communications</h2>
                    </div>
                    <MessageSquareText size={16} />
                  </div>
                  <p className={"dashboard-comms-copy"}>
                    Announcements and important event updates.
                  </p>
                  <div className={"dashboard-comms-list"}>
                    {communications.map(
                      (
                        { icon: Icon, tag, title, detail, href, external },
                        index,
                      ) => (
                        <motion.a
                          {...entranceMotion(reduceMotion, index)}
                          className={"dashboard-comms-row"}
                          href={href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noreferrer" : undefined}
                          key={title}
                        >
                          <span className={"dashboard-comms-icon"}>
                            <Icon size={14} />
                          </span>
                          <div>
                            <span>{tag}</span>
                            <strong>{title}</strong>
                            <p>{detail}</p>
                          </div>
                        </motion.a>
                      ),
                    )}
                  </div>
                </section>

                <section
                  className={"dashboard-tools"}
                  id={"ai-toolkit"}
                  aria-labelledby={"dashboard-tools-heading"}
                >
                  <div className={"dashboard-tools-heading"}>
                    <p className={"dashboard-eyebrow"}>YOUR TOOLS</p>
                    <h2 id={"dashboard-tools-heading"}>Quick access</h2>
                  </div>
                  <div className={"dashboard-quick-links"}>
                    <motion.a
                      {...entranceMotion(reduceMotion, 0)}
                      id={"hackmate"}
                      href={"/hackmate"}
                    >
                      <span className={"dashboard-quick-icon tone-lime"}>
                        <UsersRound size={17} />
                      </span>
                      <span>HackMate</span>
                      <ArrowUpRight size={14} />
                    </motion.a>
                    <motion.a
                      {...entranceMotion(reduceMotion, 1)}
                      id={"ideacheck"}
                      href={"/ideacheck"}
                    >
                      <span className={"dashboard-quick-icon tone-purple"}>
                        <Sparkles size={17} />
                      </span>
                      <span>IdeaCheck</span>
                      <ArrowUpRight size={14} />
                    </motion.a>
                    <motion.a
                      {...entranceMotion(reduceMotion, 2)}
                      id={"rulebot"}
                      href={"/dashboard#rulebot"}
                    >
                      <span className={"dashboard-quick-icon tone-ink"}>
                        <CircleHelp size={17} />
                      </span>
                      <span>RuleBot</span>
                      <ArrowUpRight size={14} />
                    </motion.a>
                  </div>
                </section>
              </div>

              <div
                className={"dashboard-section-divider"}
                aria-hidden={"true"}
              ></div>

              <section
                className={"dashboard-discover"}
                id={"discover-events"}
                aria-labelledby={"dashboard-discover-title"}
              >
                <div className={"dashboard-discover-heading"}>
                  <div>
                    <p className={"dashboard-eyebrow"}>
                      DISCOVER SOMETHING NEW
                    </p>
                    <h2 id={"dashboard-discover-title"}>
                      Personalised events for you
                    </h2>
                  </div>
                  <a href={"/explore"}>
                    View all <ArrowUpRight size={14} />
                  </a>
                </div>
                <div
                  className={"dashboard-featured-track"}
                  tabIndex={0}
                  aria-label={"Personalised hackathons, scroll horizontally"}
                >
                  {featuredEvents.map((event, index) => (
                    <motion.a
                      {...entranceMotion(reduceMotion, index)}
                      className={"dashboard-featured-card"}
                      href={event.href}
                      target={"_blank"}
                      rel={"noreferrer"}
                      key={event.title}
                      aria-label={`${event.title}, hosted by ${event.host}`}
                    >
                      <div className={"dashboard-featured-image"}>
                        <img
                          src={event.image}
                          alt={`${event.title} event artwork`}
                          loading={index < 2 ? "eager" : "lazy"}
                        />
                        <span>{event.type}</span>
                      </div>
                      <div className={"dashboard-featured-meta"}>
                        <span>{event.date}</span>
                        <ArrowUpRight size={14} />
                      </div>
                      <h3>{event.title}</h3>
                      <p>{event.host}</p>
                    </motion.a>
                  ))}
                </div>
              </section>
            </main>
          )}
        </motion.div>
      </div>
    </div>
  );
}
