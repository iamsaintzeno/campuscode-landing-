import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  LayoutDashboard,
  MessageSquareText,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { categories, eventMeta, featuredEvents } from "../data/featuredEvents.js";
import { myEvents, rounds } from "../data/myEvents.js";
import "../styles/companion-sidebar.css";

const contexts = {
  overview: { title: "Your builder journey", detail: "Personal workspace", icon: LayoutDashboard },
  explore: { title: "Find your opportunity", detail: "Discovery preferences", icon: Compass },
  "my-events": { title: "Your event planner", detail: "Stay on schedule", icon: CalendarDays },
  hackmate: { title: "Build together", detail: "Your collaboration space", icon: UsersRound },
  tools: { title: "Your developer toolkit", detail: "Build smarter", icon: Sparkles },
  communications: { title: "Stay connected", detail: "Communication hub", icon: MessageSquareText },
};

const ongoingEvent = myEvents.find((event) => event.status === "Ongoing");
const rebuild = myEvents.find((event) => event.id === "rebuild-26");
const deadlines = [
  ...rounds.filter((round) => rebuild && round.deadline).map((round) => ({
    date: round.deadline.slice(0, 10),
    title: rebuild.name,
    detail: round.name,
    href: `${rebuild.href}?tab=Rounds`,
  })),
  ...featuredEvents.filter((event) => eventMeta[event.title]?.closingAt).map((event) => ({
    date: eventMeta[event.title].closingAt,
    title: event.title,
    detail: eventMeta[event.title].closingLabel,
    href: event.href,
    external: true,
  })),
].sort((a, b) => a.date.localeCompare(b.date));

const months = [...new Set(deadlines.map(({ date }) => date.slice(0, 7)))];
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function initialDeadline() {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return (deadlines.find(({ date }) => date >= today) ?? deadlines.at(-1))?.date;
}

function CompanionLink({ href, external, onClick, children }) {
  return (
    <a className="companion-link" href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} onClick={onClick}>
      <span>{children}</span>
      <ArrowUpRight size={13} aria-hidden="true" />
    </a>
  );
}

