import ScrollVelocity from './rb/ScrollVelocity';
import Stack from './rb/Stack';
import BlurText from './rb/BlurText';
import Barcode from './Barcode';
import Reveal from './Reveal';

/* ------------------------------------------------------------------ */
/* Crossing marquee + SHUFFLE THE DECK — verbatim from Resource 3       */
/* (shripaad1707/campuscode-rebuild-26, round2 branch,                  */
/*  src/pages/Landing.jsx). Only the module import paths were adapted;  */
/*  the components, copy, classes, props and data are the source's own. */
/* The labels row above the marquee is R3's hero-foot text, placed here */
/* because this landing has no R3 hero above the banners.               */
/* ------------------------------------------------------------------ */

const WORDS = ['IDEAS', 'PEOPLE', 'PRODUCTS', 'INNOVATION', 'COMMUNITY'];
const Row = () => (
  <span className="marquee__row">
    {WORDS.map(w => (
      <span key={w} className="marquee__word">
        {w}
        <span className="marquee__star">✦</span>
      </span>
    ))}
  </span>
);

function Marquee() {
  return (
    <div className="marquee" aria-label="Ideas, people, products, innovation, community">
      <div className="marquee__band marquee__band--b" aria-hidden="true">
        <ScrollVelocity texts={[<Row key="b" />]} velocity={-30} numCopies={4} parallaxClassName="marquee__parallax" scrollerClassName="marquee__scroller" />
      </div>
      <div className="marquee__band marquee__band--a">
        <ScrollVelocity texts={[<Row key="a" />]} velocity={36} numCopies={4} skewWithVelocity={5} parallaxClassName="marquee__parallax" scrollerClassName="marquee__scroller" />
      </div>
    </div>
  );
}

export function MarqueeSection() {
  return (
    <section className="marquee-section" aria-label="Crossing banners">
      <div className="wrap marquee-section__labels">
        <span className="label">Scroll for departures ↓</span>
        <span className="label">Build · Compete · Ship</span>
      </div>
      <Marquee />
    </section>
  );
}

export function SectionHead({ n, label, title }) {
  return (
    <Reveal className="section-head">
      <p className="section-head__label label">
        <span className="purple">{n}</span> {label}
      </p>
      <h2>
        <BlurText text={title} animateBy="words" direction="top" delay={90} className="section-head__blur" />
      </h2>
    </Reveal>
  );
}

/* ---------------- TRACKS: a draggable deck of track passes ---------------- */
const TRACK_CARDS = [
  { t: 'AI', d: 'Models, agents and tools that think.', code: 'TRK-AI', tone: 'purple' },
  { t: 'WEB', d: 'Sites and apps people actually use.', code: 'TRK-WEB', tone: 'ink' },
  { t: 'DESIGN', d: 'Interfaces, systems and brands.', code: 'TRK-DSN', tone: 'lime' },
  { t: 'SMART TECH', d: 'Hardware, IoT and the physical world.', code: 'TRK-IOT', tone: 'paper' },
  { t: 'QUIZ', d: 'Fast rounds for sharp minds.', code: 'TRK-QZ', tone: 'purple' }
];

function Tracks() {
  return (
    <section className="section wrap tracks-zoom" id="tracks">
      <div className="tracks">
        <div className="tracks__copy">
          <SectionHead n="03" label="Choose a track" title="SHUFFLE THE DECK." />
          <p className="tracks__lead">
            Five tracks, one pass. Drag the top card away to see the next one. Every track has its own rounds, mentors and
            prizes.
          </p>
          <ul className="tracks__list">
            {TRACK_CARDS.map(c => (
              <li key={c.t}><span className="mono purple">{c.code}</span> {c.t}</li>
            ))}
          </ul>
        </div>
        <Reveal className="tracks__stack">
          <Stack
            layout="fan"
            visible={4}
            radius={18}
            sendToBackOnClick
            autoplay
            autoplayDelay={3400}
            pauseOnHover
            cards={TRACK_CARDS.map(c => (
              <div key={c.t} className={`trackcard trackcard--${c.tone}`}>
                <div className="trackcard__top label"><span>Track pass</span><span>{c.code}</span></div>
                <p className="trackcard__title">{c.t}</p>
                <p className="trackcard__desc">{c.d}</p>
                <div className="trackcard__foot"><Barcode value={c.code} height={34} /></div>
              </div>
            ))}
          />
        </Reveal>
      </div>
    </section>
  );
}

export { Tracks as TracksSection };
