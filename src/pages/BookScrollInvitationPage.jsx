import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BOOK_SCROLL_THEMES } from '../data/bookScrollThemes';
import { submitRsvp } from '../utils/api';
import { saveGuestResponse } from '../utils/guestStorage';
import { trackPageView } from '../utils/analytics';
import '../styles/book-scroll.css';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function toAr(val) {
  return String(val).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}
function padAr(n) {
  return toAr(String(Math.max(0, n)).padStart(2, '0'));
}

function EventIcon({ type }) {
  switch (type) {
    case 'rings':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="19" cy="27" r="9" stroke="#b8893a" strokeWidth="2.8" />
          <circle cx="29" cy="27" r="9" stroke="#8c1d40" strokeWidth="2.8" />
          <path d="M29 14l4 4-4 3-4-3z" fill="#c9a15a" />
        </svg>
      );
    case 'henna':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 10c5 7 9 12 9 18a9 9 0 0 1-18 0c0-6 4-11 9-18z" fill="#c8902e" opacity="0.85" />
          <path d="M24 18c2.5 4 4.5 7 4.5 10a4.5 4.5 0 0 1-9 0c0-3 2-6 4.5-10z" fill="#fffaf0" />
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M19 34V14l16-4v20" stroke="#7b2cbf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="34" r="4" fill="#7b2cbf" />
          <circle cx="32" cy="30" r="4" fill="#7b2cbf" />
        </svg>
      );
    case 'dinner':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M14 11h8l-1 10a3 3 0 0 1-6 0zM26 11h8l-1 10a3 3 0 0 1-6 0zM18 24v12M30 24v12M14 37h8M26 37h8" stroke="#a16207" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'celebrate':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 9l3.2 9.2L37 21l-9.8 2.8L24 33l-3.2-9.2L11 21l9.8-2.8z" fill="#c9a15a" />
          <circle cx="36" cy="12" r="2.2" fill="#8c1d40" />
          <circle cx="12" cy="34" r="2" fill="#8c1d40" />
        </svg>
      );
  }
}

function Monogram({ text, className = 'bs-mono' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 3" />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fontSize="28"
        fill="currentColor"
        style={{ fontFamily: 'var(--bs-display)' }}
      >
        {text}
      </text>
      <path d="M30 73q20 9 40 0" stroke="currentColor" fill="none" strokeWidth="1" />
    </svg>
  );
}