function EventPlanner() {
  const [selectedDate, setSelectedDate] = useState(initialDeadline);
  if (!selectedDate) return <p className="companion-empty">No deadlines are listed yet.</p>;

  const month = selectedDate.slice(0, 7);
  const monthIndex = months.indexOf(month);
  const monthStart = new Date(`${month}-01T00:00:00Z`);
  const days = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate();
  const monthLabel = monthFormat.format(monthStart);
  const selectedDeadlines = deadlines.filter(({ date }) => date === selectedDate);
  const datedDays = new Set(deadlines.filter(({ date }) => date.startsWith(month)).map(({ date }) => date));

  function changeMonth(next) {
    setSelectedDate(deadlines.find(({ date }) => date.startsWith(months[next])).date);
  }

  return (
    <div className="companion-card companion-calendar">
      <div className="companion-calendar-header">
        <button type="button" aria-label="Previous month with deadlines" disabled={monthIndex === 0} onClick={() => changeMonth(monthIndex - 1)}>
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        <strong aria-live="polite">{monthLabel}</strong>
        <button type="button" aria-label="Next month with deadlines" disabled={monthIndex === months.length - 1} onClick={() => changeMonth(monthIndex + 1)}>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
      <div className="companion-calendar-grid" role="group" aria-label={`Deadline dates for ${monthLabel}`}>
        {weekdays.map((day) => <span key={day} aria-hidden="true">{day.slice(0, 1)}</span>)}
        {Array.from({ length: monthStart.getUTCDay() }, (_, index) => <span key={`space-${index}`} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          if (!datedDays.has(date)) return <span key={date} aria-hidden="true">{day}</span>;
          return (
            <button
              key={date}
              type="button"
              aria-label={`${dayFormat.format(new Date(`${date}T00:00:00Z`))}, view deadlines`}
              aria-pressed={date === selectedDate}
              onClick={() => setSelectedDate(date)}
            >
              {day}
            </button>
          );
        })}
      </div>
      <div className="companion-calendar-details" aria-live="polite">
        <time dateTime={selectedDate}>{dayFormat.format(new Date(`${selectedDate}T00:00:00Z`))}</time>
        {selectedDeadlines.map(({ title, detail, href, external }) => (
          <div key={href}>
            <CompanionLink href={href} external={external}>{title}</CompanionLink>
            <span className="companion-muted">{detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContextWidget({ id, category, onCategoryChange, updates, onWorkspaceAction }) {
  switch (id) {
    case "explore":
      return (
        <div className="companion-card">
          <h3>Filter by domain</h3>
          <div className="companion-filters" role="group" aria-label="Discovery domains">
            {categories.map((item) => (
              <button type="button" key={item} aria-pressed={category === item} onClick={() => onCategoryChange(category === item ? "" : item)}>{item}</button>
            ))}
          </div>
          <CompanionLink href="#all-events" onClick={onWorkspaceAction}>View matching events</CompanionLink>
        </div>
      );
    case "my-events":
      return <EventPlanner />;
    case "hackmate":
      return (
        <div className="companion-card">
          <h3>Team status</h3>
          {rebuild?.team ? <p className="companion-muted">{rebuild.name} · {rebuild.team}</p> : <p className="companion-muted">No team details for this workspace.</p>}
          <CompanionLink href="#hackmate-discovery" onClick={onWorkspaceAction}>Find teammates</CompanionLink>
        </div>
      );
    case "tools":
      return (
        <div className="companion-card">
          <h3>IdeaCheck</h3>
          <p className="companion-muted">Review your idea and identify your next step.</p>
          <CompanionLink href="/ideacheck#ideacheck-description" onClick={onWorkspaceAction}>Review an idea</CompanionLink>
        </div>
      );
    case "communications": {
      const submission = updates.find(({ tag, href }) => tag === "SUBMISSION" && href);
      return submission ? (
        <div className="companion-card">
          <h3>Submission update</h3>
          <p className="companion-muted">{submission.title} · {submission.detail}</p>
          <CompanionLink href={submission.href}>Open event rounds</CompanionLink>
        </div>
      ) : <p className="companion-empty">No submission updates are listed.</p>;
    }
    default:
      return (
        <div className="companion-card">
          <h3>{ongoingEvent ? "Continue your build" : "Plan your next build"}</h3>
          {ongoingEvent ? (
            <>
              <strong className="companion-event-title">{ongoingEvent.name}</strong>
              <p className="companion-muted">{ongoingEvent.progress}</p>
              <CompanionLink href={ongoingEvent.href}>Open workspace</CompanionLink>
            </>
          ) : (
            <>
              <p className="companion-muted">You have no active events.</p>
              <CompanionLink href="/explore">Find an event</CompanionLink>
            </>
          )}
        </div>
      );
  }
}

export default function CompanionSidebar({ selection, leaving, category, onCategoryChange, updates, onWorkspaceAction }) {
  const reducedMotion = useReducedMotion();
  const { title, detail, icon: Icon } = contexts[selection] ?? contexts.overview;

  return (
    <section id="student-companion" className="companion-scroll" tabIndex={0} aria-labelledby="student-companion-label">
      <p className="companion-label" id="student-companion-label">Your companion</p>
      <AnimatePresence mode="wait">
        {!leaving && (
          <motion.div
            key={selection}
            className="companion-content"
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reducedMotion ? 0 : 0.09 } }}
            transition={{ duration: reducedMotion ? 0 : 0.13, ease: "easeOut" }}
          >
            <div className="companion-intro">
              <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
              <h2>{title}</h2>
              <p>{detail}</p>
            </div>
            <ContextWidget id={selection} category={category} onCategoryChange={onCategoryChange} updates={updates} onWorkspaceAction={onWorkspaceAction} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
