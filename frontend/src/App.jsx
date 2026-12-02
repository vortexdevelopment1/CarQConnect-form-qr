import { useState, useEffect, useRef } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://carqconnect-form-qr.onrender.com'
).replace(/\/+$/, '');

const CONFETTI_COLORS = ['#F97316', '#FDBA74', '#20252D', '#16A34A'];
const CONFETTI_PIECES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 3.3 + (i % 5) * 2) % 98}%`,
  delay: `${(i % 7) * 0.08}s`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]
}));

function LockIcon() {
  async function handleShareSurvey() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'carQconnect | Join our survey',
          url: baseUrl
        });
        return;
      } catch {
        // User cancelled or share failed; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(baseUrl);
      setShareFeedback('Link copied');
      setTimeout(() => setShareFeedback(''), 2000);
    } catch {
      setShareFeedback(`Copy this link: ${baseUrl}`);
    }
  }

  async function handleDownloadQrCard() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `${API_BASE}/api/qr.png`;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 580;
      const ctx = canvas.getContext('2d');

      // White card with transparent outer corners
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(1, 1, canvas.width - 2, canvas.height - 2, 24);
      ctx.fill();
      ctx.stroke();

      // Top title
      ctx.fillStyle = '#20252D';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan to join our survey', 240, 76);

      // QR image
      ctx.drawImage(img, 90, 104, 300, 300);

      // Bottom brand wordmark: carQconnect
      ctx.font = '800 30px Inter, system-ui, sans-serif';
      const wCar = ctx.measureText('car').width;
      const wQ = ctx.measureText('Q').width;
      const wConnect = ctx.measureText('connect').width;
      const totalW = wCar + wQ + wConnect;
      let x = (canvas.width - totalW) / 2;
      const y = 472;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#20252D';
      ctx.fillText('car', x, y);
      x += wCar;
      ctx.fillStyle = '#F97316';
      ctx.fillText('Q', x, y);
      x += wQ;
      ctx.fillStyle = '#20252D';
      ctx.fillText('connect', x, y);

      // Subtitle under brand
      ctx.fillStyle = '#5B6270';
      ctx.font = '500 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vehicle safety, made simple', 240, 506);

      const link = document.createElement('a');
      link.download = 'carqconnect-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  }

  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function CheckIcon() {
  async function handleShareSurvey() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'carQconnect | Join our survey',
          url: baseUrl
        });
        return;
      } catch {
        // User cancelled or share failed; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(baseUrl);
      setShareFeedback('Link copied');
      setTimeout(() => setShareFeedback(''), 2000);
    } catch {
      setShareFeedback(`Copy this link: ${baseUrl}`);
    }
  }

  async function handleDownloadQrCard() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `${API_BASE}/api/qr.png`;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 580;
      const ctx = canvas.getContext('2d');

      // White card with transparent outer corners
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(1, 1, canvas.width - 2, canvas.height - 2, 24);
      ctx.fill();
      ctx.stroke();

      // Top title
      ctx.fillStyle = '#20252D';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan to join our survey', 240, 76);

      // QR image
      ctx.drawImage(img, 90, 104, 300, 300);

      // Bottom brand wordmark: carQconnect
      ctx.font = '800 30px Inter, system-ui, sans-serif';
      const wCar = ctx.measureText('car').width;
      const wQ = ctx.measureText('Q').width;
      const wConnect = ctx.measureText('connect').width;
      const totalW = wCar + wQ + wConnect;
      let x = (canvas.width - totalW) / 2;
      const y = 472;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#20252D';
      ctx.fillText('car', x, y);
      x += wCar;
      ctx.fillStyle = '#F97316';
      ctx.fillText('Q', x, y);
      x += wQ;
      ctx.fillStyle = '#20252D';
      ctx.fillText('connect', x, y);

      // Subtitle under brand
      ctx.fillStyle = '#5B6270';
      ctx.font = '500 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vehicle safety, made simple', 240, 506);

      const link = document.createElement('a');
      link.download = 'carqconnect-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  }

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function App() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const [baseUrl, setBaseUrl] = useState(
    typeof window !== 'undefined' ? window.location.origin : ''
  );
  const [copyFeedback, setCopyFeedback] = useState('');
  const [popup, setPopup] = useState(null); // { mode: 'success' | 'duplicate', firstName?: string }
  const [shareFeedback, setShareFeedback] = useState('');

  const isQrScan =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('source') === 'qr';

  const submitBtnRef = useRef(null);
  const doneBtnRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (!popup) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    doneBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closePopup();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    async function handleShareSurvey() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'carQconnect | Join our survey',
          url: baseUrl
        });
        return;
      } catch {
        // User cancelled or share failed; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(baseUrl);
      setShareFeedback('Link copied');
      setTimeout(() => setShareFeedback(''), 2000);
    } catch {
      setShareFeedback(`Copy this link: ${baseUrl}`);
    }
  }

  async function handleDownloadQrCard() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `${API_BASE}/api/qr.png`;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 580;
      const ctx = canvas.getContext('2d');

      // White card with transparent outer corners
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(1, 1, canvas.width - 2, canvas.height - 2, 24);
      ctx.fill();
      ctx.stroke();

      // Top title
      ctx.fillStyle = '#20252D';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan to join our survey', 240, 76);

      // QR image
      ctx.drawImage(img, 90, 104, 300, 300);

      // Bottom brand wordmark: carQconnect
      ctx.font = '800 30px Inter, system-ui, sans-serif';
      const wCar = ctx.measureText('car').width;
      const wQ = ctx.measureText('Q').width;
      const wConnect = ctx.measureText('connect').width;
      const totalW = wCar + wQ + wConnect;
      let x = (canvas.width - totalW) / 2;
      const y = 472;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#20252D';
      ctx.fillText('car', x, y);
      x += wCar;
      ctx.fillStyle = '#F97316';
      ctx.fillText('Q', x, y);
      x += wQ;
      ctx.fillStyle = '#20252D';
      ctx.fillText('connect', x, y);

      // Subtitle under brand
      ctx.fillStyle = '#5B6270';
      ctx.font = '500 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vehicle safety, made simple', 240, 506);

      const link = document.createElement('a');
      link.download = 'carqconnect-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  }

  return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [popup]);

  function closePopup() {
    setPopup(null);
    setShareFeedback('');
    setTimeout(() => submitBtnRef.current?.focus(), 0);
  }
  useEffect(() => {
    fetch(`${API_BASE}/api/config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg?.baseUrl) setBaseUrl(cfg.baseUrl);
      })
      .catch(() => {});
  }, []);

  function validate() {
    const next = {};
    if (name.trim().length < 2 || name.trim().length > 80) {
      next.name = 'Full name must be between 2 and 80 characters.';
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      next.mobile = 'Mobile number must be 10 digits and start with 6, 7, 8, or 9.';
    }
    const trimmedEmail = email.trim().toLowerCase();
    if (trimmedEmail.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address (max 120 characters).';
    }
    if (address.trim().length < 5 || address.trim().length > 300) {
      next.address = 'Address must be between 5 and 300 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim().toLowerCase(),
          address: address.trim(),
          website
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const firstName = name.trim().split(/\s+/)[0] || 'friend';
        setName('');
        setMobile('');
        setEmail('');
        setAddress('');
        setErrors({});
        setPopup({ mode: 'success', firstName });
      } else if (res.status === 409 || data.duplicate) {
        setPopup({ mode: 'duplicate' });
      } else {
        if (data.errors) setErrors(data.errors);
        setStatus({
          type: 'error',
          message: data.message || 'Could not submit. Please check your details.'
        });
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error. Please check your connection and try again.'
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(baseUrl);
      setCopyFeedback('Link copied');
      setTimeout(() => setCopyFeedback(''), 2000);
    } catch {
      setCopyFeedback(`Copy this link: ${baseUrl}`);
    }
  }

  async function handleShareSurvey() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'carQconnect | Join our survey',
          url: baseUrl
        });
        return;
      } catch {
        // User cancelled or share failed; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(baseUrl);
      setShareFeedback('Link copied');
      setTimeout(() => setShareFeedback(''), 2000);
    } catch {
      setShareFeedback(`Copy this link: ${baseUrl}`);
    }
  }

  async function handleDownloadQrCard() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = `${API_BASE}/api/qr.png`;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 580;
      const ctx = canvas.getContext('2d');

      // White card with transparent outer corners
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(1, 1, canvas.width - 2, canvas.height - 2, 24);
      ctx.fill();
      ctx.stroke();

      // Top title
      ctx.fillStyle = '#20252D';
      ctx.font = '700 22px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Scan to join our survey', 240, 76);

      // QR image
      ctx.drawImage(img, 90, 104, 300, 300);

      // Bottom brand wordmark: carQconnect
      ctx.font = '800 30px Inter, system-ui, sans-serif';
      const wCar = ctx.measureText('car').width;
      const wQ = ctx.measureText('Q').width;
      const wConnect = ctx.measureText('connect').width;
      const totalW = wCar + wQ + wConnect;
      let x = (canvas.width - totalW) / 2;
      const y = 472;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#20252D';
      ctx.fillText('car', x, y);
      x += wCar;
      ctx.fillStyle = '#F97316';
      ctx.fillText('Q', x, y);
      x += wQ;
      ctx.fillStyle = '#20252D';
      ctx.fillText('connect', x, y);

      // Subtitle under brand
      ctx.fillStyle = '#5B6270';
      ctx.font = '500 15px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vehicle safety, made simple', 240, 506);

      const link = document.createElement('a');
      link.download = 'carqconnect-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  }

  return (
    <main className="survey-page">
      <section
        className={`survey-wrapper ${isQrScan ? 'survey-wrapper--single' : ''}`}
        aria-labelledby="survey-heading"
      >
        <div
          className="survey-grid"
          style={isQrScan ? { gridTemplateColumns: '1fr' } : undefined}
        >
          <div>
            <div className="survey-brand">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  d="M26.5 11.2A12 12 0 1 0 26.5 20.8"
                  stroke="#20252D"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <line
                  x1="15"
                  y1="16"
                  x2="29"
                  y2="16"
                  stroke="#F97316"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="survey-wordmark">
                car<span className="survey-wordmark-q">Q</span>connect
              </span>
            </div>

            <h1 id="survey-heading" className="survey-heading">
              Join our survey
            </h1>
            <p className="survey-sub">
              Tell us a little about yourself. Your answers help us build carQconnect for you.
            </p>

            <form className="survey-form" onSubmit={handleSubmit} noValidate>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="form-group">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                />
                {errors.name && (
                  <p className="field-error" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="mobileNumber">Mobile number</label>
                <input
                  id="mobileNumber"
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  required
                  maxLength={10}
                />
                {errors.mobile && (
                  <p className="field-error" role="alert">
                    {errors.mobile}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="emailAddress">Email address</label>
                <input
                  id="emailAddress"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  maxLength={120}
                />
                {errors.email && (
                  <p className="field-error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat no., Street, City, Pincode"
                  required
                  minLength={5}
                  maxLength={300}
                />
                {errors.address && (
                  <p className="field-error" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>

              <button
                ref={submitBtnRef}
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
              >
                {submitting ? 'Sending...' : 'Submit'}
              </button>

              <p className="privacy-note">
                <LockIcon />
                Your details are safe with us. We never share or sell them.
              </p>

              {status.message && (
                <div
                  className={`form-status ${
                    status.type === 'success' ? 'is-success' : 'is-error'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {status.type === 'success' && <CheckIcon />}
                  {status.message}
                </div>
              )}
            </form>
          </div>

          {!isQrScan && (
            <aside className="qr-card">
              <h2>Scan to open this survey on any phone</h2>
              <div className="qr-image-wrap">
                <img
                  src={`${API_BASE}/api/qr.png`}
                  alt="QR code for carQconnect survey"
                  width="210"
                  height="210"
                />
              </div>
              <div className="qr-actions">
                <button type="button" className="btn btn-outline" onClick={handleCopyLink}>
                  Copy link
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleDownloadQrCard}
                >
                  Download QR
                </button>
              </div>
              <p className="copy-feedback" role="status" aria-live="polite">
                {copyFeedback}
              </p>
            </aside>
          )}
        </div>
      </section>

      {popup && (
        <div
          className="popup-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePopup();
          }}
        >
          {popup.mode === 'success' && (
            <div className="confetti-layer" aria-hidden="true">
              {CONFETTI_PIECES.map((c) => (
                <span
                  key={c.id}
                  className="confetti-piece"
                  style={{
                    left: c.left,
                    animationDelay: c.delay,
                    backgroundColor: c.color
                  }}
                />
              ))}
            </div>
          )}

          <div
            ref={modalRef}
            className="popup-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-heading"
          >
            {popup.mode === 'success' ? (
              <>
                <h2 id="popup-heading" className="popup-heading">
                  Congratulations, {popup.firstName}!
                </h2>
                <p className="popup-text">
                  You are now an early member of carQconnect. Thank you for trusting us and being one of the first to join.
                </p>
                <p className="popup-subtext">Your response has been recorded.</p>
                <button
                  ref={doneBtnRef}
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={closePopup}
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <h2 id="popup-heading" className="popup-heading">
                  Welcome back!
                </h2>
                <p className="popup-text" style={{ marginBottom: '22px' }}>
                  You have already joined carQconnect. Thank you for your support!
                </p>
                <button
                  ref={doneBtnRef}
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={closePopup}
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
