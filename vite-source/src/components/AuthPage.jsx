import { useEffect, useRef, useState } from 'react';
import { openSiteModal } from './SiteModals.jsx';

/* ------------------------------------------------------------------ */
/* Arena login/signup — ported from the user's design file               */
/* ~/workspace/user/files/campuscode-arena-login.html                    */
/*                                                                      */
/* Single-form flow (no tabs): the login form is the default view,      */
/* "Create account" switches to the signup form ("Create your            */
/* account"), which has a terms checkbox and then an OTP step (6         */
/* boxes, auto-advance) before the success builder pass.                 */
/* This is a static preview: no backend wiring, any 6-digit code is      */
/* accepted, submit shows the pass.                                      */
/* ------------------------------------------------------------------ */

const EYE_OPEN = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EYE_OFF = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 8 10 8a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" y1="2" x2="22" y2="22" />
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
  </svg>
);

const BARCODE_HEIGHTS = [24, 16, 26, 12, 22, 26, 14, 20, 25];

const STRENGTH_LEVELS = [
  { w: '20%', c: '#c22727', t: 'Too weak — add length, numbers or symbols.' },
  { w: '40%', c: '#c22727', t: 'Weak — keep going.' },
  { w: '60%', c: '#d97706', t: 'Okay — a symbol would help.' },
  { w: '80%', c: '#8fce12', t: 'Strong password.' },
  { w: '100%', c: '#8fce12', t: 'Excellent — very strong.' },
];

function validEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
}

function makeId() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  const arr = new Uint32Array(6);
  if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
  else for (let i = 0; i < 6; i++) arr[i] = Math.floor(Math.random() * 4294967296);
  for (let i = 0; i < 6; i++) s += chars[arr[i] % chars.length];
  return 'CC-2026-' + s;
}

function strengthFor(v) {
  if (!v) return null;
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  return STRENGTH_LEVELS[Math.min(score, 4)];
}

function modeFromPath() {
  return window.location.pathname.replace(/\/$/, '') === '/signup' ? 'register' : 'login';
}

const EMPTY_OTP = ['', '', '', '', '', ''];

