import { useRef, useState } from 'react';
import { useSiteContent } from '../data/siteContent';
import { LogoME } from './icons';
import '../styles/contact.css';

export function ContactSection() {
  const { contact } = useSiteContent();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanEmail || !cleanMsg) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSending(true);
    const recipient = (contact.email || 'm.ahmed2219@nu.edu.eg').trim();
    const accessKey = (contact.web3formsKey || '60b566eb-8462-4bfa-86e6-7384da6973fe').trim();
    try {
      // Web3Forms must be called directly from the browser (free tier blocks datacenter/server IPs)
      const formData = new FormData();
      formData.append('access_key', accessKey);
      formData.append('subject', `Portfolio Contact from ${cleanName}`);
      formData.append('from_name', cleanName);
      formData.append('name', cleanName);
      formData.append('email', cleanEmail);
      formData.append('replyto', cleanEmail);
      formData.append('message', cleanMsg);

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        setError(data.message || `Could not send message. Please email ${recipient} directly.`);
        return;
      }
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setError(`Could not reach mail service. Please email ${recipient} directly.`);
    } finally {
      setSending(false);
    }
  };

  // Subtle magnetic hover micro-interaction on the Send Message button
  const handleBtnMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
    const dy = ((e.clientY - r.top) / r.height - 0.5) * 5;
    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleBtnLeave = () => {
    if (btnRef.current) btnRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <section
      id="contact"
      className="exp-station contact-sec contact-ed"
      aria-label="Final Station — Let's Connect"
    >
      {/* Subtle Dotted World Map + Flowing Cyan & Amber Light Trails Backdrop */}
      <div className="contact-ed__bg" aria-hidden="true">
        <svg
          className="contact-ed__art"
          viewBox="0 0 1600 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="ct-dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="rgba(116, 178, 224, 0.22)" />
            </pattern>
            <radialGradient id="ct-map-mask-g" cx="50%" cy="38%" r="36%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <mask id="ct-map-mask">
              <rect width="1600" height="900" fill="url(#ct-map-mask-g)" />
            </mask>
            <linearGradient id="ct-trail-main" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.92" />
              <stop offset="28%" stopColor="#26d8ff" stopOpacity="0.82" />
              <stop offset="56%" stopColor="#ff9a2e" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ff881a" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="ct-arc-c" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#1ce6ff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#1ce6ff" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="ct-arc-a" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#ff962e" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ff962e" stopOpacity="0.16" />
            </linearGradient>
            <filter id="ct-blur-soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Subtle dotted continent silhouettes */}
          <g mask="url(#ct-map-mask)" opacity="0.72">
            <path
              d="M540 120 C610 90, 740 95, 815 150 C860 185, 855 255, 800 300 C760 330, 765 390, 720 435 C680 475, 635 450, 620 390 C605 335, 550 285, 535 220 Z"
              fill="url(#ct-dots)"
            />
            <path
              d="M845 140 C930 110, 1085 115, 1170 185 C1210 220, 1185 315, 1110 345 C1030 375, 935 350, 880 280 C840 230, 825 170, 845 140 Z"
              fill="url(#ct-dots)"
            />
            <path
              d="M740 315 C810 305, 895 340, 915 410 C935 480, 885 570, 825 575 C775 580, 735 510, 725 430 Z"
              fill="url(#ct-dots)"
            />
          </g>

          {/* Thin subtle outer arc */}
          <path d="M 1075 110 C 1220 15, 1450 20, 1620 175" stroke="url(#ct-arc-a)" strokeWidth="1.2" opacity="0.45" />

          {/* Flowing bottom cyan-to-amber light trails */}
          <path
            className="contact-ed__trail-glow"
            d="M -40 708 C 280 845, 760 765, 1640 545"
            stroke="url(#ct-trail-main)"
            strokeWidth="7"
            filter="url(#ct-blur-soft)"
            opacity="0.45"
          />
          <path
            className="contact-ed__trail"
            d="M -40 708 C 280 845, 760 765, 1640 545"
            stroke="url(#ct-trail-main)"
            strokeWidth="2"
          />
          <path
            className="contact-ed__trail contact-ed__trail--2"
            d="M -40 736 C 310 865, 810 788, 1640 578"
            stroke="url(#ct-trail-main)"
            strokeWidth="1.2"
            opacity="0.6"
          />
        </svg>

        {/* Subtle Glossy Floor Reflection Strip at Bottom */}
        <div className="contact-ed__floor" />
      </div>

      <div className="contact-ed__shell" data-native-scroll>
        {/* MAIN ASYMMETRICAL 2-COLUMN EDITORIAL LAYOUT */}
        <div className="contact-ed__main">
          {/* LEFT SIDE — Personal Introduction */}
          <div className="contact-ed__left">
            <div className="contact-ed__eyebrow">
              <span>{contact.eyebrow}</span>
              <span className="contact-ed__eyebrow-line" aria-hidden="true" />
            </div>

            <h2 className="contact-ed__title">
              <span className="contact-ed__title-w">{contact.titleLine1}</span>
              <span className="contact-ed__title-accent">{contact.titleLine2}</span>
            </h2>

            <p className="contact-ed__intro">{contact.intro}</p>

            {/* Horizontal Contact Info Strip */}
            <div className="contact-ed__info">
              <a href={`mailto:${contact.email}`} className="contact-ed__info-item">
                <span className="contact-ed__info-ic contact-ed__info-ic--c" aria-hidden="true">
                  <svg viewBox="0 0 18 14" fill="none">
                    <rect x="1.5" y="1.5" width="15" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M2 2.5 9 8l7-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <span className="contact-ed__info-k">EMAIL</span>
                  <strong className="contact-ed__info-v">{contact.email}</strong>
                </div>
              </a>

              <span className="contact-ed__info-sep" aria-hidden="true" />

              <div className="contact-ed__info-item">
                <span className="contact-ed__info-ic contact-ed__info-ic--c" aria-hidden="true">
                  <svg viewBox="0 0 16 20" fill="none">
                    <path d="M8 18.5s6-5.4 6-10.2A6 6 0 1 0 2 8.3c0 4.8 6 10.2 6 10.2Z" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="8" cy="8.2" r="2.2" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
                <div>
                  <span className="contact-ed__info-k">LOCATION</span>
                  <strong className="contact-ed__info-v">{contact.location}</strong>
                </div>
              </div>

              <span className="contact-ed__info-sep" aria-hidden="true" />

              <div className="contact-ed__info-item">
                <span className="contact-ed__info-ic contact-ed__info-ic--a" aria-hidden="true">
                  <svg viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="7.2" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M9 5v4l2.8 1.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <span className="contact-ed__info-k">RESPONSE TIME</span>
                  <strong className="contact-ed__info-v">{contact.responseTime}</strong>
                </div>
              </div>
            </div>

            {/* Social Links Row */}
            <div className="contact-ed__socials-row">
              <span className="contact-ed__find-label">FIND ME ON</span>
              <span className="contact-ed__find-line" aria-hidden="true" />
              <div className="contact-ed__socials">
                {contact.githubUrl && (
                  <a href={contact.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                    <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                      <path d="M9 1.5a7.5 7.5 0 0 0-2.37 14.62c.38.07.52-.16.52-.36v-1.28c-2.1.46-2.54-1.01-2.54-1.01-.34-.88-.84-1.11-.84-1.11-.69-.47.05-.46.05-.46.76.05 1.16.78 1.16.78.68 1.16 1.77.82 2.2.63.07-.49.26-.82.48-1.01-1.68-.19-3.44-.84-3.44-3.73 0-.82.3-1.5.78-2.03-.08-.19-.34-.96.07-2 0 0 .64-.2 2.08.78a7.2 7.2 0 0 1 3.78 0c1.44-.98 2.08-.78 2.08-.78.41 1.04.15 1.81.07 2 .49.53.78 1.21.78 2.03 0 2.9-1.77 3.54-3.45 3.73.27.24.51.7.51 1.42v2.1c0 .2.14.44.52.36A7.5 7.5 0 0 0 9 1.5Z" />
                    </svg>
                  </a>
                )}
                {contact.linkedinUrl && (
                  <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    in
                  </a>
                )}
                {contact.behanceUrl && (
                  <a href={contact.behanceUrl} target="_blank" rel="noopener noreferrer" aria-label="Behance">
                    Bē
                  </a>
                )}
                {contact.facebookUrl && (
                  <a href={contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                      <path d="M10.4 16.5V9.7h2.3l.35-2.65H10.4V5.35c0-.77.22-1.3 1.32-1.3h1.41V1.68c-.24-.03-1.09-.1-2.07-.1-2.05 0-3.45 1.25-3.45 3.55v1.92H5.3V9.7h2.31v6.8h2.79Z" />
                    </svg>
                  </a>
                )}
                {contact.instagramUrl && (
                  <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
                      <rect x="2.2" y="2.2" width="13.6" height="13.6" rx="3.8" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="9" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="13.1" cy="4.9" r="0.95" fill="currentColor" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE — Crafted Contact Form Card */}
          <form className="contact-ed__form" onSubmit={handleSubmit} noValidate>
            <div className="contact-ed__form-top">
              <span className="contact-ed__avail">
                <i className="contact-ed__avail-dot" aria-hidden="true" />
                <span>{contact.availability}</span>
              </span>
              <svg className="contact-ed__plane" viewBox="0 0 110 34" fill="none" aria-hidden="true">
                <path
                  d="M2 28 C 24 14, 48 32, 72 20"
                  stroke="rgba(210, 224, 240, 0.45)"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                <path
                  d="M78 16 104 6 93 29 88 19 78 16Z"
                  stroke="#ff9c38"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M104 6 88 19" stroke="#1ce6ff" strokeWidth="1.2" />
              </svg>
            </div>

            <label className="contact-ed__field">
              <span className="contact-ed__label">YOUR NAME</span>
              <div className="contact-ed__input-wrap">
                <span className="contact-ed__field-ic" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="5.2" r="2.7" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M2.8 14c.6-2.6 2.6-4 5.2-4s4.6 1.4 5.2 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSent(false);
                    setError('');
                  }}
                  required
                />
              </div>
            </label>

            <label className="contact-ed__field">
              <span className="contact-ed__label">YOUR EMAIL</span>
              <div className="contact-ed__input-wrap">
                <span className="contact-ed__field-ic" aria-hidden="true">
                  <svg viewBox="0 0 18 14" fill="none">
                    <rect x="1.5" y="1.5" width="15" height="11" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M2 2.5 9 8l7-5.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSent(false);
                    setError('');
                  }}
                  required
                />
              </div>
            </label>

            <label className="contact-ed__field">
              <span className="contact-ed__label">YOUR MESSAGE</span>
              <div className="contact-ed__input-wrap contact-ed__input-wrap--area">
                <span className="contact-ed__field-ic" aria-hidden="true">
                  <svg viewBox="0 0 18 16" fill="none">
                    <path d="M3 2.5h12a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 12.5H6.5L3 15v-2.5H3A1.5 1.5 0 0 1 1.5 11V4A1.5 1.5 0 0 1 3 2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                  </svg>
                </span>
                <textarea
                  rows={4}
                  placeholder="Your message"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSent(false);
                    setError('');
                  }}
                  required
                />
              </div>
            </label>

            {error && <p className="contact-ed__msg contact-ed__msg--err">{error}</p>}
            {sent && (
              <p className="contact-ed__msg contact-ed__msg--ok">
                Message sent — thank you for reaching out. I&apos;ll get back to you within 24h!
              </p>
            )}

            <button
              ref={btnRef}
              type="submit"
              className="contact-ed__submit"
              disabled={sending}
              onMouseMove={handleBtnMove}
              onMouseLeave={handleBtnLeave}
            >
              <span>{sending ? 'Sending...' : sent ? 'Message Sent' : 'Send Message'}</span>
              <svg viewBox="0 0 16 12" fill="none" aria-hidden="true">
                <path d="M1 6h13.5M9.5 1.5 14.5 6l-5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        </div>

        {/* MINIMAL EDITORIAL FOOTER */}
        <footer className="contact-ed__footer">
          <div className="contact-ed__brand">
            <a href="#top" className="contact-ed__me-sig" aria-label="Mahmoud Essa — Back to top">
              <LogoME />
            </a>
            <span className="contact-ed__brand-sep" aria-hidden="true" />
            <span className="contact-ed__copy">{contact.copyright}</span>
          </div>

          <a href="#top" className="contact-ed__top-link">
            <span className="contact-ed__mouse" aria-hidden="true">
              <i />
            </span>
            <span>BACK TO TOP</span>
            <svg viewBox="0 0 14 10" fill="none" aria-hidden="true">
              <path d="M1 5h11.5M8.5 1.5 12.5 5l-4 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          <div className="contact-ed__credit">
            Designed &amp; Developed by <strong>{contact.creditName}</strong>
          </div>
        </footer>
      </div>
    </section>
  );
}
