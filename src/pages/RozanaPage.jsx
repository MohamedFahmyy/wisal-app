import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { submitRsvp } from '../utils/api';
import { saveGuestResponse, getGuestResponsesByInvitation } from '../utils/guestStorage';
import { trackPageView } from '../utils/analytics';
import '../styles/rozana.css';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicDigits(value) {
  return String(value).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

function padArabic(n) {
  return toArabicDigits(String(Math.max(0, n)).padStart(2, '0'));
}

const ROZANA_DATA = {
  invitationId: 'inv_rozana',
  slug: 'rozana',
  groom: 'طارق',
  bride: 'نور',
  dateIso: '2027-01-28T19:00:00+02:00',
  dateText: 'يوم الخميس، ٢٨ يناير ٢٠٢٧',
  shortDateText: 'الخميس ٢٨ يناير ٢٠٢٧',
  calMonthYear: 'يناير ٢٠٢٧',
  calWeekday: 'الخميس',
  calDay: '٢٨',
  timeText: 'يبدأ الحفل الساعة ٧:٠٠ مساءً',
  calTimeText: 'يبدأ الحفل ٧:٠٠ مساءً',
  rsvpDeadline: 'يرجى التأكيد قبل ٢٠ يناير ٢٠٢٧',
  heroSub: 'وهنا تبدأ الحكاية',
  verse:
    'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
  verseSub: 'لليلةٍ انتظرناها، ولحكايةٍ نبدأها، يسعدنا أن تشاركونا فرحتنا',
  groomFamilies: ['آل شريف المنصوري', 'آل عبد الرحمن الشهابي'],
  brideFamilies: ['آل حسام الدين فؤاد', 'آل طاهر السعدني'],
  invitationLine: 'يتشرفان بدعوتكم لحفل زفاف ابنيهما',
  invitationDua: 'بارك الله لهما وبارك عليهما وجمع بينهما في خير',
  venueName: 'قاعة روزنة جاردن — قصر الياسمين',
  venueAddr: 'القاهرة الجديدة، مصر',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9+%D8%A7%D9%84%D8%AC%D8%AF%D9%8A%D8%AF%D8%A9+%D9%85%D8%B5%D8%B1',
  program: [
    { time: '٧:٠٠ مساءً', title: 'عقد القران (رجال فقط)' },
    { time: '٧:٣٠ مساءً', title: 'استقبال الضيوف والترحيب' },
    { time: '٨:٣٠ مساءً', title: 'وجبة العشاء والضيافة' },
    { time: '٩:٣٠ مساءً', title: 'زفة العروسين' },
    { time: '١١:٠٠ مساءً', title: 'تقطيع التورتة والاحتفال' }
  ],
  notes: [
    'الحضور في الموعد المحدد لبدء المراسم',
    'الامتناع عن التصوير حفاظاً على خصوصية الحفل',
    'رفقة الأطفال مع ذويهم طوال الأمسية',
    'الالتزام بتعليمات فريق التنظيم'
  ],
  closingNote: 'شرّفتمونا بحضوركم وبهجتكم',
  hashtag: '#طارق_ونور',
  musicSrc: '/audio/sage-garden.mp3',
  wisalWhatsapp:
    'https://wa.me/201112194828?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%88%D9%90%D8%B5%D8%A7%D9%84%D8%8C%20%D8%A3%D9%88%D8%AF%20%D8%AA%D8%B5%D9%85%D9%8A%D9%85%20%D8%AF%D8%B9%D9%88%D8%A9%20%D8%B1%D9%82%D9%85%D9%8A%D8%A9%20%D9%85%D9%85%D8%A7%D8%AB%D9%84%D8%A9%20%D9%84%D9%82%D8%A7%D9%84%D8%A8%20%D8%B1%D9%88%D8%B2%D9%86%D8%A9'
};

export default function RozanaPage() {
  const [searchParams] = useSearchParams();
  const guestNameParam = (searchParams.get('to') || searchParams.get('name') || '').trim();
  const isDirectWish = searchParams.get('wish') === '1';
  const autoOpenParam = searchParams.get('autoopen') === '1';

  // Gate & reveal states
  const [gatePhase, setGatePhase] = useState('sealed'); // 'sealed' | 'unsealing' | 'open' | 'gone'
  const [heroRevealed, setHeroRevealed] = useState({
    groom: false,
    amp: false,
    bride: false,
    rule: false,
    tag: false,
    scroll: false
  });
  const [showScrollCue, setShowScrollCue] = useState(true);
  const [floatingPetals, setFloatingPetals] = useState([]);

  // Music states
  const audioRef = useRef(null);
  const userPausedRef = useRef(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Scratch-to-reveal dust canvas refs & states
  const wipeBoxRef = useRef(null);
  const wipeCanvasRef = useRef(null);
  const wipeStateRef = useRef({
    w: 0,
    h: 0,
    painted: false,
    cleared: false,
    wiping: false,
    cells: null
  });
  const [wipeStatus, setWipeStatus] = useState('idle'); // 'idle' | 'wiping' | 'clear'

  // Countdown state
  const [countdown, setCountdown] = useState({
    days: '٠٠',
    hours: '٠٠',
    mins: '٠٠',
    secs: '٠٠',
    arrived: false
  });

  // RSVP state
  const nameInputRef = useRef(null);
  const [rsvpName, setRsvpName] = useState(guestNameParam);
  const [rsvpAttending, setRsvpAttending] = useState('yes'); // 'yes' | 'no' | 'maybe'
  const [companions, setCompanions] = useState(0);
  const [bumpCount, setBumpCount] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [nameInvalid, setNameInvalid] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(null);
  const [burstPetals, setBurstPetals] = useState([]);

  // Wishes wall state
  const [wishes, setWishes] = useState([]);

  // Sync page title & analytics
  useEffect(() => {
    document.title = `دعوة زفاف ${ROZANA_DATA.groom} & ${ROZANA_DATA.bride} | وِصال`;
    trackPageView('/invite/rozana');

    // Load saved wishes for inv_rozana
    const stored = getGuestResponsesByInvitation(ROZANA_DATA.invitationId) || [];
    const savedWishes = stored
      .filter((r) => r.message && r.message.trim())
      .map((r) => ({
        id: r.id || `${r.name}_${r.createdAt}`,
        name: r.name,
        text: r.message.replace(/^\[رد مبدئي: ربما\]\s*/, '').trim()
      }))
      .filter((w) => w.text.length > 0);
    setWishes(savedWishes);
  }, []);

  // Audio playback helper
  const playMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return;
    audio.volume = 0.65;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => setIsMusicPlaying(true)).catch(() => setIsMusicPlaying(false));
    }
  }, []);

  const toggleMusic = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      playMusic();
    } else {
      userPausedRef.current = true;
      audio.pause();
      setIsMusicPlaying(false);
    }
  };

  // Start ambient falling petals
  const spawnAmbientPetals = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const glyphs = ['❀', '✿', '❁'];
    const colors = ['#d9b2a5', '#c9967f', '#e6cdb8', '#b7a06b'];
    const items = Array.from({ length: 16 }, (_, i) => ({
      id: i,
      glyph: glyphs[i % glyphs.length],
      color: colors[i % colors.length],
      left: `${Math.random() * 100}%`,
      fontSize: `${9 + Math.random() * 14}px`,
      duration: `${7.5 + Math.random() * 7}s`,
      delay: `${Math.random() * 6}s`
    }));
    setFloatingPetals(items);
  }, []);

  // Staggered Hero Reveal
  const triggerHeroReveal = useCallback(() => {
    const schedule = [
      ['groom', 260],
      ['amp', 440],
      ['bride', 580],
      ['rule', 780],
      ['tag', 960],
      ['scroll', 1200]
    ];
    schedule.forEach(([key, delay]) => {
      window.setTimeout(() => {
        setHeroRevealed((prev) => ({ ...prev, [key]: true }));
      }, delay);
    });
  }, []);

  // Open Gate Interaction
  const handleOpenGate = useCallback(() => {
    if (gatePhase !== 'sealed') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    playMusic();

    if (prefersReduced) {
      setGatePhase('gone');
      triggerHeroReveal();
      return;
    }

    setGatePhase('unsealing');
    window.setTimeout(() => {
      setGatePhase('open');
      window.scrollTo(0, 0);
      triggerHeroReveal();
      spawnAmbientPetals();
    }, 360);

    window.setTimeout(() => {
      setGatePhase('gone');
    }, 1550);
  }, [gatePhase, playMusic, triggerHeroReveal, spawnAmbientPetals]);

  // Handle ?autoopen=1 or ?wish=1#rsvp
  useEffect(() => {
    if (isDirectWish) {
      setGatePhase('gone');
      triggerHeroReveal();
      const t = window.setTimeout(() => {
        const el = document.getElementById('rsvp');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
      return () => window.clearTimeout(t);
    }
    if (autoOpenParam) {
      const t = window.setTimeout(() => handleOpenGate(), 550);
      return () => window.clearTimeout(t);
    }
  }, [isDirectWish, autoOpenParam, handleOpenGate, triggerHeroReveal]);

  // Hide mobile floating scroll cue after scrolling
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 24) {
        setShowScrollCue(false);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll Reveal Observer for Torn Sheets
  useEffect(() => {
    const els = document.querySelectorAll('.rz-creveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // Live Countdown Timer
  useEffect(() => {
    const target = new Date(ROZANA_DATA.dateIso).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown({ days: '٠٠', hours: '٠٠', mins: '٠٠', secs: '٠٠', arrived: true });
        return;
      }
      setCountdown({
        days: padArabic(Math.floor(diff / 86400000)),
        hours: padArabic(Math.floor((diff % 86400000) / 3600000)),
        mins: padArabic(Math.floor((diff % 3600000) / 60000)),
        secs: padArabic(Math.floor((diff % 60000) / 1000)),
        arrived: false
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Dust Scratch-to-Reveal Date Canvas Setup
  useEffect(() => {
    const box = wipeBoxRef.current;
    const cv = wipeCanvasRef.current;
    if (!box || !cv || !cv.getContext) return;

    const ctx = cv.getContext('2d');
    const GRID = 12;
    const RADIUS = 26;
    const st = wipeStateRef.current;

    const paintDust = () => {
      const rect = box.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      st.w = rect.width;
      st.h = rect.height;
      cv.width = Math.round(st.w * dpr);
      cv.height = Math.round(st.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, st.w, st.h);

      // Base warm parchment dust layer
      ctx.fillStyle = '#ece5d4';
      ctx.fillRect(0, 0, st.w, st.h);

      // Soft watercolor paper clouds
      for (let i = 0; i < 72; i += 1) {
        const x = Math.random() * st.w;
        const y = Math.random() * st.h;
        const r = 14 + Math.random() * 50;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const light = Math.random() > 0.3;
        g.addColorStop(0, light ? 'rgba(255,253,247,0.55)' : 'rgba(196,183,159,0.16)');
        g.addColorStop(1, light ? 'rgba(255,253,247,0)' : 'rgba(196,183,159,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fine paper grain speckles
      for (let i = 0; i < 640; i += 1) {
        ctx.fillStyle =
          Math.random() > 0.42 ? 'rgba(255,255,252,0.32)' : 'rgba(150,138,116,0.11)';
        ctx.fillRect(Math.random() * st.w, Math.random() * st.h, 1.1, 1.1);
      }

      // Subtle antique gold dust flecks
      for (let i = 0; i < 32; i += 1) {
        ctx.fillStyle = 'rgba(183,160,107,0.46)';
        ctx.beginPath();
        ctx.arc(Math.random() * st.w, Math.random() * st.h, 0.7 + Math.random() * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      const vg = ctx.createLinearGradient(0, 0, 0, st.h);
      vg.addColorStop(0, 'rgba(168,154,128,0.18)');
      vg.addColorStop(0.5, 'rgba(168,154,128,0)');
      vg.addColorStop(1, 'rgba(168,154,128,0.16)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, st.w, st.h);

      ctx.strokeStyle = 'rgba(150,73,47,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, st.w - 1, st.h - 1);

      st.cells = new Uint8Array(GRID * GRID);
      st.painted = true;
      return true;
    };

    const eraseAt = (x, y) => {
      ctx.globalCompositeOperation = 'destination-out';
      const g = ctx.createRadialGradient(x, y, 0, x, y, RADIUS);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.65, 'rgba(0,0,0,0.92)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, RADIUS, 0, Math.PI * 2);
      ctx.fill();

      if (!st.cells) return;
      const cw = st.w / GRID;
      const ch = st.h / GRID;
      const c0 = Math.max(0, Math.floor((x - RADIUS) / cw));
      const c1 = Math.min(GRID - 1, Math.floor((x + RADIUS) / cw));
      const r0 = Math.max(0, Math.floor((y - RADIUS) / ch));
      const r1 = Math.min(GRID - 1, Math.floor((y + RADIUS) / ch));
      for (let cy = r0; cy <= r1; cy += 1) {
        for (let cx = c0; cx <= c1; cx += 1) {
          st.cells[cy * GRID + cx] = 1;
        }
      }
    };

    const clearedRatio = () => {
      if (!st.cells) return 0;
      let count = 0;
      for (let i = 0; i < st.cells.length; i += 1) count += st.cells[i];
      return count / st.cells.length;
    };

    const pointFromEvent = (ev) => {
      const r = cv.getBoundingClientRect();
      const p = ev.touches && ev.touches.length ? ev.touches[0] : ev;
      return [p.clientX - r.left, p.clientY - r.top];
    };

    const handleMove = (ev) => {
      if (!st.painted || st.cleared) return;
      const [x, y] = pointFromEvent(ev);
      if (x < -RADIUS || y < -RADIUS || x > st.w + RADIUS || y > st.h + RADIUS) return;
      if (!st.wiping) {
        st.wiping = true;
        setWipeStatus('wiping');
      }
      if (ev.cancelable && ev.type === 'touchmove') ev.preventDefault();
      eraseAt(x, y);
      if (clearedRatio() >= 0.32) {
        st.cleared = true;
        setWipeStatus('clear');
      }
    };

    const onPointerMove = (e) => {
      if (e.buttons || e.pointerType === 'touch') handleMove(e);
    };

    cv.addEventListener('pointerdown', handleMove);
    cv.addEventListener('pointermove', onPointerMove);
    cv.addEventListener('touchstart', handleMove, { passive: true });
    cv.addEventListener('touchmove', handleMove, { passive: false });
    cv.addEventListener('click', handleMove);

    let tries = 10;
    const tryPaint = () => {
      if (st.painted || st.cleared) return;
      if (!paintDust() && tries > 0) {
        tries -= 1;
        window.setTimeout(tryPaint, 250);
      }
    };
    tryPaint();

    const onResize = () => {
      if (st.cleared || st.wiping) return;
      st.painted = false;
      paintDust();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cv.removeEventListener('pointerdown', handleMove);
      cv.removeEventListener('pointermove', onPointerMove);
      cv.removeEventListener('touchstart', handleMove);
      cv.removeEventListener('touchmove', handleMove);
      cv.removeEventListener('click', handleMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Google Calendar link
  const googleCalUrl = useMemo(() => {
    const title = `دعوة زفاف ${ROZANA_DATA.groom} & ${ROZANA_DATA.bride}`;
    const location = `${ROZANA_DATA.venueName}، ${ROZANA_DATA.venueAddr}`;
    return (
      'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      `&text=${encodeURIComponent(title)}` +
      '&dates=20270128T190000%2F20270129T010000&ctz=Africa%2FCairo' +
      `&location=${encodeURIComponent(location)}` +
      `&details=${encodeURIComponent('نتشرّف بدعوتكم لحضور حفل الزفاف — منصة وِصال')}`
    );
  }, []);

  // Download Apple/iPhone .ics calendar file
  const handleDownloadIcs = (e) => {
    e.preventDefault();
    const esc = (v) =>
      String(v || '')
        .replace(/\\/g, '\\\\')
        .replace(/\r?\n/g, '\\n')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;');
    const p2 = (n) => String(n).padStart(2, '0');
    const start = new Date(ROZANA_DATA.dateIso);
    const end = new Date(start.getTime() + 6 * 60 * 60 * 1000);
    const utcDate = (d) =>
      `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}T${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}00Z`;

    const title = `دعوة زفاف ${ROZANA_DATA.groom} & ${ROZANA_DATA.bride}`;
    const location = `${ROZANA_DATA.venueName} - ${ROZANA_DATA.venueAddr}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wisal Digital Invitations//Rozana//AR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:wisal-rozana-20270128@wisal.app',
      `DTSTAMP:${utcDate(new Date())}`,
      `DTSTART:${utcDate(start)}`,
      `DTEND:${utcDate(end)}`,
      `SUMMARY:${esc(title)}`,
      `LOCATION:${esc(location)}`,
      `DESCRIPTION:${esc('نتشرّف بدعوتكم لحضور حفل الزفاف')}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-tariq-nour-wisal.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  // Companion counter with bump animation
  const adjustCompanions = (delta) => {
    setCompanions((prev) => {
      const next = Math.max(0, Math.min(19, prev + delta));
      return next;
    });
    setBumpCount(false);
    requestAnimationFrame(() => setBumpCount(true));
  };

  // Trigger celebratory petals on RSVP
  const spawnRsvpPetals = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const glyphs = ['❀', '✿', '❁'];
    const colors = ['#d9b2a5', '#c9967f', '#e6cdb8', '#b7a06b'];
    const batch = Array.from({ length: 18 }, (_, i) => ({
      id: `${Date.now()}_${i}`,
      glyph: glyphs[i % 3],
      color: colors[i % 4],
      left: `${Math.random() * 100}%`,
      fontSize: `${10 + Math.random() * 14}px`,
      duration: `${4.5 + Math.random() * 4.5}s`,
      delay: `${Math.random() * 1.1}s`
    }));
    setBurstPetals(batch);
    window.setTimeout(() => setBurstPetals([]), 10000);
  };

  // RSVP Form Submit
  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    setRsvpError('');

    const cleanName = rsvpName.trim();
    const cleanMsg = rsvpMessage.trim();

    if (!cleanName) {
      setNameInvalid(true);
      setRsvpError('من فضلك اكتب اسمك الكريم.');
      if (nameInputRef.current) nameInputRef.current.focus();
      return;
    }
    if (cleanName.length > 80) {
      setRsvpError('الاسم يجب ألا يزيد عن ٨٠ حرفاً.');
      return;
    }
    if (cleanMsg.length > 300) {
      setRsvpError('الرسالة يجب ألا تزيد عن ٣٠٠ حرف.');
      return;
    }

    setIsSubmitting(true);

    const apiAttending = rsvpAttending === 'no' ? 'no' : 'yes';
    const totalGuests = rsvpAttending === 'no' ? 1 : companions + 1;
    const storedMsg =
      rsvpAttending === 'maybe'
        ? `[رد مبدئي: ربما] ${cleanMsg}`.trim()
        : cleanMsg;

    try {
      // 1. Try Wisal Backend API
      try {
        await submitRsvp({
          invitationId: ROZANA_DATA.invitationId,
          name: cleanName,
          attending: apiAttending,
          guests: totalGuests,
          message: storedMsg
        });
      } catch (apiErr) {
        // If backend doesn't yet have inv_rozana seeded (404) or is unreachable locally, still save locally so guest UX succeeds cleanly
        console.warn('[Rozana RSVP] Backend notice:', apiErr?.message);
      }

      // 2. Always persist to Wisal local guest storage for Guest Dashboard & live wishes wall
      saveGuestResponse({
        name: cleanName,
        attending: apiAttending,
        guests: rsvpAttending === 'no' ? 0 : totalGuests,
        message: storedMsg,
        invitationId: ROZANA_DATA.invitationId,
        slug: ROZANA_DATA.slug
      });

      // Build confirmation summary
      const isNo = rsvpAttending === 'no';
      const companionsText =
        companions === 1
          ? 'مرافق'
          : companions === 2
            ? 'مرافقَين'
            : companions <= 10
              ? 'مرافقين'
              : 'مرافقاً';

      const meta = isNo
        ? 'وصلنا ردّكم، ونتمنى لكم كل الخير.'
        : rsvpAttending === 'maybe'
          ? 'سجّلنا ردّكم «ربما»، وسنكون سعداء بتأكيدكم لاحقاً.'
          : companions > 0
            ? `حضوركم مع ${toArabicDigits(companions)} ${companionsText} مسجّل لدينا.`
            : 'حضوركم مسجّل لدينا.';

      setRsvpDone({
        title: isNo ? 'نأسف لغيابكم' : 'شكراً لكم',
        name: cleanName,
        meta,
        line: rsvpAttending === 'yes' ? 'إن شاء الله حاضرون 🤍' : ''
      });

      // Immediately show wish in Wishes Wall
      if (cleanMsg) {
        setWishes((prev) => [
          { id: `w_${Date.now()}`, name: cleanName, text: cleanMsg },
          ...prev
        ]);
      }

      if (!isNo) {
        spawnRsvpPetals();
      }
    } catch (err) {
      setRsvpError(err?.message || 'تعذّر إرسال الرد، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`rz-root ${gatePhase === 'sealed' || gatePhase === 'unsealing' ? 'is-locked' : ''}`} dir="rtl">
      {/* Ambient Floating Petals */}
      <div className="rz-petals" aria-hidden="true">
        {floatingPetals.map((p) => (
          <span
            key={p.id}
            className="rz-petal"
            style={{
              left: p.left,
              color: p.color,
              fontSize: p.fontSize,
              animationDuration: p.duration,
              animationDelay: p.delay
            }}
          >
            {p.glyph}
          </span>
        ))}
      </div>

      {/* =================================================================
          OPENING GATE (Terracotta Wax Seal & Torn Handmade Paper Curtain)
          ================================================================= */}
      {gatePhase !== 'gone' && (
        <div
          className={`rz-gate ${gatePhase === 'unsealing' ? 'is-unsealing' : ''} ${gatePhase === 'open' ? 'is-open is-gone' : ''}`}
          onClick={handleOpenGate}
          role="dialog"
          aria-modal="true"
          aria-label="افتح دعوة الزفاف"
        >
          <div className="rz-gate-stage">
            <div className="rz-gate-underlay" aria-hidden="true" />
            <div className="rz-gate-half rz-gate-half--top" aria-hidden="true" />
            <div className="rz-gate-half rz-gate-half--bottom" aria-hidden="true" />
            <div className="rz-gate-frame" aria-hidden="true" />

            <img
              className="rz-gate-sprig rz-gate-sprig--tl"
              src="/templates/rozana/sprig.svg"
              alt=""
              aria-hidden="true"
            />
            <img
              className="rz-gate-sprig rz-gate-sprig--br"
              src="/templates/rozana/sprig.svg"
              alt=""
              aria-hidden="true"
            />

            <div className="rz-cover">
              <div className="rz-cover-top">
                <p className="rz-cover-kick">دعوة زفاف</p>
                <div className="rz-rule rz-rule--cover" aria-hidden="true">
                  <span />
                  <i />
                  <span />
                </div>
                <p className="rz-cover-poem">خُتِمَت بالشمعِ… وتُفتَحُ بالفرَح</p>
              </div>

              <div className="rz-seal-stage">
                <span className="rz-cover-halo" aria-hidden="true" />
                <span className="rz-cover-halo rz-cover-halo--2" aria-hidden="true" />
                <button
                  type="button"
                  className="rz-seal-trigger"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenGate();
                  }}
                  aria-label="اضغط على الختم لفتح الدعوة"
                >
                  <img
                    className="rz-seal-img"
                    src="/templates/rozana/wax-seal.jpg"
                    alt="ختم الشمع"
                  />
                </button>
              </div>

              <div className="rz-cover-bottom">
                <p className="rz-cover-names">
                  {ROZANA_DATA.groom} &amp; {ROZANA_DATA.bride}
                </p>
                <button
                  type="button"
                  className={`rz-cover-btn ${gatePhase === 'unsealing' ? 'is-loading' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenGate();
                  }}
                >
                  {gatePhase === 'unsealing' ? (
                    <>
                      <span>لحظة… يُفكّ الختم</span>
                      <span className="rz-cover-bar" aria-hidden="true">
                        <span />
                      </span>
                    </>
                  ) : (
                    <span>اضغط على الختم</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          MAIN INVITATION CONTENT
          ================================================================= */}
      <main>
        {/* 1. HERO SECTION */}
        <section className="rz-hero" id="hero">
          <div className="rz-hero-art" aria-hidden="true" />

          <div className="rz-hero-text">
            {guestNameParam && (
              <div className={`rz-hero-guest rz-reveal ${heroRevealed.groom ? 'is-in' : ''}`}>
                دعوة خاصة إلى: {guestNameParam}
              </div>
            )}
            <h1 className={`rz-hero-name rz-reveal ${heroRevealed.groom ? 'is-in' : ''}`}>
              {ROZANA_DATA.groom}
            </h1>
            <div
              className={`rz-hero-amp rz-reveal ${heroRevealed.amp ? 'is-in' : ''}`}
              aria-hidden="true"
            >
              &amp;
            </div>
            <h1 className={`rz-hero-name rz-reveal ${heroRevealed.bride ? 'is-in' : ''}`}>
              {ROZANA_DATA.bride}
            </h1>
            <div
              className={`rz-rule rz-rule--hero rz-reveal ${heroRevealed.rule ? 'is-in' : ''}`}
              aria-hidden="true"
            >
              <span />
              <i />
              <span />
            </div>
            <p className={`rz-hero-tag rz-reveal ${heroRevealed.tag ? 'is-in' : ''}`}>
              {ROZANA_DATA.heroSub}
            </p>
          </div>

          <img
            className="rz-hero-sprig"
            src="/templates/rozana/sprig.svg"
            alt=""
            aria-hidden="true"
          />

          <a
            className={`rz-hero-scroll rz-reveal ${heroRevealed.scroll ? 'is-in' : ''}`}
            href="#firstSheet"
            aria-label="التمرير للأسفل"
          >
            <span>مرّر للأسفل</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>
        </section>

        {/* 2. TORN HANDMADE PAPER SHEETS */}
        <article className="rz-wrap">
          {/* Sheet 1: Wedding Date with Dust Scratch-to-Reveal */}
          <section className="rz-sheet rz-creveal" id="firstSheet">
            <img
              className="rz-sheet-sprig"
              src="/templates/rozana/sprig.svg"
              alt=""
              aria-hidden="true"
            />
            <p className="rz-sheet-kick">موعد الزفاف</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>

            <div
              ref={wipeBoxRef}
              className={`rz-wipe ${wipeStatus === 'wiping' ? 'is-wiping' : ''} ${wipeStatus === 'clear' ? 'is-clear' : ''}`}
            >
              <div className="rz-wipe-under">
                <p className="rz-wipe-date">{ROZANA_DATA.dateText}</p>
                <p className="rz-wipe-time">{ROZANA_DATA.timeText}</p>
              </div>
              <canvas ref={wipeCanvasRef} className="rz-wipe-canvas" />
              <span className="rz-wipe-hint">امسحوا بإصبعكم ليظهر الموعد</span>
            </div>
          </section>

          {/* Sheet 2: Quranic Verse */}
          <section className="rz-sheet rz-creveal">
            <p className="rz-verse-text">{ROZANA_DATA.verse}</p>
            <p className="rz-verse-sub">{ROZANA_DATA.verseSub}</p>
          </section>

          {/* Sheet 3: Families Grid & Invitation */}
          <section className="rz-sheet rz-creveal">
            <div className="rz-fam-grid">
              <div className="rz-fam-col">
                <span className="rz-fam-label">عائلات العريس</span>
                {ROZANA_DATA.groomFamilies.map((f) => (
                  <p key={f} className="rz-fam-name">
                    {f}
                  </p>
                ))}
              </div>
              <div className="rz-fam-col">
                <span className="rz-fam-label">عائلات العروس</span>
                {ROZANA_DATA.brideFamilies.map((f) => (
                  <p key={f} className="rz-fam-name">
                    {f}
                  </p>
                ))}
              </div>
            </div>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            <p className="rz-invitation-text">{ROZANA_DATA.invitationLine}</p>
            <p className="rz-invitation-couple">
              {ROZANA_DATA.groom} و {ROZANA_DATA.bride}
            </p>
            <p className="rz-invitation-dua">{ROZANA_DATA.invitationDua}</p>
          </section>

          {/* Sheet 4: Clay Wax-Seal Countdown */}
          <section className="rz-sheet rz-creveal">
            <p className="rz-sheet-kick">يبدأ الزفاف بعد</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            {countdown.arrived ? (
              <p className="rz-arrived">وصل اليوم 🎉</p>
            ) : (
              <div className="rz-countdown" role="timer" aria-label="الوقت المتبقّي">
                <div className="rz-cd-cell">
                  <span className="rz-cd-num">{countdown.days}</span>
                  <span className="rz-cd-lbl">يوم</span>
                </div>
                <div className="rz-cd-cell">
                  <span className="rz-cd-num">{countdown.hours}</span>
                  <span className="rz-cd-lbl">ساعة</span>
                </div>
                <div className="rz-cd-cell">
                  <span className="rz-cd-num">{countdown.mins}</span>
                  <span className="rz-cd-lbl">دقيقة</span>
                </div>
                <div className="rz-cd-cell">
                  <span className="rz-cd-num">{countdown.secs}</span>
                  <span className="rz-cd-lbl">ثانية</span>
                </div>
              </div>
            )}
          </section>

          {/* Sheet 5: Event Program Timeline */}
          <section className="rz-sheet rz-creveal">
            <p className="rz-sheet-kick">برنامج الحفل</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            <ul className="rz-timeline">
              {ROZANA_DATA.program.map((item) => (
                <li key={item.time + item.title} className="rz-timeline-item">
                  <span className="rz-timeline-dot" aria-hidden="true" />
                  <span className="rz-timeline-time">{item.time}</span>
                  <span className="rz-timeline-title">{item.title}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Sheet 6: Venue & Map */}
          <section className="rz-sheet rz-creveal">
            <p className="rz-sheet-kick">الموقع</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            <p className="rz-when-date">{ROZANA_DATA.dateText}</p>
            <div className="rz-venue-photo">
              <img src="/templates/rozana/venue.webp" alt={ROZANA_DATA.venueName} loading="lazy" />
            </div>
            <p className="rz-venue-name">{ROZANA_DATA.venueName}</p>
            <p className="rz-venue-addr">{ROZANA_DATA.venueAddr}</p>
            <a
              className="rz-pill-btn"
              href={ROZANA_DATA.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span aria-hidden="true">⚲</span> افتح الموقع على الخريطة
            </a>
          </section>

          {/* Sheet 7: Etiquette Notes */}
          <section className="rz-sheet rz-creveal">
            <p className="rz-sheet-kick">إرشادات الحفل</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            <ul className="rz-notes-list">
              {ROZANA_DATA.notes.map((note) => (
                <li key={note} className="rz-notes-item">
                  <span className="rz-notes-mark" aria-hidden="true">
                    ❀
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>
        </article>

        {/* 3. SAVE THE DATE DESK CALENDAR */}
        <section className="rz-cal-section" dir="rtl">
          <p className="rz-cal-title">احفظ الموعد ❀</p>
          <div className="rz-cal-card">
            <div className="rz-cal-top">{ROZANA_DATA.calMonthYear}</div>
            <div className="rz-cal-body">
              <div className="rz-cal-wd">{ROZANA_DATA.calWeekday}</div>
              <div className="rz-cal-day">{ROZANA_DATA.calDay}</div>
              <div className="rz-cal-time">{ROZANA_DATA.calTimeText}</div>
            </div>
            <div className="rz-cal-foot">
              <p className="rz-cal-cap">📲 أضِف الموعد إلى تقويم هاتفك بضغطة</p>
              <div className="rz-cal-btns">
                <a href={googleCalUrl} target="_blank" rel="noopener noreferrer">
                  تقويم جوجل
                </a>
                <button type="button" onClick={handleDownloadIcs}>
                  تقويم آيفون
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. RSVP SECTION */}
        <section className="rz-rsvp-section" id="rsvp" dir="rtl" aria-labelledby="rzRsvpTitle">
          <img
            className="rz-corner"
            src="/templates/rozana/sprig.svg"
            alt=""
            aria-hidden="true"
          />
          <img
            className="rz-corner rz-corner--b"
            src="/templates/rozana/sprig.svg"
            alt=""
            aria-hidden="true"
          />

          {/* Celebratory petals burst */}
          {burstPetals.map((p) => (
            <span
              key={p.id}
              className="rz-burst-petal"
              style={{
                left: p.left,
                color: p.color,
                fontSize: p.fontSize,
                animationDuration: p.duration,
                animationDelay: p.delay
              }}
              aria-hidden="true"
            >
              {p.glyph}
            </span>
          ))}

          <header className="rz-rsvp-head">
            <p className="rz-rsvp-kick">دعوة زفاف</p>
            <h2 className="rz-rsvp-names">
              {ROZANA_DATA.groom}
              <em>&amp;</em>
              {ROZANA_DATA.bride}
            </h2>
            <p className="rz-rsvp-date">
              {ROZANA_DATA.shortDateText} · {ROZANA_DATA.venueName}
            </p>
          </header>

          <div className="rz-rsvp-card">
            <div className="rz-orn" aria-hidden="true">
              <i />
              <b>❀</b>
              <i />
            </div>

            {!rsvpDone ? (
              <>
                <div>
                  <h2 id="rzRsvpTitle">تأكيد الحضور</h2>
                  <p className="rz-rsvp-sub">
                    يسعدنا معرفة إذا كنتم ستشاركون {ROZANA_DATA.groom} و{ROZANA_DATA.bride} فرحتهما
                  </p>
                  <span className="rz-rsvp-deadline">{ROZANA_DATA.rsvpDeadline}</span>
                </div>

                <form onSubmit={handleRsvpSubmit} noValidate>
                  <div className="rz-field">
                    <label className="rz-field-lbl" htmlFor="rzRsvpName">
                      الاسم الكريم
                    </label>
                    <input
                      ref={nameInputRef}
                      id="rzRsvpName"
                      type="text"
                      maxLength={80}
                      autoComplete="name"
                      placeholder="اكتب اسمك"
                      value={rsvpName}
                      onChange={(e) => {
                        setRsvpName(e.target.value);
                        setNameInvalid(false);
                        setRsvpError('');
                      }}
                      className={`rz-input ${nameInvalid ? 'is-invalid' : ''}`}
                    />
                  </div>

                  <div className="rz-field">
                    <span className="rz-field-lbl">هل ستحضر؟</span>
                    <div className="rz-pills" role="group" aria-label="هل ستحضر؟">
                      <button
                        type="button"
                        className={`rz-pill ${rsvpAttending === 'yes' ? 'is-active' : ''}`}
                        aria-pressed={rsvpAttending === 'yes'}
                        onClick={() => {
                          setRsvpAttending('yes');
                          setRsvpError('');
                        }}
                      >
                        <span>🤍</span>نعم
                      </button>
                      <button
                        type="button"
                        className={`rz-pill ${rsvpAttending === 'no' ? 'is-active' : ''}`}
                        aria-pressed={rsvpAttending === 'no'}
                        onClick={() => {
                          setRsvpAttending('no');
                          setCompanions(0);
                          setRsvpError('');
                        }}
                      >
                        <span>🥀</span>لا
                      </button>
                      <button
                        type="button"
                        className={`rz-pill ${rsvpAttending === 'maybe' ? 'is-active' : ''}`}
                        aria-pressed={rsvpAttending === 'maybe'}
                        onClick={() => {
                          setRsvpAttending('maybe');
                          setRsvpError('');
                        }}
                      >
                        <span>🌿</span>ربما
                      </button>
                    </div>
                  </div>

                  <div className={`rz-field rz-companions ${rsvpAttending === 'no' ? 'is-off' : ''}`}>
                    <span className="rz-field-lbl">
                      عدد المرافقين <small>(عدا حضورك — ٠ إن كنت وحدك)</small>
                    </span>
                    <div className="rz-step">
                      <button
                        type="button"
                        aria-label="إنقاص"
                        disabled={companions <= 0}
                        onClick={() => adjustCompanions(-1)}
                      >
                        −
                      </button>
                      <output
                        className={bumpCount ? 'is-bump' : ''}
                        aria-live="polite"
                        onAnimationEnd={() => setBumpCount(false)}
                      >
                        {toArabicDigits(companions)}
                      </output>
                      <button
                        type="button"
                        aria-label="زيادة"
                        onClick={() => adjustCompanions(1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rz-field">
                    <label className="rz-field-lbl" htmlFor="rzRsvpMessage">
                      كلمة للعروسين 💌{' '}
                      <span className="rz-char-count">
                        {toArabicDigits(rsvpMessage.length)} / {toArabicDigits(300)}
                      </span>
                    </label>
                    <textarea
                      id="rzRsvpMessage"
                      rows={3}
                      maxLength={300}
                      placeholder="اكتب تهنئتك للعروسين..."
                      value={rsvpMessage}
                      onChange={(e) => {
                        setRsvpMessage(e.target.value);
                        setRsvpError('');
                      }}
                      className="rz-input"
                    />
                  </div>

                  {rsvpError && (
                    <p className="rz-error" role="alert">
                      {rsvpError}
                    </p>
                  )}

                  <button type="submit" className="rz-send-btn" disabled={isSubmitting}>
                    {isSubmitting ? 'جارٍ الإرسال…' : 'إرسال التأكيد'}
                  </button>
                  <p className="rz-note">يسعدنا استقبال ردّكم ❀</p>
                </form>
              </>
            ) : (
              <div className="rz-done" role="status" aria-live="polite">
                <img
                  className="rz-done-seal"
                  src="/templates/rozana/wax-seal.jpg"
                  alt=""
                  aria-hidden="true"
                />
                <h2>{rsvpDone.title}</h2>
                <p className="rz-done-name">{rsvpDone.name}</p>
                <p className="rz-done-meta">{rsvpDone.meta}</p>
                {rsvpDone.line && <p className="rz-done-line">{rsvpDone.line}</p>}
                <button
                  type="button"
                  className="rz-done-edit"
                  onClick={() => {
                    setRsvpDone(null);
                    setRsvpError('');
                  }}
                >
                  تعديل الرد
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 5. WISHES WALL & CLOSING TORN SHEET */}
        <article className="rz-wrap">
          <section className="rz-sheet rz-creveal" id="wishesSheet">
            <p className="rz-sheet-kick">التهاني والتبريكات</p>
            <div className="rz-rule rz-rule--sheet" aria-hidden="true">
              <span />
              <i />
              <span />
            </div>
            {wishes.length > 0 ? (
              <div className="rz-wishes">
                {wishes.map((w) => (
                  <div key={w.id} className="rz-wish">
                    <p className="rz-wish-text">{w.text}</p>
                    <span className="rz-wish-name">— {w.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rz-wishes-empty">كونوا أول من يهنّئ العروسين 🤍</p>
            )}
          </section>

          <footer className="rz-sheet rz-creveal">
            <p className="rz-closing-note">{ROZANA_DATA.closingNote}</p>
            <p className="rz-closing-hashtag">{ROZANA_DATA.hashtag}</p>
            <img
              className="rz-closing-seal"
              src="/templates/rozana/wax-seal.jpg"
              alt="ختم شمعي"
            />
          </footer>
        </article>

        {/* 6. WISAL BRAND FOOTER */}
        <footer className="rz-inv-footer" dir="rtl">
          <div className="rz-inv-footer-text">
            <span>صُممت بكل حب عبر منصة وِصال — لعمل دعوة رقمية مماثلة لفرحك ✨</span>
            <div className="rz-inv-footer-links">
              <a
                href={ROZANA_DATA.wisalWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
              >
                تواصل مع وِصال عبر واتساب
              </a>
              <Link to="/demos">استعرض باقي تصاميم وِصال</Link>
            </div>
          </div>
        </footer>
      </main>

      {/* FLOATING MOBILE SCROLL CUE */}
      <a
        className={`rz-scroll-cue ${gatePhase !== 'gone' || !showScrollCue ? 'is-hidden' : ''}`}
        href="#firstSheet"
        onClick={() => setShowScrollCue(false)}
        aria-label="متابعة الدعوة بالتمرير للأسفل"
      >
        <span>مرّروا للأسفل</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>

      {/* FLOATING MUSIC TOGGLE */}
      <audio ref={audioRef} src={ROZANA_DATA.musicSrc} preload="auto" loop />
      <button
        type="button"
        className={`rz-music-btn ${isMusicPlaying ? 'is-playing' : ''}`}
        onClick={toggleMusic}
        aria-label={isMusicPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
      >
        {isMusicPlaying ? '🔊' : '🔇'}
      </button>
    </div>
  );
}