export default function BookScrollInvitationPage({ themeKey = 'rose-blush' }) {
  const data = BOOK_SCROLL_THEMES[themeKey] || BOOK_SCROLL_THEMES['rose-blush'];
  const [searchParams] = useSearchParams();
  const guestParam = (searchParams.get('to') || searchParams.get('name') || '').trim();
  const isDirectWish = searchParams.get('wish') === '1';
  const isPreview = searchParams.get('preview') === '1';

  // Cover & Hero Typewriter states
  const [coverOpen, setCoverOpen] = useState(isPreview || isDirectWish);
  const [typedGroom, setTypedGroom] = useState(isPreview || isDirectWish ? data.groom.name : '');
  const [groomTyping, setGroomTyping] = useState(false);
  const [showGroomParents, setShowGroomParents] = useState(isPreview || isDirectWish);
  const [typedBride, setTypedBride] = useState(isPreview || isDirectWish ? data.bride.name : '');
  const [brideTyping, setBrideTyping] = useState(false);
  const [showBrideParents, setShowBrideParents] = useState(isPreview || isDirectWish);
  const [showInviteLine, setShowInviteLine] = useState(isPreview || isDirectWish);

  // Pull-to-Reveal Tassel Scroll states
  const FULL_SCROLL_H = 318;
  const [scrollH, setScrollH] = useState(isPreview ? FULL_SCROLL_H : 0);
  const [isDraggingTassel, setIsDraggingTassel] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(isPreview);
  const dragRef = useRef(null);
  const tasselRef = useRef(null);

  // Countdown
  const [cd, setCd] = useState({ d: '٠٠', h: '٠٠', m: '٠٠', s: '٠٠' });

  // Horizontal swipe rails active index & mouse drag state
  const evRailRef = useRef(null);
  const stRailRef = useRef(null);
  const [activeEv, setActiveEv] = useState(0);
  const [activeSt, setActiveSt] = useState(0);
  const railDragRef = useRef({ active: false, ref: null, startX: 0, startScroll: 0, moved: false });
  const [draggingRail, setDraggingRail] = useState('');

  // Copy address state
  const [copiedAddr, setCopiedAddr] = useState(false);

  // Particles Canvas
  const canvasRef = useRef(null);
  const burstUntilRef = useRef(0);

  // Audio
  const audioRef = useRef(null);
  const [isMusicOn, setIsMusicOn] = useState(false);

  // Wisal Integrated RSVP Form
  const [rsvpName, setRsvpName] = useState(guestParam);
  const [rsvpAttending, setRsvpAttending] = useState('yes');
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpMsg, setRsvpMsg] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [rsvpSending, setRsvpSending] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);

  // Page Title & Analytics
  useEffect(() => {
    document.title = `${data.groom.name} & ${data.bride.name} | ${data.coverTitle} — وِصال`;
    trackPageView(`/invite/${data.slug}`);
  }, [data]);

  // Direct wish scroll (?wish=1#rsvp)
  useEffect(() => {
    if (isDirectWish) {
      const t = window.setTimeout(() => {
        const el = document.getElementById('rsvp');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
      return () => window.clearTimeout(t);
    }
  }, [isDirectWish]);

  // Live Countdown Timer
  useEffect(() => {
    const target = new Date(data.wedding.datetime).getTime();
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const d = Math.floor(s / 86400);
      s %= 86400;
      const h = Math.floor(s / 3600);
      s %= 3600;
      const m = Math.floor(s / 60);
      const sec = s % 60;
      setCd({ d: toAr(d), h: padAr(h), m: padAr(m), s: padAr(sec) });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [data.wedding.datetime]);

  // Canvas Petals / Dust / Leaves Engine
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cx = cv.getContext('2d');
    let particles = [];
    let rafId = 0;

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
    };
    fit();
    window.addEventListener('resize', fit);

    const colors = data.petalColors;
    const shape = data.petalShape;

    const createParticle = (burst) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      return {
        x: Math.random() * cv.width,
        y: burst ? -Math.random() * cv.height * 0.4 : -20,
        r: (5 + Math.random() * 7) * dpr,
        vy: (0.6 + Math.random() * 1.15) * dpr * (burst ? 2.1 : 1),
        vx: (Math.random() - 0.5) * dpr,
        a: Math.random() * 6,
        va: (Math.random() - 0.5) * 0.055,
        c: colors[Math.floor(Math.random() * colors.length)],
        s: shape
      };
    };

    const draw = () => {
      cx.clearRect(0, 0, cv.width, cv.height);
      const isBurst = Date.now() < burstUntilRef.current;
      if (particles.length < (isBurst ? 130 : 18) && Math.random() < (isBurst ? 0.88 : 0.06)) {
        particles.push(createParticle(isBurst));
      }
      particles = particles.filter((p) => p.y < cv.height + 30);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.a) * 0.6;
        p.a += p.va;
        cx.save();
        cx.translate(p.x, p.y);
        cx.rotate(p.a);
        cx.fillStyle = p.c;
        cx.globalAlpha = 0.85;
        cx.beginPath();
        if (p.s === 'dust') {
          cx.arc(0, 0, p.r * 0.35, 0, Math.PI * 2);
        } else if (p.s === 'leaf') {
          cx.ellipse(0, 0, p.r * 0.45, p.r * 1.2, 0, 0, Math.PI * 2);
        } else {
          cx.moveTo(0, -p.r);
          cx.bezierCurveTo(p.r, -p.r * 0.4, p.r * 0.6, p.r, 0, p.r);
          cx.bezierCurveTo(-p.r * 0.6, p.r, -p.r, -p.r * 0.4, 0, -p.r);
        }
        cx.fill();
        cx.restore();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', fit);
    };
  }, [data.petalColors, data.petalShape]);

  // IntersectionObserver for Reveal & Animated Map
  useEffect(() => {
    const els = document.querySelectorAll('.bs-reveal, .bs-map');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [themeKey]);

  // Typewriter Hero Name Sequence
  const runTypewriter = useCallback(() => {
    const gName = data.groom.name;
    const bName = data.bride.name;
    setTypedGroom('');
    setTypedBride('');
    setGroomTyping(true);

    let i = 0;
    const t1 = window.setInterval(() => {
      i += 1;
      setTypedGroom(gName.slice(0, i));
      if (i >= gName.length) {
        window.clearInterval(t1);
        setGroomTyping(false);
        setShowGroomParents(true);
        window.setTimeout(() => {
          setBrideTyping(true);
          let j = 0;
          const t2 = window.setInterval(() => {
            j += 1;
            setTypedBride(bName.slice(0, j));
            if (j >= bName.length) {
              window.clearInterval(t2);
              setBrideTyping(false);
              setShowBrideParents(true);
              setShowInviteLine(true);
            }
          }, 125);
        }, 280);
      }
    }, 125);
  }, [data.groom.name, data.bride.name]);

  // Open Book Cover Handler
  const handleOpenCover = () => {
    if (coverOpen) return;
    setCoverOpen(true);
    burstUntilRef.current = Date.now() + 1300;
    window.setTimeout(runTypewriter, 820);
    if (audioRef.current && data.music) {
      audioRef.current.volume = 0.6;
      audioRef.current
        .play()
        .then(() => setIsMusicOn(true))
        .catch(() => {});
    }
  };

  // Pull-to-Reveal Tassel Handlers
  const finishScrollReveal = () => {
    setDateRevealed(true);
    setScrollH(FULL_SCROLL_H);
    burstUntilRef.current = Date.now() + 2400;
  };

  const onTasselPointerDown = (e) => {
    if (dateRevealed) return;
    dragRef.current = { y: e.clientY, startH: scrollH };
    setIsDraggingTassel(true);
    if (tasselRef.current?.setPointerCapture) {
      tasselRef.current.setPointerCapture(e.pointerId);
    }
  };

  const onTasselPointerMove = (e) => {
    if (!dragRef.current || dateRevealed) return;
    const next = Math.max(0, Math.min(FULL_SCROLL_H, dragRef.current.startH + (e.clientY - dragRef.current.y)));
    setScrollH(next);
  };

  const onTasselPointerUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDraggingTassel(false);
    if (scrollH > FULL_SCROLL_H * 0.35) {
      finishScrollReveal();
    } else {
      setScrollH(0);
    }
  };

  // Horizontal Rail Scroll Sync, Click-to-Center, Arrows & Mouse Drag
  const handleRailScroll = (ref, setter) => {
    const r = ref.current;
    if (!r) return;
    const kids = Array.from(r.children);
    const rect = r.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    let best = 0;
    let minDist = Infinity;
    kids.forEach((child, idx) => {
      const cr = child.getBoundingClientRect();
      const dist = Math.abs(cr.left + cr.width / 2 - center);
      if (dist < minDist) {
        minDist = dist;
        best = idx;
      }
    });
    setter(best);
  };

  const scrollRailTo = (ref, idx, setter) => {
    const r = ref.current;
    if (!r || !r.children[idx]) return;
    const child = r.children[idx];
    const rRect = r.getBoundingClientRect();
    const cRect = child.getBoundingClientRect();
    const delta = cRect.left + cRect.width / 2 - (rRect.left + rRect.width / 2);
    r.scrollBy({ left: delta, behavior: 'smooth' });
    setter(idx);
  };

  const onRailMouseDown = (railName, ref, e) => {
    if (e.button !== 0 || !ref.current) return;
    railDragRef.current = {
      active: true,
      ref: ref.current,
      startX: e.clientX,
      startScroll: ref.current.scrollLeft,
      moved: false
    };
    setDraggingRail(railName);
  };

  const onRailMouseMove = (e) => {
    const st = railDragRef.current;
    if (!st.active || !st.ref) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 5) st.moved = true;
    st.ref.scrollLeft = st.startScroll - dx;
  };

  const onRailMouseUp = () => {
    if (!railDragRef.current.active) return;
    railDragRef.current.active = false;
    setDraggingRail('');
  };

  // Music toggle
  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.volume = 0.6;
      a.play().then(() => setIsMusicOn(true)).catch(() => {});
    } else {
      a.pause();
      setIsMusicOn(false);
    }
  };

  // Calendar, Map & WhatsApp Links
  const whenDate = new Date(data.wedding.datetime);
  const gd = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `حفل زفاف ${data.groom.name} & ${data.bride.name}`
  )}&dates=${gd(whenDate)}/${gd(new Date(whenDate.getTime() + 5 * 36e5))}&location=${encodeURIComponent(
    `${data.venue.name}، ${data.venue.address}`
  )}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${data.venue.name} ${data.venue.address}`
  )}`;
  const waRsvpUrl = `https://wa.me/201112194828?text=${encodeURIComponent(
    `أهلاً، أؤكد حضوري لحفل زفاف ${data.groom.name} و${data.bride.name} 🤍`
  )}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${data.venue.name} — ${data.venue.address}`);
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2400);
    } catch {
      setCopiedAddr(true);
    }
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('يرجى كتابة الاسم الكريم أولاً');
      return;
    }
    setRsvpError('');
    setRsvpSending(true);
    try {
      try {
        await submitRsvp({
          invitationId: data.invitationId,
          name: cleanName,
          attending: rsvpAttending,
          guests: rsvpAttending === 'no' ? 1 : rsvpGuests,
          message: rsvpMsg.trim()
        });
      } catch (err) {
        console.warn(`[BookScroll ${data.slug}] Backend fallback:`, err?.message);
      }
      saveGuestResponse({
        name: cleanName,
        attending: rsvpAttending,
        guests: rsvpAttending === 'no' ? 0 : rsvpGuests,
        message: rsvpMsg.trim(),
        invitationId: data.invitationId,
        slug: data.slug
      });
      setRsvpSent(true);
      burstUntilRef.current = Date.now() + 2000;
    } catch (err) {
      setRsvpError(err?.message || 'تعذر حفظ الرد، حاول مرة أخرى');
    } finally {
      setRsvpSending(false);
    }
  };

  return (
    <div className={`bs-root ${data.themeClass} ${!coverOpen ? 'is-locked' : ''}`} dir="rtl">
      <canvas ref={canvasRef} className="bs-petals" aria-hidden="true" />

      {/* 1. 3D OPENING BOOK COVER */}
      <div
        className={`bs-cover ${coverOpen ? 'is-open' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="افتح الدعوة"
        onClick={handleOpenCover}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenCover();
          }
        }}
      >
        <div className="bs-book">
          <div className="bs-page-in">
            <Monogram text={data.monogram} />
          </div>
          <div className="bs-lid">
            <Monogram text={data.monogram} />
            <div className="bs-lid-title">{data.coverTitle}</div>
            <div className="bs-lid-sub">{data.coverSub}</div>
          </div>
        </div>
        <div className="bs-tap">
          <i />
          اضغط لفتح الدعوة
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="bs-wrap">
        {/* 2. HERO ARCH WITH TYPEWRITER NAMES */}
        <section className="bs-section bs-hero" id="hero">
          <p className="bs-eyebrow bs-reveal">بمباركة الأهل والأحبّة</p>
          <div className="bs-arch bs-reveal">
            <div className="bs-arch-ph" style={{ backgroundImage: `url("${data.heroPhoto}")` }} />
            <div className="bs-arch-veil" />
            <div className="bs-arch-in">
              <Monogram text={data.monogram} />
              <div className="bs-name">
                <span>{typedGroom}</span>
                {groomTyping && <span className="bs-cur" />}
              </div>
              <div className={`bs-par ${showGroomParents ? 'is-in' : ''}`}>{data.groom.parents}</div>
              <div className="bs-amp" aria-hidden="true">
                &amp;
              </div>
              <div className="bs-name">
                <span>{typedBride}</span>
                {brideTyping && <span className="bs-cur" />}
              </div>
              <div className={`bs-par ${showBrideParents ? 'is-in' : ''}`}>{data.bride.parents}</div>
            </div>
          </div>
          <p className={`bs-inv-line ${showInviteLine ? 'is-in' : ''}`}>{data.inviteLine}</p>
          <div className="bs-scrollhint" aria-hidden="true" />
        </section>

        {/* 3. PULL-TO-REVEAL TASSEL SCROLL */}
        <section className={`bs-section ${dateRevealed ? 'bs-done' : ''}`} id="date">
          <p className="bs-eyebrow bs-reveal">احفظ الموعد</p>
          <h2 className="bs-title bs-reveal">اسحب الشُرّابة لفتح الموعد</h2>

          <div className="bs-scroll-box bs-reveal">
            <div className="bs-rod" />
            <div
              className={`bs-paper ${isDraggingTassel ? 'is-dragging' : ''}`}
              style={{ height: `${scrollH}px` }}
            >
              <div className="bs-pin">
                <div className="bs-pin-dow">{data.wedding.dow}</div>
                <div className="bs-pin-dd">{data.wedding.day}</div>
                <div className="bs-pin-mm">{data.wedding.month}</div>
                <div className="bs-pin-yy">{data.wedding.year}</div>
                <div className="bs-pin-dow" style={{ marginTop: '10px' }}>
                  {data.wedding.timeLabel}
                </div>
              </div>
            </div>
            <div className="bs-rod" />
            <div
              ref={tasselRef}
              className={`bs-tassel ${isDraggingTassel ? 'is-dragging' : ''}`}
              style={{ top: `${18 + scrollH}px` }}
              role="button"
              tabIndex={0}
              aria-label="اسحب لأسفل لكشف التاريخ"
              onPointerDown={onTasselPointerDown}
              onPointerMove={onTasselPointerMove}
              onPointerUp={onTasselPointerUp}
              onClick={() => {
                if (!dateRevealed && scrollH < 6) finishScrollReveal();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  finishScrollReveal();
                }
              }}
            >
              <div className="bs-tassel-str" />
              <div className="bs-tassel-knot" />
              <div className="bs-tassel-fr" />
            </div>
            <p className="bs-pullhint">اسحب الشُرّابة للأسفل أو اضغط عليها ↓</p>
          </div>

          <p className="bs-seeyou">{data.wedding.seeYou}</p>

          <div className="bs-cd" aria-live="polite">
            <div className="bs-cd-item">
              <b>{cd.d}</b>
              <span>يوم</span>
            </div>
            <div className="bs-cd-item">
              <b>{cd.h}</b>
              <span>ساعة</span>
            </div>
            <div className="bs-cd-item">
              <b>{cd.m}</b>
              <span>دقيقة</span>
            </div>
            <div className="bs-cd-item">
              <b>{cd.s}</b>
              <span>ثانية</span>
            </div>
          </div>

          <div className="bs-cal">
            <a className="bs-btn bs-btn--line" href={calUrl} target="_blank" rel="noopener noreferrer">
              ＋ أضف الموعد إلى التقويم
            </a>
          </div>
        </section>

        {/* 4. SWIPEABLE CELEBRATION CARDS */}
        <section className="bs-section" id="events">
          <p className="bs-eyebrow bs-reveal">شاركونا كل لحظة</p>
          <h2 className="bs-title bs-reveal">برنامج الاحتفالات</h2>
          <svg className="bs-orn bs-reveal" viewBox="0 0 150 18" aria-hidden="true">
            <path d="M0 9h55M95 9h55" stroke="currentColor" strokeWidth="1" />
            <path d="M75 1l8 8-8 8-8-8z" fill="none" stroke="currentColor" />
            <circle cx="75" cy="9" r="2" fill="currentColor" />
            <circle cx="61" cy="9" r="2" fill="currentColor" />
            <circle cx="89" cy="9" r="2" fill="currentColor" />
          </svg>

          <div className="bs-rail-wrap">
            <button
              type="button"
              className="bs-rail-arrow bs-rail-arrow--prev"
              disabled={activeEv <= 0}
              onClick={() => scrollRailTo(evRailRef, Math.max(0, activeEv - 1), setActiveEv)}
              aria-label="الفعالية السابقة"
            >
              ›
            </button>
            <div
              ref={evRailRef}
              className={`bs-rail ${draggingRail === 'events' ? 'is-dragging' : ''}`}
              onScroll={() => handleRailScroll(evRailRef, setActiveEv)}
              onMouseDown={(e) => onRailMouseDown('events', evRailRef, e)}
              onMouseMove={onRailMouseMove}
              onMouseUp={onRailMouseUp}
              onMouseLeave={onRailMouseUp}
            >
              {data.events.map((ev, idx) => (
                <article
                  key={ev.name}
                  className={`bs-ev ${idx !== activeEv ? 'is-dim' : ''}`}
                  onClick={() => {
                    if (!railDragRef.current.moved) scrollRailTo(evRailRef, idx, setActiveEv);
                  }}
                >
                  <div className="bs-ev-top" style={{ background: ev.colors[0] }}>
                    <div className="bs-ev-ic">
                      <EventIcon type={ev.icon} />
                    </div>
                  </div>
                  <div className="bs-ev-body">
                    <h3>{ev.name}</h3>
                    <p className="bs-ev-when">
                      {ev.date} · {ev.time}
                    </p>
                    <p className="bs-ev-where">{ev.place}</p>
                    <span className="bs-dress">
                      <i style={{ background: ev.colors[1] || ev.colors[0] }} />
                      <span>
                        <small>طابع الملابس</small>
                        <b>{ev.dress}</b>
                      </span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
            <button
              type="button"
              className="bs-rail-arrow bs-rail-arrow--next"
              disabled={activeEv >= data.events.length - 1}
              onClick={() => scrollRailTo(evRailRef, Math.min(data.events.length - 1, activeEv + 1), setActiveEv)}
              aria-label="الفعالية التالية"
            >
              ‹
            </button>
          </div>

          <div className="bs-dots">
            {data.events.map((ev, i) => (
              <button
                key={ev.name}
                type="button"
                className={i === activeEv ? 'is-on' : ''}
                onClick={() => scrollRailTo(evRailRef, i, setActiveEv)}
                aria-label={ev.name}
              />
            ))}
          </div>
          <p className="bs-swipe-lbl">اسحب أو اضغط على الأسهم لاستعراض جميع الفعاليات</p>
        </section>

        {/* 5. OUR STORY ARCH FRAMES */}
        <section className="bs-section" id="story">
          <p className="bs-eyebrow bs-reveal">كيف بدأت الحكاية</p>
          <h2 className="bs-title bs-reveal">حكايتنا</h2>
          <div className="bs-rail-wrap">
            <button
              type="button"
              className="bs-rail-arrow bs-rail-arrow--prev"
              disabled={activeSt <= 0}
              onClick={() => scrollRailTo(stRailRef, Math.max(0, activeSt - 1), setActiveSt)}
              aria-label="الصورة السابقة"
            >
              ›
            </button>
            <div
              ref={stRailRef}
              className={`bs-rail bs-rail--story ${draggingRail === 'story' ? 'is-dragging' : ''}`}
              onScroll={() => handleRailScroll(stRailRef, setActiveSt)}
              onMouseDown={(e) => onRailMouseDown('story', stRailRef, e)}
              onMouseMove={onRailMouseMove}
              onMouseUp={onRailMouseUp}
              onMouseLeave={onRailMouseUp}
            >
              {data.story.map((item, idx) => (
                <figure
                  key={item.caption}
                  className={`bs-st ${idx !== activeSt ? 'is-dim' : ''}`}
                  onClick={() => {
                    if (!railDragRef.current.moved) scrollRailTo(stRailRef, idx, setActiveSt);
                  }}
                >
                  <div className="bs-st-ph" style={{ backgroundImage: `url("${item.photo}")` }} />
                  <p>{item.caption}</p>
                  <small>{item.when}</small>
                </figure>
              ))}
            </div>
            <button
              type="button"
              className="bs-rail-arrow bs-rail-arrow--next"
              disabled={activeSt >= data.story.length - 1}
              onClick={() => scrollRailTo(stRailRef, Math.min(data.story.length - 1, activeSt + 1), setActiveSt)}
              aria-label="الصورة التالية"
            >
              ‹
            </button>
          </div>
          <div className="bs-dots">
            {data.story.map((item, i) => (
              <button
                key={item.caption}
                type="button"
                className={i === activeSt ? 'is-on' : ''}
                onClick={() => scrollRailTo(stRailRef, i, setActiveSt)}
                aria-label={item.caption}
              />
            ))}
          </div>
        </section>

        {/* 6. GRAND RECEPTION SHOWCASE CARD */}
        <section className="bs-section" id="reception">
          <div className="bs-rec bs-reveal">
            <p className="bs-eyebrow">تتشرفون بحضور</p>
            <h3>{data.reception.title}</h3>
            <svg
              className="bs-rec-icon"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M14 10h14l-1 15a6 6 0 0 1-12 0zM36 10h14l-1 15a6 6 0 0 1-12 0zM21 31v19M43 31v19M15 52h12M37 52h12" />
              <path d="M30 8l2-4M34 8l-2-4" strokeLinecap="round" />
            </svg>
            <p className="bs-rec-date">{data.reception.when}</p>
            <p className="bs-rec-where">{data.reception.where}</p>
            <span className="bs-rec-code">طابع الملابس: {data.reception.dress}</span>
          </div>
        </section>

        {/* 7. ANIMATED ROUTE MAP & LOCATION */}
        <section className="bs-section" id="reach">
          <p className="bs-eyebrow bs-reveal">الموقع</p>
          <h2 className="bs-title bs-reveal">عنوان الحفل</h2>
          <div className="bs-map bs-reveal">
            <svg viewBox="0 0 380 220" aria-hidden="true">
              <rect width="380" height="220" fill="var(--bs-paper)" />
              <path
                d="M0 150 C70 130 110 170 190 150 S320 120 380 140"
                stroke="color-mix(in srgb,var(--bs-gold) 35%,transparent)"
                strokeWidth="14"
                fill="none"
              />
              <path
                d="M60 0 C80 60 40 120 90 220"
                stroke="color-mix(in srgb,var(--bs-muted) 22%,transparent)"
                strokeWidth="9"
                fill="none"
              />
              <path
                d="M250 0 C230 70 300 110 280 220"
                stroke="color-mix(in srgb,var(--bs-muted) 22%,transparent)"
                strokeWidth="9"
                fill="none"
              />
              <ellipse cx="300" cy="70" rx="46" ry="26" fill="color-mix(in srgb,var(--bs-accent) 12%,transparent)" />
              <circle cx="40" cy="176" r="7" fill="var(--bs-muted)" />
              <path
                className="bs-map-route"
                d="M40 176 C110 190 130 110 190 120 S270 90 300 70"
                stroke="var(--bs-accent)"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <g className="bs-map-pin">
                <path
                  d="M300 70c-11 0-18-8-18-17a18 18 0 0 1 36 0c0 9-7 17-18 17z"
                  transform="translate(0 -6)"
                  fill="var(--bs-accent)"
                />
                <circle cx="300" cy="47" r="6" fill="var(--bs-paper)" />
              </g>
            </svg>
            <div className="bs-venue">
              <h3>{data.venue.name}</h3>
              <p>{data.venue.address}</p>
              <div className="bs-acts">
                <a className="bs-btn bs-btn--fill" href={mapUrl} target="_blank" rel="noopener noreferrer">
                  افتح الاتجاهات
                </a>
                <button className="bs-btn bs-btn--line" type="button" onClick={handleCopyAddress}>
                  {copiedAddr ? 'تم النسخ ✓' : 'نسخ العنوان'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 8. RSVP (WISAL FORM + WHATSAPP) */}
        <section className="bs-section" id="rsvp">
          <p className="bs-eyebrow bs-reveal">يسعدنا ردّكم الكريم</p>
          <h2 className="bs-title bs-reveal">هل ستشاركوننا الفرحة؟</h2>

          <div className="bs-rsvp-box bs-reveal">
            {rsvpSent ? (
              <div style={{ padding: '12px 6px' }}>
                <h3 style={{ fontFamily: 'var(--bs-display)', fontSize: '28px', color: 'var(--bs-accent)', margin: '0 0 6px' }}>
                  شكراً لكم 🤍
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--bs-muted)', margin: '0 0 14px' }}>
                  تم تسجيل ردكم بنجاح في قائمة ضيوف {data.groom.name} و{data.bride.name}.
                </p>
                <button
                  type="button"
                  className="bs-btn bs-btn--line"
                  onClick={() => setRsvpSent(false)}
                >
                  تعديل الرد
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit}>
                <input
                  type="text"
                  className="bs-rsvp-input"
                  placeholder="الاسم الكريم"
                  value={rsvpName}
                  onChange={(e) => {
                    setRsvpName(e.target.value);
                    setRsvpError('');
                  }}
                />
                <div className="bs-rsvp-pills">
                  <button
                    type="button"
                    className={`bs-rsvp-pill ${rsvpAttending === 'yes' ? 'is-active' : ''}`}
                    onClick={() => setRsvpAttending('yes')}
                  >
                    🤍 سأحضر بإذن الله
                  </button>
                  <button
                    type="button"
                    className={`bs-rsvp-pill ${rsvpAttending === 'no' ? 'is-active' : ''}`}
                    onClick={() => setRsvpAttending('no')}
                  >
                    أعتذر عن الحضور
                  </button>
                </div>
                {rsvpAttending === 'yes' && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', padding: '0 4px' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 700 }}>عدد الحضور:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setRsvpGuests((g) => Math.max(1, g - 1))}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--bs-gold)' }}
                      >
                        −
                      </button>
                      <strong style={{ minWidth: '22px' }}>{toAr(rsvpGuests)}</strong>
                      <button
                        type="button"
                        onClick={() => setRsvpGuests((g) => Math.min(15, g + 1))}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--bs-gold)' }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
                <textarea
                  rows={2}
                  className="bs-rsvp-input"
                  placeholder="كلمة تهنئة للعروسين (اختياري)..."
                  value={rsvpMsg}
                  onChange={(e) => setRsvpMsg(e.target.value)}
                />
                {rsvpError && (
                  <p style={{ color: '#c2412d', fontSize: '13px', fontWeight: 700, margin: '8px 0 0' }}>
                    {rsvpError}
                  </p>
                )}
                <div className="bs-acts" style={{ marginTop: '14px' }}>
                  <button type="submit" className="bs-btn bs-btn--fill" style={{ flex: 1 }} disabled={rsvpSending}>
                    {rsvpSending ? 'جارٍ الإرسال...' : 'تأكيد الحضور'}
                  </button>
                  <a className="bs-btn bs-btn--line" href={waRsvpUrl} target="_blank" rel="noopener noreferrer">
                    عبر واتساب
                  </a>
                </div>
              </form>
            )}
          </div>

          <p className="bs-closing bs-reveal">{data.closing}</p>
          <p className="bs-fam bs-reveal">{data.families}</p>
          <p className="bs-made">
            صُممت عبر <Link to="/demos">منصة وِصال للدعوات الرقمية</Link>
          </p>
        </section>
      </main>

      {/* FLOATING MUSIC TOGGLE */}
      <audio ref={audioRef} src={data.music} loop preload="none" />
      <button
        type="button"
        className={`bs-music ${isMusicOn ? 'is-on' : ''}`}
        onClick={toggleMusic}
        aria-label={isMusicOn ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </svg>
      </button>
    </div>
  );
}
