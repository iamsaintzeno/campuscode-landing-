import { openSiteModal } from './SiteModals.jsx';
import '../styles/r4-footer.css';

/* Footer ported from Resource 4 (campuscode-recreation-second-round). */
// Footer link columns: [heading, links]. Each link is either:
//   { label, href }  — a real section anchor (scrolls there, never to top)
//   { label, modal } — opens a SiteModals popup
//   { label }        — plain text, no destination on this page
const COLUMNS = [
  ['PRODUCT', [
    { label: 'About', href: '#about' },
    { label: 'Hackathons', href: '#hackathons' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Community', href: '#builders' },
  ]],
  ['BUILDERS', [
    { label: 'Students', href: '#builders' },
    { label: 'Teams', href: '#builders' },
    { label: 'Organizers', href: '#about' },
    { label: 'Developers', href: '#builders' },
  ]],
  ['GUIDES', [
    { label: 'Hackathon Rules', modal: 'rules' },
    { label: 'FAQ', modal: 'faq' },
    { label: 'Support', modal: 'contact' },
    { label: 'Contact', modal: 'contact' },
  ]],
];

/** Footer - brand block, three link columns, giant "CampusCode" wordmark and bottom strip. */
export default function Footer({ homePrefix = '' }) {
  return (
    <footer className="footer" id="footer">
      <div className="footer-main">
        {/* Brand block (this footer logo is styled separately from the header symbol) */}
        <div className="footer-brand">
          <a href={homePrefix ? '/' : '#top'} className="footer-logo">
            <span className="footer-logo-mark">
              <span></span>
              <span></span>
              <span></span>
            </span>
            <span className="footer-logo-content">
              <span className="footer-logo-text">CAMPUSCODE</span>
              <span className="footer-logo-subtext">HACKATHON ARENA</span>
            </span>
          </a>

          <p className="footer-description">
            The student hackathon arena.<br />
            You build the idea,<br />
            we run the competition.
          </p>

          <div className="footer-status">
            <span className="status-dot"></span>
            <span>ALL SYSTEMS OPERATIONAL</span>
            <button type="button" onClick={() => openSiteModal('terms')}>TERMS</button>
            <button type="button" onClick={() => openSiteModal('privacy')}>PRIVACY</button>
            <button type="button" onClick={() => openSiteModal('contact')}>CONTACT</button>
          </div>
        </div>

        {COLUMNS.map(([heading, links]) => (
          <div className="footer-column" key={heading}>
            <h3>{heading}</h3>
            {links.map((link) => (
              link.modal ? (
                <button type="button" key={link.label} onClick={() => openSiteModal(link.modal)}>
                  {link.label}
                </button>
              ) : link.href ? (
                <a href={`${homePrefix}${link.href}`} key={link.label}>{link.label}</a>
              ) : (
                <span key={link.label}>{link.label}</span>
              )
            ))}
          </div>
        ))}
      </div>

      <div className="footer-wordmark" aria-hidden="true">CampusCode</div>

      <div className="footer-bottom">
        <p>© 2026 CAMPUSCODE</p>
        <div className="footer-legal-links">
          <span>LEARN</span><span>·</span><span>BUILD</span><span>·</span><span>COMPETE</span><span>·</span><span>SHIP</span>
        </div>
        <span className="footer-location">CHENNAI · INDIA</span>
      </div>
    </footer>
  );
}
