import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ChevronDown, Copy, Info, QrCode, UserRound, X } from 'lucide-react';
import QRCode from 'qrcode';
import campuscodeLogoMark from '../assets/campuscode-logo-mark.png';

const profile = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@campuscode.example',
  campusCodeId: 'CC-240128',
  role: 'Student · IIIT Nagpur',
  accountStatus: 'Active',
  avatarUrl: '',
  publicProfileUrl: 'https://campuscode.example/profile/CC-240128',
};

const effectsPreferenceKey = 'campuscode-digital-id-effects';
const interactivePointer = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

async function downloadPng(profile, qrDataUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 760;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not create the ID image');
  context.fillStyle = '#f7f7f4';
  context.fillRect(0, 0, canvas.width, canvas.height);
  roundedRect(context, 56, 56, 1088, 648, 28);
  context.fillStyle = '#fff';
  context.fill();
  context.strokeStyle = '#e4e4df';
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = '#7665ff';
  context.fillRect(56, 56, 8, 648);

  const logo = new Image();
  await new Promise((resolve) => {
    logo.onload = resolve;
    logo.onerror = resolve;
    logo.src = campuscodeLogoMark;
  });
  if (logo.complete && logo.naturalWidth) context.drawImage(logo, 94, 96, 42, 42);
  context.fillStyle = '#151515';
  context.font = '600 25px Inter, Arial, sans-serif';
  context.fillText('CAMPUSCODE', 150, 125);
  context.fillStyle = '#5949bd';
  context.font = '500 17px Inter, Arial, sans-serif';
  context.fillText('DEMO ID', 1000, 120);
  context.strokeStyle = '#ededeb'; context.lineWidth = 2; context.beginPath(); context.moveTo(94, 165); context.lineTo(1106, 165); context.stroke();

  context.fillStyle = '#f0eeff'; context.beginPath(); context.arc(176, 305, 57, 0, Math.PI * 2); context.fill();
  if (profile.avatarUrl) {
    try {
      const avatar = new Image();
      avatar.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        avatar.onload = resolve;
        avatar.onerror = reject;
        avatar.src = profile.avatarUrl;
      });
      context.save(); context.beginPath(); context.arc(176, 305, 49, 0, Math.PI * 2); context.clip(); context.drawImage(avatar, 127, 256, 98, 98); context.restore();
    } catch {
      context.fillStyle = '#5849d6'; context.font = '600 29px Inter, Arial, sans-serif'; context.textAlign = 'center'; context.fillText(initials(profile.name), 176, 315); context.textAlign = 'left';
    }
  } else {
    context.fillStyle = '#5849d6'; context.font = '600 29px Inter, Arial, sans-serif'; context.textAlign = 'center'; context.fillText(initials(profile.name), 176, 315); context.textAlign = 'left';
  }

  context.fillStyle = '#888880'; context.font = '500 14px Inter, Arial, sans-serif'; context.fillText('STUDENT NAME', 280, 250);
  context.fillStyle = '#171715'; context.font = '600 34px Inter, Arial, sans-serif'; context.fillText(profile.name, 280, 291, 820);
  context.fillStyle = '#66665f'; context.font = '400 20px Inter, Arial, sans-serif'; context.fillText(profile.role, 280, 326, 820);
  const fields = [['EMAIL', profile.email], ['CAMPUSCODE ID', profile.campusCodeId], ['ACCOUNT STATUS', profile.accountStatus]];
  fields.forEach(([label, value], index) => {
    const x = 100 + (index % 2) * 470;
    const y = 430 + Math.floor(index / 2) * 115;
    context.fillStyle = '#888880'; context.font = '500 13px Inter, Arial, sans-serif'; context.fillText(label, x, y);
    context.fillStyle = '#252522'; context.font = '500 20px Inter, Arial, sans-serif'; context.fillText(String(value), x, y + 34, index % 2 ? 280 : 435);
  });
  const qr = new Image();
  qr.src = qrDataUrl;
  await qr.decode();
  context.imageSmoothingEnabled = false;
  context.drawImage(qr, 900, 440, 148, 148);
  context.fillStyle = '#686860';
  context.font = '500 12px Inter, Arial, sans-serif';
  context.textAlign = 'center';
  context.fillText('DEMO PROFILE LINK', 974, 610);
  const link = document.createElement('a');
  link.download = `campuscode-digital-id-${profile.campusCodeId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function IdentityDialog({ dialogRef, id, title, children }) {
  return (
    <dialog ref={dialogRef} id={id} className="digital-id-dialog" aria-labelledby={`${id}-title`}>
      <header>
        <h2 id={`${id}-title`}>{title}</h2>
        <form method="dialog">
          <button type="submit" className="digital-id-dialog-close" aria-label="Close dialog">
            <X size={20} aria-hidden="true" />
          </button>
        </form>
      </header>
      {children}
    </dialog>
  );
}

export default function DigitalIdPage() {
  const [qrImage, setQrImage] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [effectsEnabled, setEffectsEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(effectsPreferenceKey) !== 'off';
    } catch {
      return true;
    }
  });
  const [pointerSupportsEffects, setPointerSupportsEffects] = useState(
    () => window.matchMedia(interactivePointer).matches
  );
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const noticeTimer = useRef(0);
  const qrDialog = useRef(null);
  const aboutDialog = useRef(null);
  const downloadToggle = useRef(null);
  const canTilt = effectsEnabled && pointerSupportsEffects;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(profile.publicProfileUrl, { width: 320, margin: 4, errorCorrectionLevel: 'M' })
      .then((url) => { if (active) setQrImage(url); })
      .catch(() => { if (active) setQrFailed(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(interactivePointer);
    const syncPreference = () => setPointerSupportsEffects(media.matches);
    media.addEventListener('change', syncPreference);
    syncPreference();
    return () => media.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    return () => {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
      delete card.dataset.tiltActive;
      for (const property of ['--id-rotate-x', '--id-rotate-y', '--id-light-x', '--id-light-y']) {
        card.style.removeProperty(property);
      }
    };
  }, [canTilt]);

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  function resetTilt() {
    window.cancelAnimationFrame(frameRef.current);
    delete cardRef.current.dataset.tiltActive;
  }

  function moveTilt({ pointerType, currentTarget, clientX, clientY }) {
    if (!canTilt || pointerType !== 'mouse') return;
    window.cancelAnimationFrame(frameRef.current);
    frameRef.current = window.requestAnimationFrame(() => {
      const { left, top, width, height } = currentTarget.getBoundingClientRect();
      if (!width || !height) return;
      const x = Math.min(1, Math.max(0, (clientX - left) / width));
      const y = Math.min(1, Math.max(0, (clientY - top) / height));
      const card = cardRef.current;
      card.style.setProperty('--id-rotate-x', `${(0.5 - y) * 7}deg`);
      card.style.setProperty('--id-rotate-y', `${(x - 0.5) * 7}deg`);
      card.style.setProperty('--id-light-x', `${x * 100}%`);
      card.style.setProperty('--id-light-y', `${y * 100}%`);
      card.dataset.tiltActive = '';
    });
  }

  function changeEffects({ target }) {
    setEffectsEnabled(target.checked);
    try {
      window.localStorage.setItem(effectsPreferenceKey, target.checked ? 'on' : 'off');
    } catch {
      // The setting still applies for this visit when browser storage is unavailable.
    }
  }

  function showNotice(message) {
    window.clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 4000);
  }

  async function copyValue(value, success, failure) {
    try {
      await navigator.clipboard.writeText(value);
      showNotice(success);
    } catch {
      showNotice(failure);
    }
  }

  function openDialog(event, dialog) {
    resetTilt();
    event.currentTarget.focus();
    dialog.current.showModal();
  }

  async function handleDownload(format) {
    setDownloadOpen(false);
    if (downloadOpen) downloadToggle.current.focus();
    if (format === 'pdf') {
      window.print();
      return;
    }
    try {
      await downloadPng(profile, qrImage);
    } catch {
      showNotice('Could not download the ID image.');
    }
  }

  return (
    <main className="dashboard-content dashboard-digital-id-content">
      <section className="digital-id-page">
        <header className="digital-id-heading">
          <p className="digital-id-eyebrow">Your identity</p>
          <h1>Digital ID</h1>
        </header>

        <div className="digital-id-entrance">
          <div className="digital-id-tilt" onPointerMove={moveTilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
            <article className="digital-id-card" id="digital-id-card" ref={cardRef} style={{ '--id-watermark': `url("${campuscodeLogoMark}")` }} aria-label="CampusCode student identity card">
              <div className="digital-id-reflection" aria-hidden="true" />
              <div className="digital-id-card-top">
                <div className="digital-id-brand"><img src={campuscodeLogoMark} alt="" /><span>CAMPUSCODE</span></div>
                <span className="digital-id-demo">Demo ID</span>
              </div>
              <div className="digital-id-identity">
                <div className="digital-id-avatar" aria-hidden="true">
                  {profile.avatarUrl && !avatarFailed
                    ? <img src={profile.avatarUrl} alt="" onError={() => setAvatarFailed(true)} />
                    : initials(profile.name)}
                </div>
                <div className="digital-id-name-block">
                  <p>Student profile</p>
                  <h2>{profile.name}</h2>
                  <span>{profile.role}</span>
                </div>
              </div>
              <dl className="digital-id-details">
                <div><dt>Email</dt><dd>{profile.email}</dd></div>
                <div><dt>CampusCode ID</dt><dd>{profile.campusCodeId}</dd></div>
                <div><dt>Account status</dt><dd className="digital-id-status"><i aria-hidden="true" />{profile.accountStatus}</dd></div>
              </dl>
              <div className="digital-id-card-footer">
                <div><strong>CampusCode</strong><span>Student identity</span></div>
                {qrImage ? (
                  <button type="button" className="digital-id-qr-wrap" aria-label="Show demo profile QR" aria-haspopup="dialog" onClick={(event) => openDialog(event, qrDialog)}>
                    <img className="digital-id-qr" src={qrImage} alt="" />
                    <span>Demo profile QR</span>
                  </button>
                ) : <span className="digital-id-qr-unavailable">{qrFailed ? 'QR unavailable' : 'Loading QR…'}</span>}
              </div>
            </article>
          </div>
        </div>

        <div className="digital-id-actions">
          <button type="button" className="digital-id-button digital-id-show" disabled={!qrImage} aria-haspopup="dialog" onClick={(event) => openDialog(event, qrDialog)}>
            <QrCode size={16} aria-hidden="true" />Show QR
          </button>
          <div
            className="digital-id-download-wrap"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDownloadOpen(false);
            }}
            onKeyDown={(event) => {
              if (downloadOpen && event.key === 'Escape') {
                setDownloadOpen(false);
                downloadToggle.current.focus();
              }
            }}
          >
            <button type="button" className="digital-id-button digital-id-download" onClick={() => handleDownload('png')} disabled={!qrImage}>
              <ArrowDownToLine size={16} aria-hidden="true" />Download ID
            </button>
            <button type="button" className="digital-id-button digital-id-download-menu-toggle" ref={downloadToggle} aria-label="More download formats" aria-expanded={downloadOpen} onClick={() => setDownloadOpen(!downloadOpen)}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            {downloadOpen && (
              <div className="digital-id-download-menu">
                <button type="button" disabled={!qrImage} onClick={() => handleDownload('png')}>Download PNG</button>
                <button type="button" onClick={() => handleDownload('pdf')}>Save as PDF</button>
              </div>
            )}
          </div>
          <button type="button" className="digital-id-button" onClick={() => copyValue(profile.publicProfileUrl, 'Profile link copied.', 'Could not copy the profile link.')}>
            <Copy size={16} aria-hidden="true" />Copy profile link
          </button>
        </div>
        <p className="digital-id-notice" role="status">{notice}</p>

        <section className="digital-id-tools" aria-labelledby="digital-id-tools-title">
          <h2 id="digital-id-tools-title">Identity tools</h2>
          <div className="digital-id-tools-grid">
            <button type="button" className="digital-id-tool" onClick={() => copyValue(profile.campusCodeId, 'Student ID copied.', 'Could not copy the student ID.')}>
              <Copy size={17} aria-hidden="true" />
              <span><strong>Copy student ID</strong><small>Quick access to your unique identifier.</small></span>
            </button>
            <div className="digital-id-tool digital-id-tool-unavailable">
              <UserRound size={17} aria-hidden="true" />
              <span><strong>Manage profile</strong><small>Keep your information up to date. Profile editing is unavailable in this demo.</small></span>
            </div>
            <button type="button" className="digital-id-tool" aria-haspopup="dialog" onClick={(event) => openDialog(event, aboutDialog)}>
              <Info size={17} aria-hidden="true" />
              <span><strong>About your ID</strong><small>Understand identity and verification.</small></span>
            </button>
          </div>
          <label className="digital-id-effects">
            <input type="checkbox" role="switch" checked={effectsEnabled} onChange={changeEffects} />
            <span>Interactive card effects</span>
          </label>
        </section>

        <IdentityDialog dialogRef={qrDialog} id="digital-id-qr-dialog" title="Profile QR">
          <p className="digital-id-dialog-student"><strong>{profile.name}</strong> <span>{profile.campusCodeId}</span></p>
          {qrImage && <img className="digital-id-expanded-qr" src={qrImage} alt="QR code for the demo profile link" />}
          <p>Point your camera at the QR code to scan it. This demo code points to an example profile URL and cannot verify identity.</p>
        </IdentityDialog>
        <IdentityDialog dialogRef={aboutDialog} id="digital-id-about-dialog" title="About your ID">
          <p>The Digital ID displays a student’s CampusCode identifier, institution, email, and account status. This preview uses demo student data.</p>
          <p>The QR code and copied profile link use the same example URL. They do not verify identity or account status.</p>
        </IdentityDialog>
      </section>
    </main>
  );
}