export default function AuthPage({ initialMode = 'login' }) {
  const initialView = initialMode === 'signup' ? 'register' : 'login';
  const [view, setView] = useState(initialView);
  const lastViewRef = useRef(initialView);
  const [success, setSuccess] = useState(null);
  const [copied, setCopied] = useState(false);

  const [liEmail, setLiEmail] = useState('');
  const [liPass, setLiPass] = useState('');
  const [rgName, setRgName] = useState('');
  const [rgEmail, setRgEmail] = useState('');
  const [rgCollege, setRgCollege] = useState('');
  const [rgPass, setRgPass] = useState('');
  const [rgPass2, setRgPass2] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState({ 'li-pass': false, 'rg-pass': false, 'rg-pass2': false });

  // OTP step (after a successful signup submit)
  const [otp, setOtp] = useState(EMPTY_OTP);
  const [otpError, setOtpError] = useState('');
  const [otpNote, setOtpNote] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [pendingPass, setPendingPass] = useState(null);
  const otpRefs = useRef([]);

  // Login role: students sign in directly; organisers go through 2FA OTP.
  const [role, setRole] = useState('student');
  // Which flow the OTP step belongs to: 'register' (signup) or 'login2fa' (organiser login).
  const [otpContext, setOtpContext] = useState('register');
  const [pendingLoginPass, setPendingLoginPass] = useState(null);

  // Captcha: one small arithmetic challenge per form (login + register).
  // Static preview: fully client-side, no backend.
  const makeCaptcha = () => {
    const a = 2 + Math.floor(Math.random() * 8);
    const b = 2 + Math.floor(Math.random() * 8);
    return { a, b, answer: String(a + b), input: '' };
  };
  const [liCaptcha, setLiCaptcha] = useState(makeCaptcha);
  const [rgCaptcha, setRgCaptcha] = useState(makeCaptcha);

  const strength = strengthFor(rgPass);

  useEffect(() => {
    const syncMode = () => {
      const next = modeFromPath();
      lastViewRef.current = next;
      setSuccess(null);
      setCopied(false);
      setOtp(EMPTY_OTP);
      setOtpError('');
      setOtpNote('');
      setOtpVerified(false);
      setPendingPass(null);
      setOtpContext('register');
      setPendingLoginPass(null);
      setLiCaptcha(makeCaptcha());
      setRgCaptcha(makeCaptcha());
      setView(next);
    };
    window.addEventListener('popstate', syncMode);
    return () => window.removeEventListener('popstate', syncMode);
  }, []);

  const go = (next) => {
    lastViewRef.current = next;
    setSuccess(null);
    setCopied(false);
    setOtp(EMPTY_OTP);
    setOtpError('');
    setOtpNote('');
    setOtpVerified(false);
    setPendingPass(null);
    setOtpContext('register');
    setPendingLoginPass(null);
    setLiCaptcha(makeCaptcha());
    setRgCaptcha(makeCaptcha());
    const nextPath = next === 'register' ? '/signup' : '/login';
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setView(next);
  };

  const setErr = (id, msg) => {
    setErrors((prev) => ({ ...prev, [id]: msg || '' }));
    return !msg;
  };

  const clearErr = (id) => {
    setErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  // Captcha check (per form). A wrong answer regenerates the challenge
  // so it cannot be retried against the same numbers.
  const checkCaptcha = (which) => {
    const c = which === 'li' ? liCaptcha : rgCaptcha;
    const id = which === 'li' ? 'li-captcha' : 'rg-captcha';
    if (!c.input.trim()) {
      setErr(id, 'Solve the captcha to continue.');
      return false;
    }
    if (c.input.trim() !== c.answer) {
      setErr(id, 'That answer is wrong — try the new challenge.');
      if (which === 'li') setLiCaptcha(makeCaptcha());
      else setRgCaptcha(makeCaptcha());
      return false;
    }
    clearErr(id);
    return true;
  };

  const succeed = (title, msg, pass) => {
    setSuccess({ title, msg, pass: pass ? { ...pass, id: makeId() } : null });
    setView('success');
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    let ok = setErr('li-email', validEmail(liEmail) ? '' : 'Enter a valid email address.');
    ok = setErr('li-pass', liPass.length ? '' : 'Enter your password.') && ok;
    ok = checkCaptcha('li') && ok;
    if (!ok) return;
    const em = liEmail.trim();
    const name = em.split('@')[0].replace(/[._-]+/g, ' ').trim() || 'Builder';
    // Organisers sign in with two-factor authentication: show the OTP card.
    if (role === 'organizer') {
      setPendingLoginPass({ name, meta: em.toUpperCase() });
      setOtpContext('login2fa');
      setOtp(EMPTY_OTP);
      setOtpError('');
      setOtpNote('');
      setOtpVerified(false);
      setView('otp');
      setTimeout(() => otpRefs.current[0]?.focus(), 60);
      return;
    }
    succeed('Welcome back, builder.', 'You are signed in — here is your builder pass.', {
      name,
      meta: em.toUpperCase(),
    });
  };

  const handleForgot = (event) => {
    event.preventDefault();
    if (!validEmail(liEmail)) {
      setErr('li-email', 'Type your email above first — the reset link goes there.');
      document.getElementById('li-email')?.focus();
      return;
    }
    succeed('Reset link on its way.', `Password reset for ${liEmail.trim()} — check your inbox to set a new password.`, null);
  };

  const handleRegisterSubmit = (event) => {
    event.preventDefault();
    let ok = setErr('rg-name', rgName.trim().length < 2 ? 'Enter your full name.' : '');
    ok = setErr('rg-email', validEmail(rgEmail) ? '' : 'Enter a valid email address.') && ok;
    ok = setErr('rg-college', rgCollege.trim().length < 2 ? 'Enter your college name.' : '') && ok;
    ok = setErr('rg-pass', rgPass.length < 8 ? 'Use at least 8 characters.' : '') && ok;
    ok = setErr('rg-pass2', rgPass2 !== rgPass || !rgPass2 ? 'Passwords don’t match.' : '') && ok;
    ok = setErr('rg-terms', terms ? '' : 'Please accept the terms and conditions to continue.') && ok;
    ok = checkCaptcha('rg') && ok;
    if (!ok) return;
    setPendingPass({
      name: rgName.trim(),
      meta: `${rgCollege.trim().toUpperCase()} · ${rgEmail.trim().toUpperCase()}`,
    });
    setOtpContext('register');
    setOtp(EMPTY_OTP);
    setOtpError('');
    setOtpNote('');
    setOtpVerified(false);
    setView('otp');
    setTimeout(() => otpRefs.current[0]?.focus(), 60);
  };

  const handleOtpChange = (i, value) => {
    const d = value.replace(/\D/g, '').slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[i] = d;
      return next;
    });
    setOtpError('');
    if (d && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKeyDown = (i, event) => {
    if (event.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();
    const digits = (event.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6).split('');
    if (!digits.length) return;
    setOtp((prev) => {
      const next = [...prev];
      digits.forEach((d, j) => {
        next[j] = d;
      });
      return next;
    });
    setOtpError('');
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleOtpVerify = (event) => {
    event.preventDefault();
    if (otp.some((d) => !d)) {
      setOtpError('Enter all 6 digits.');
      return;
    }
    setOtpVerified(true);
    setTimeout(() => {
      if (otpContext === 'login2fa') {
        succeed('Welcome back, builder.', 'Two-factor authentication complete — you are signed in.', pendingLoginPass);
      } else {
        succeed('Your pass is ready', 'Account created — welcome to the arena.', pendingPass);
      }
    }, 650);
  };

  const handleOtpResend = (event) => {
    event.preventDefault();
    setOtp(EMPTY_OTP);
    setOtpError('');
    setOtpNote(`New code sent to ${(otpContext === 'login2fa' ? liEmail : rgEmail).trim()}.`);
    otpRefs.current[0]?.focus();
  };

  const copyPass = () => {
    if (!success?.pass) return;
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(success.pass.id).then(done, done);
    else done();
  };

  const eyeToggle = (id) => (
    <button
      type="button"
      className="eye"
      data-eye={id}
      aria-label={showPw[id] ? 'Hide password' : 'Show password'}
      onClick={() => setShowPw((prev) => ({ ...prev, [id]: !prev[id] }))}
    >
      {showPw[id] ? EYE_OFF : EYE_OPEN}
    </button>
  );

  const errBlock = (id) => (
    <div className={errors[id] ? 'err show' : 'err'} id={`${id}-err`}>
      {errors[id] || ''}
    </div>
  );

  return (
    <div className="arena-auth">
      <div className="bgfx" aria-hidden="true" />
      <main>
        <div className="arena-wrap">
          <div className="intro">
            <span>● THE DIGITAL HOME FOR STUDENT INNOVATION</span>
            <span className="lbl">CAMPUSCODE / 001 — ARENA</span>
          </div>

          <div className="auth-card" id="card">
            <div className="panel">
              <h1 className="panel-headline">
                BUILD
                <br />
                <span className="ol">COMPETE</span>
                <br />
                SHIP.
              </h1>
              <span className="panel-badge">YOUR TEAM IS WAITING</span>
              <div className="panel-img">
                <img
                  src="/arena-students.webp"
                  alt="Illustration of two students seen from behind at a hackathon table, each laptop facing its owner with code blocks on the screen and their hands on the keyboard"
                />
              </div>
              <div className="panel-foot">CAMPUSCODE · THE ARENA</div>
            </div>

            <div className="formside">
              <div className="arena-eyebrow">CAMPUSCODE / YOUR ACCOUNT</div>

              <div className={view === 'login' ? 'view on' : 'view'} data-view="login">
                <h2 className="form-title">Welcome back</h2>
                <p className="lede">Log in to your builder space — your team, your arena, your build.</p>
                <form data-form="login" noValidate onSubmit={handleLoginSubmit}>
                  <div className="field">
                    <label>Logging in as</label>
                    <div className="role-toggle" role="group" aria-label="Login role">
                      <button
                        type="button"
                        className={role === 'student' ? 'role-btn on' : 'role-btn'}
                        aria-pressed={role === 'student'}
                        onClick={() => setRole('student')}
                      >
                        Student
                      </button>
                      <button
                        type="button"
                        className={role === 'organizer' ? 'role-btn on' : 'role-btn'}
                        aria-pressed={role === 'organizer'}
                        onClick={() => setRole('organizer')}
                      >
                        Organiser
                      </button>
                    </div>
                    <div className="role-note">
                      {role === 'organizer'
                        ? 'Organisers sign in with two-factor authentication — a 6-digit code is sent to your email.'
                        : 'Students sign in directly.'}
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="li-email">Email address</label>
                    <div className="control">
                      <input
                        id="li-email"
                        name="email"
                        type="email"
                        placeholder="you@college.edu"
                        autoComplete="email"
                        value={liEmail}
                        onChange={(e) => {
                          setLiEmail(e.target.value);
                          clearErr('li-email');
                        }}
                        className={errors['li-email'] ? 'invalid' : ''}
                      />
                    </div>
                    {errBlock('li-email')}
                  </div>
                  <div className="field">
                    <label htmlFor="li-pass">Password</label>
                    <div className="control">
                      <input
                        id="li-pass"
                        name="password"
                        type={showPw['li-pass'] ? 'text' : 'password'}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={liPass}
                        onChange={(e) => {
                          setLiPass(e.target.value);
                          clearErr('li-pass');
                        }}
                        className={errors['li-pass'] ? 'invalid' : ''}
                      />
                      {eyeToggle('li-pass')}
                    </div>
                    {errBlock('li-pass')}
                  </div>
                  <div className="field captcha-field">
                    <label htmlFor="li-captcha">Captcha — prove you are human</label>
                    <div className="captcha-row">
                      <span className="captcha-challenge" aria-label={`Captcha challenge: ${liCaptcha.a} plus ${liCaptcha.b}`}>
                        {liCaptcha.a} + {liCaptcha.b} = ?
                      </span>
                      <div className="control captcha-control">
                        <input
                          id="li-captcha"
                          name="captcha"
                          type="text"
                          inputMode="numeric"
                          placeholder="Your answer"
                          autoComplete="off"
                          value={liCaptcha.input}
                          onChange={(e) => {
                            setLiCaptcha((prev) => ({ ...prev, input: e.target.value.replace(/\D/g, '') }));
                            clearErr('li-captcha');
                          }}
                          className={errors['li-captcha'] ? 'invalid' : ''}
                        />
                      </div>
                      <button
                        type="button"
                        className="captcha-refresh"
                        aria-label="Get a new captcha"
                        onClick={() => {
                          setLiCaptcha(makeCaptcha());
                          clearErr('li-captcha');
                        }}
                      >
                        ↻
                      </button>
                    </div>
                    {errBlock('li-captcha')}
                  </div>
                  <div className="row-between">
                    <span className="note">For students &amp; organisers</span>
                    <a className="link" href="#" data-forgot onClick={handleForgot}>
                      FORGOT PASSWORD?
                    </a>
                  </div>
                  <button className="btn btn-main" type="submit">
                    SIGN IN →
                  </button>
                </form>
                <hr className="divider" />
                <div className="alt-row">
                  <span>New to CampusCode?</span>
                  <button type="button" className="btn btn-alt" data-go="register" onClick={() => go('register')}>
                    Create account →
                  </button>
                </div>
              </div>

              <div className={view === 'register' ? 'view on' : 'view'} data-view="register">
                <h2 className="form-title">Create your account</h2>
                <p className="lede">Create your account — verify your email and generate your builder pass.</p>
                <form data-form="register" noValidate onSubmit={handleRegisterSubmit}>
                  <div className="grid2">
                    <div className="field">
                      <label htmlFor="rg-name">Full name</label>
                      <div className="control">
                        <input
                          id="rg-name"
                          name="name"
                          type="text"
                          placeholder="Your name"
                          autoComplete="name"
                          value={rgName}
                          onChange={(e) => {
                            setRgName(e.target.value);
                            clearErr('rg-name');
                          }}
                          className={errors['rg-name'] ? 'invalid' : ''}
                        />
                      </div>
                      {errBlock('rg-name')}
                    </div>
                    <div className="field">
                      <label htmlFor="rg-email">Email</label>
                      <div className="control">
                        <input
                          id="rg-email"
                          name="email"
                          type="email"
                          placeholder="you@college.edu"
                          autoComplete="email"
                          value={rgEmail}
                          onChange={(e) => {
                            setRgEmail(e.target.value);
                            clearErr('rg-email');
                          }}
                          className={errors['rg-email'] ? 'invalid' : ''}
                        />
                      </div>
                      {errBlock('rg-email')}
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="rg-college">College</label>
                    <div className="control">
                      <input
                        id="rg-college"
                        name="college"
                        type="text"
                        placeholder="Your college"
                        autoComplete="organization"
                        value={rgCollege}
                        onChange={(e) => {
                          setRgCollege(e.target.value);
                          clearErr('rg-college');
                        }}
                        className={errors['rg-college'] ? 'invalid' : ''}
                      />
                    </div>
                    {errBlock('rg-college')}
                  </div>
                  <div className="grid2">
                    <div className="field">
                      <label htmlFor="rg-pass">Password</label>
                      <div className="control">
                        <input
                          id="rg-pass"
                          name="password"
                          type={showPw['rg-pass'] ? 'text' : 'password'}
                          placeholder="Create a password"
                          autoComplete="new-password"
                          value={rgPass}
                          onChange={(e) => {
                            setRgPass(e.target.value);
                            clearErr('rg-pass');
                          }}
                          className={errors['rg-pass'] ? 'invalid' : ''}
                        />
                        {eyeToggle('rg-pass')}
                      </div>
                      {errBlock('rg-pass')}
                      <div className={strength ? 'strength show' : 'strength'} id="strength">
                        <div className="bar">
                          <div
                            className="fill"
                            id="strength-fill"
                            style={strength ? { width: strength.w, background: strength.c } : undefined}
                          />
                        </div>
                        <div className="lbl" id="strength-lbl">
                          {strength ? strength.t : ''}
                        </div>
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="rg-pass2">Confirm password</label>
                      <div className="control">
                        <input
                          id="rg-pass2"
                          name="confirmPassword"
                          type={showPw['rg-pass2'] ? 'text' : 'password'}
                          placeholder="Re-enter password"
                          autoComplete="new-password"
                          value={rgPass2}
                          onChange={(e) => {
                            setRgPass2(e.target.value);
                            clearErr('rg-pass2');
                          }}
                          className={errors['rg-pass2'] ? 'invalid' : ''}
                        />
                        {eyeToggle('rg-pass2')}
                      </div>
                      {errBlock('rg-pass2')}
                    </div>
                  </div>
                  <div className="field terms-check">
                    <label className="terms-label" htmlFor="rg-terms">
                      <input
                        id="rg-terms"
                        name="terms"
                        type="checkbox"
                        checked={terms}
                        onChange={(e) => {
                          setTerms(e.target.checked);
                          clearErr('rg-terms');
                        }}
                      />
                      <span>
                        I accept the{' '}
                        <a href="#" onClick={(e) => { e.preventDefault(); openSiteModal('terms'); }}>
                          Terms and Conditions
                        </a>{' '}
                        and{' '}
                        <a href="#" onClick={(e) => { e.preventDefault(); openSiteModal('privacy'); }}>
                          Privacy Policy
                        </a>{' '}
                        of CampusCode.
                      </span>
                    </label>
                    {errBlock('rg-terms')}
                  </div>
                  <div className="field captcha-field">
                    <label htmlFor="rg-captcha">Captcha — prove you are human</label>
                    <div className="captcha-row">
                      <span className="captcha-challenge" aria-label={`Captcha challenge: ${rgCaptcha.a} plus ${rgCaptcha.b}`}>
                        {rgCaptcha.a} + {rgCaptcha.b} = ?
                      </span>
                      <div className="control captcha-control">
                        <input
                          id="rg-captcha"
                          name="captcha"
                          type="text"
                          inputMode="numeric"
                          placeholder="Your answer"
                          autoComplete="off"
                          value={rgCaptcha.input}
                          onChange={(e) => {
                            setRgCaptcha((prev) => ({ ...prev, input: e.target.value.replace(/\D/g, '') }));
                            clearErr('rg-captcha');
                          }}
                          className={errors['rg-captcha'] ? 'invalid' : ''}
                        />
                      </div>
                      <button
                        type="button"
                        className="captcha-refresh"
                        aria-label="Get a new captcha"
                        onClick={() => {
                          setRgCaptcha(makeCaptcha());
                          clearErr('rg-captcha');
                        }}
                      >
                        ↻
                      </button>
                    </div>
                    {errBlock('rg-captcha')}
                  </div>
                  <button className="btn btn-alt" type="submit">
                    CREATE ACCOUNT →
                  </button>
                </form>
                <hr className="divider" />
                <div className="alt-row">
                  <span>Already have an account?</span>
                  <button type="button" className="btn btn-ghost" data-go="login" onClick={() => go('login')}>
                    Sign in →
                  </button>
                </div>
              </div>

              <div className={view === 'otp' ? 'view on view-center' : 'view'} data-view="otp">
                <h2 className="form-title">{otpContext === 'login2fa' ? 'Two-factor authentication' : 'Enter the code'}</h2>
                <p className="lede">
                  {otpContext === 'login2fa' ? (
                    <>
                      Two-factor authentication — we sent a 6-digit code to <strong>{liEmail.trim() || 'your email'}</strong>. Enter it below to finish signing in as an organiser.
                    </>
                  ) : (
                    <>
                      We sent a 6-digit code to <strong>{rgEmail.trim() || 'your email'}</strong>. Enter it below to verify your account.
                    </>
                  )}
                </p>
                <form data-form="otp" noValidate onSubmit={handleOtpVerify}>
                  <div className="otp-boxes">
                    {otp.map((d, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          otpRefs.current[i] = el;
                        }}
                        className={d ? 'otp-box filled' : 'otp-box'}
                        style={{ animationDelay: `${i * 60}ms` }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        size={1}
                        maxLength={1}
                        aria-label={`Digit ${i + 1}`}
                        value={d}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        onPaste={handleOtpPaste}
                      />
                    ))}
                  </div>
                  <div className={otpError ? 'err show' : 'err'} id="otp-err">
                    {otpError || ''}
                  </div>
                  <button className="btn btn-main otp-verify" type="submit" disabled={otpVerified}>
                    {otpVerified ? 'VERIFYING…' : 'VERIFY →'}
                  </button>
                  {otpVerified && (
                    <div className="otp-success" role="status">
                      <span className="tick" aria-hidden="true">
                        ✓
                      </span>
                      {otpContext === 'login2fa' ? 'Code verified — signing you in…' : 'Code verified — welcome to the arena!'}
                    </div>
                  )}
                  <div className="otp-resend">
                    Didn’t get the code?{' '}
                    <a className="link" href="#" onClick={handleOtpResend}>
                      RESEND CODE
                    </a>
                  </div>
                  {otpNote && <div className="otp-note">{otpNote}</div>}
                </form>
              </div>

              <div className={view === 'success' ? 'success on view-center' : 'success'} data-view="success" role="status">
                <h2>{success?.title || 'Your pass is ready'}</h2>
                <p className="msg">{success?.msg || ''}</p>
                {success?.pass && (
                  <div className="mini-pass">
                    <div className="fc-tag">CAMPUSCODE · ADMIT ONE</div>
                    <div className="fc-big">Builder.</div>
                    <div className="pname">{success.pass.name}</div>
                    <div className="pmeta">{success.pass.meta}</div>
                    <div className="pass-perf" />
                    <div className="pass-row">
                      <div className="pid">{success.pass.id}</div>
                      <div className="arena-barcode" aria-hidden="true">
                        {BARCODE_HEIGHTS.map((h, i) => (
                          <i key={i} style={{ height: h }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div className="copy-row">
                  {success?.pass && (
                    <button className="btn btn-ghost" type="button" data-copy onClick={copyPass}>
                      {copied ? 'COPIED ✓' : 'COPY PASS ID'}
                    </button>
                  )}
                  <button className="btn btn-main" type="button" data-back onClick={() => setView(lastViewRef.current)}>
                    ← BACK
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
