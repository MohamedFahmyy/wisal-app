import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { submitRsvp } from '../utils/api';
import { saveGuestResponse } from '../utils/guestStorage';
import { trackPageView } from '../utils/analytics';
import '../styles/velvet-scroll.css';

const VELVET_DATA = {
  invitationId: 'inv_velvet_scroll',
  slug: 'velvet-scroll',
  groom: 'عمرو',
  groomParents: 'نجل أ. محمود الشافعي وحرمه',
  bride: 'مريم',
  brideParents: 'كريمة أ. هشام السعداوي وحرمه',
  blessings: [
    'رحمة الله على الجدّين الكريمين الحاج عبد الحميد الشافعي وحرمه',
    'وبمباركة الأجداد الكرام أ. فؤاد السعداوي وحرمه'
  ],
  hosts: 'آل الشافعي وآل السعداوي',
  inviteLine: 'يتشرفون بدعوتكم بكل محبة وسرور لمشاركتهم فرحة زفاف ابنيهما',
  dateIso: '2027-02-20T20:00:00+02:00',
  dateFull: 'السبت ٢٠ فبراير ٢٠٢٧',
  dayLabel: 'السبت · ٨:٠٠ مساءً',
  venueName: 'فندق فورسيزونز نايل بلازا',
  venueAddress: 'جاردن سيتي — كورنيش النيل، القاهرة',
  eventsPage1: [
    { name: 'عقد القران', date: 'الخميس ١٨ فبراير', time: '٥:٠٠ مساءً', place: 'مسجد المشير طنطاوي', note: 'ألوان هادئة وكلاسيكية' },
    { name: 'ليلة الحنّة', date: 'الجمعة ١٩ فبراير', time: '٧:٠٠ مساءً', place: 'حديقة فيلا السعداوي', note: 'أزياء تراثية ومبهجة' },
    { name: 'استقبال الضيوف', date: 'السبت ٢٠ فبراير', time: '٧:٣٠ مساءً', place: 'القاعة الملكية — نايل بلازا', note: 'ضيافة وموسيقى حية' },
    { name: 'الزفّة الكبرى', date: 'السبت ٢٠ فبراير', time: '٨:٣٠ مساءً', place: 'المدخل الرئيسي للقاعة', note: 'أزياء السهرة الرسمية' }
  ],
  eventsPage2: [
    { name: 'العشاء الملكي', date: 'السبت ٢٠ فبراير', time: '٩:٣٠ مساءً', place: 'قاعة النيل الكبرى', note: 'بوفيه فاخر وحلويات شرقية' },
    { name: 'تقطيع الكعكة', date: 'السبت ٢٠ فبراير', time: '١٠:٣٠ مساءً', place: 'منصّة العروسين', note: 'لحظات تذكارية مع الأحبّة' },
    { name: 'السهرة والاحتفال', date: 'السبت ٢٠ فبراير', time: '١١:٠٠ مساءً', place: 'تراس النيل المفتوح', note: 'أجواء موسيقية حتى منتصف الليل' }
  ],
  kidsLine: 'لا تنسوا فرح عمّو عمرو وخالتو مريم! 🤍',
  kidsFrom: '— آدم، ليلى ومالك',
  welcome: ['عائلتا الشافعي والسعداوي', 'وجميع الأهل والأصدقاء الأعزّاء'],
  rsvpBy: 'يرجى التأكيد قبل ١٠ فبراير ٢٠٢٧',
  rsvpContact: 'للتواصل والاستفسار عبر وِصال\n+20 111 219 4828',
  note: 'دعواتكم الصادقة وحضوركم هما أجمل هدية لنا',
  closing: 'بكل الحب، عائلتا الشافعي والسعداوي',
  whatsappNumber: '201112194828',
  musicSrc: '/audio/velvet-voice.mp3'
};

function clamp(v, a = 0, b = 1) {
  return Math.min(b, Math.max(a, v));
}
function seg(p, a, b) {
  return clamp((p - a) / (b - a));
}
function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeO(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Helper to render Arabic words as individually focus-revealed spans (keeps Arabic letters connected!)
function SplitWords({ text, className = '' }) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      {words.map((w, idx) => (
        <React.Fragment key={idx}>
          <span className="vs-w" data-vs-w="1">
            {w}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
}

// Procedural Canvas Texture Generators (100% original, zero external images)
function createRng(initial = 7) {
  let s = initial;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function embossCanvas(ctx, mask, W, H, base, hi, lo, d) {
  const tint = (col) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    x.drawImage(mask, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = col;
    x.fillRect(0, 0, W, H);
    return c;
  };
  ctx.save();
  try {
    ctx.filter = `blur(${d * 0.9}px)`;
  } catch {
    // ignore filter unsupported
  }
  ctx.drawImage(tint(lo), d, d * 1.3);
  ctx.restore();
  ctx.drawImage(tint(hi), -d * 0.7, -d * 0.7);
  ctx.drawImage(tint(base), 0, 0);
}

function drawFloralSprig(x, cx, cy, ang, len, s, rnd) {
  const pts = [];
  const bend = (rnd() - 0.5) * 1.1;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const a = ang + bend * t;
    pts.push([cx + Math.cos(a) * len * t, cy + Math.sin(a) * len * t, a]);
  }
  x.lineWidth = 2.2 * s;
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
  x.stroke();

  for (let i = 4; i < 22; i += 3) {
    const [px, py, a] = pts[i];
    const side = i % 2 ? 1 : -1;
    const la = a + side * (0.7 + rnd() * 0.3);
    const ll = (14 + rnd() * 10) * s;
    x.save();
    x.translate(px, py);
    x.rotate(la);
    x.beginPath();
    x.ellipse(ll * 0.55, 0, ll * 0.55, ll * 0.2, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }

  const drawFlower = (fx, fy, r) => {
    const n = 5 + (rnd() > 0.5 ? 1 : 0);
    const o = rnd() * 6;
    for (let k = 0; k < n; k++) {
      const a = o + (k * Math.PI * 2) / n;
      x.beginPath();
      x.ellipse(fx + Math.cos(a) * r * 0.8, fy + Math.sin(a) * r * 0.8, r * 0.7, r * 0.42, a, 0, Math.PI * 2);
      x.fill();
    }
  };
  const [tx, ty] = pts[24];
  drawFlower(tx, ty, (10 + rnd() * 6) * s);
  if (rnd() > 0.4) {
    const [bx, by] = pts[12];
    drawFlower(bx + 12 * s, by - 6 * s, 6 * s);
  }
}

function makeEnvelopeTexture(W, H, base, hi, lo, bg) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(W * 0.45, H * 0.35, 0, W * 0.5, H * 0.5, H * 0.75);
  g.addColorStop(0, bg[0]);
  g.addColorStop(1, bg[1]);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  const m = document.createElement('canvas');
  m.width = W;
  m.height = H;
  const mx = m.getContext('2d');
  mx.fillStyle = mx.strokeStyle = '#fff';
  mx.lineCap = 'round';

  const s = W / 420;
  const rnd = createRng(11);
  const spots = [
    [0.08, 0.12, 0.9], [0.2, 0.42, -0.6], [0.06, 0.8, -0.9],
    [0.9, 0.1, 2.4], [0.75, 0.35, 2.2], [0.92, 0.62, -2.4],
    [0.55, 0.08, 1.9], [0.4, 0.95, -1.3], [0.72, 0.9, -2],
    [0.3, 0.2, 0.3], [0.62, 0.62, -0.4], [0.15, 0.62, 0.1]
  ];
  spots.forEach(([a, b, ang]) => drawFloralSprig(mx, a * W, b * H, ang, (90 + rnd() * 60) * s, s, rnd));
  embossCanvas(x, m, W, H, base, hi, lo, 2 * s);

  const grains = Math.min(9000, Math.floor((W * H) / 70));
  for (let i = 0; i < grains; i++) {
    x.fillStyle = `rgba(${rnd() > 0.5 ? '255,220,225' : '0,0,0'},${0.03 + rnd() * 0.04})`;
    x.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
  }
  return c.toDataURL('image/jpeg', 0.84);
}

function makePaperTexture(W, H) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, H * 0.8);
  g.addColorStop(0, '#efe9de');
  g.addColorStop(1, '#d9d0c2');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const rnd = createRng(3);
  const grains = Math.min(12000, Math.floor((W * H) / 40));
  for (let i = 0; i < grains; i++) {
    x.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '80,60,40'},${0.03 + rnd() * 0.05})`;
    x.fillRect(rnd() * W, rnd() * H, 1.2, 1.2);
  }
  for (let i = 0; i < 24; i++) {
    x.fillStyle = `rgba(150,70,80,${0.12 + rnd() * 0.16})`;
    x.beginPath();
    x.arc(rnd() * W, rnd() * H, 0.8 + rnd() * 1.5, 0, Math.PI * 2);
    x.fill();
  }
  return c.toDataURL('image/jpeg', 0.86);
}

function makePampasTexture(W, H) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const m = document.createElement('canvas');
  m.width = W;
  m.height = H;
  const mx = m.getContext('2d');
  mx.strokeStyle = mx.fillStyle = '#fff';
  mx.lineCap = 'round';
  const s = W / 420;
  const rnd = createRng(5);

  const stems = [
    [0.06, 0.62, -0.05], [0.14, 0.5, 0.12], [0.03, 0.44, -0.18],
    [0.22, 0.4, 0.26], [0.1, 0.34, 0.05], [0.28, 0.3, 0.38], [0.18, 0.56, 0.02]
  ];
  stems.forEach(([bxr, hr, lean], k) => {
    const bx = W * bxr;
    const by = H * 1.02;
    const tall = H * hr;
    const pts = [];
    for (let i = 0; i <= 56; i++) {
      const t = i / 56;
      pts.push([bx + lean * tall * t * t + Math.sin(t * 3 + k) * 4 * s, by - tall * t]);
    }
    mx.lineWidth = 1.6 * s;
    mx.beginPath();
    pts.forEach((p, i) => (i ? mx.lineTo(p[0], p[1]) : mx.moveTo(p[0], p[1])));
    mx.stroke();
    const start = 24 + Math.floor(rnd() * 6);
    for (let i = start; i <= 56; i++) {
      const [px, py] = pts[i];
      const t = (i - start) / (56 - start);
      const w = (Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI), 0.7) * 28 + 5) * s;
      for (let f = 0; f < 8; f++) {
        const side = f % 2 ? 1 : -1;
        const a = -Math.PI / 2 + lean * 0.8 + side * (0.25 + rnd() * 0.75);
        const len = w * (0.5 + rnd() * 0.5);
        const ex = px + Math.cos(a) * len;
        const ey = py + Math.sin(a) * len * 0.8 + len * 0.25;
        mx.lineWidth = (0.5 + rnd() * 0.7) * s;
        mx.beginPath();
        mx.moveTo(px, py);
        mx.quadraticCurveTo(px + Math.cos(a) * len * 0.5, py + Math.sin(a) * len * 0.6 - 3 * s, ex, ey);
        mx.stroke();
      }
    }
  });
  embossCanvas(x, m, W, H, 'rgba(236,229,217,.97)', 'rgba(255,255,255,.8)', 'rgba(110,85,65,.34)', 1.4 * s);
  return c.toDataURL('image/png');
}

function roundedTriClip(pts, r) {
  const [a, t, b] = pts;
  const ux = a[0] - t[0];
  const uy = a[1] - t[1];
  const vx = b[0] - t[0];
  const vy = b[1] - t[1];
  const lu = Math.hypot(ux, uy) || 1;
  const lv = Math.hypot(vx, vy) || 1;
  return `path("M${a[0]} ${a[1]} L${t[0] + (ux / lu) * r} ${t[1] + (uy / lu) * r} Q${t[0]} ${t[1]} ${t[0] + (vx / lv) * r} ${t[1] + (vy / lv) * r} L${b[0]} ${b[1]} Z")`;
}

export default function VelvetScrollPage() {
  const [searchParams] = useSearchParams();
  const guestParam = (searchParams.get('to') || searchParams.get('name') || '').trim();
  const isDirectWish = searchParams.get('wish') === '1';

  const stageRef = useRef(null);
  const paperRef = useRef(null);
  const lightRef = useRef(null);
  const pampasRef = useRef(null);
  const flapsRef = useRef(null);
  const hintRef = useRef(null);
  const finalRef = useRef(null);
  const crestRef = useRef(null);
  const progressBarRef = useRef(null);

  const fLRef = useRef(null);
  const fRRef = useRef(null);
  const fTRef = useRef(null);
  const fBRef = useRef(null);
  const medallionRef = useRef(null);
  const haloRef = useRef(null);
  const coupleSvgRef = useRef(null);

  // Audio
  const audioRef = useRef(null);
  const musicTriedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Quick RSVP modal
  const [showRsvpModal, setShowRsvpModal] = useState(false);
  const [rsvpName, setRsvpName] = useState(guestParam);
  const [rsvpAttending, setRsvpAttending] = useState('yes');
  const [rsvpGuests, setRsvpGuests] = useState(1);
  const [rsvpMsg, setRsvpMsg] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);

  const startMusic = () => {
    if (musicTriedRef.current || !audioRef.current) return;
    musicTriedRef.current = true;
    audioRef.current.volume = 0.6;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
  };

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.volume = 0.6;
      a.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      a.pause();
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    document.title = `دعوة زفاف ${VELVET_DATA.groom} & ${VELVET_DATA.bride} | وِصال`;
    trackPageView('/invite/velvet-scroll');
    const prevBg = document.body.style.background;
    document.body.style.background = '#1c0609';
    return () => {
      document.body.style.background = prevBg;
    };
  }, []);

  // Core Scroll-Driven 4-Flap Envelope & Scene Engine
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const sceneEls = Array.from(stage.querySelectorAll('.vs-scene'));
    const groups = {};
    const rnd = createRng(7);

    sceneEls.forEach((sc) => {
      const items = Array.from(sc.querySelectorAll('[data-vs-w="1"], .vs-ev-row, .vs-foot, .vs-rsvp-who, .vs-orn'));
      const n = Math.max(1, items.length);
      items.forEach((el, i) => {
        el._s = clamp((i / n) * 0.6 + (rnd() - 0.5) * 0.18, 0, 0.6);
      });
      groups[sc.id] = items;
    });

    // Prepare crest paths for animated drawing
    const crestPaths = crestRef.current ? Array.from(crestRef.current.querySelectorAll('path, ellipse')) : [];
    crestPaths.forEach((p) => {
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
    });

    // Prepare couple one-line SVG paths
    const couplePaths = coupleSvgRef.current ? Array.from(coupleSvgRef.current.querySelectorAll('path, circle')) : [];
    couplePaths.forEach((p) => {
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1';
      p.style.strokeDashoffset = '1';
    });

    const ENV = [0.01, 0.088];
    const weights = { sBismillah: 1.45, sCouple: 1.35, sFam: 1.25 };
    const pampasIn = new Set(['sBless', 'sHost', 'sDate', 'sRsvp']);
    const timeline = {};
    {
      const a = 0.095;
      const b = 0.905;
      const tot = sceneEls.reduce((s, sc) => s + (weights[sc.id] || 1), 0);
      let x = a;
      sceneEls.forEach((sc) => {
        const len = ((b - a) * (weights[sc.id] || 1)) / tot;
        timeline[sc.id] = [x, x + len * 0.42, x + len * 0.72, x + len];
        x += len;
      });
    }
    const FIN = [0.9, 0.94, 0.99];

    const flapRefs = [
      [fLRef.current, 1.06],
      [fRRef.current, 1.0],
      [fTRef.current, 0.9],
      [fBRef.current, 0.82]
    ];
    flapRefs.forEach(([el, shade]) => {
      if (el) {
        el._shade = shade;
        el._face = 0;
      }
    });

    let W = 0;
    let H = 0;
    let cur = 0;
    let target = 0;
    let last = -1;
    let rafId = 0;

    const setFace = (el, back) => {
      if (!el || el._face === back) return;
      el._face = back;
      el.style.backgroundImage = `url(${back ? el.dataset.back : el.dataset.front})`;
      el.querySelectorAll('.vs-foil').forEach((f) => {
        f.style.visibility = back ? 'hidden' : 'visible';
      });
    };

    const animateFlap = (el, axis, sign, t) => {
      if (!el) return;
      const ang = t * 168;
      const back = ang > 90 ? 1 : 0;
      el.style.transform = `rotate${axis}(${sign * ang}deg)`;
      const br = (back ? 0.8 + (0.25 * (ang - 90)) / 78 : 1 - (0.35 * ang) / 90) * (back ? 1 : el._shade || 1);
      el.style.filter = `brightness(${br})`;
      setFace(el, back);
      if (el.parentNode) el.parentNode.style.visibility = t >= 1 ? 'hidden' : 'visible';
    };

    const renderScene = (sc, p) => {
      const r = timeline[sc.id];
      if (!r) return null;
      const tin = seg(p, r[0], r[1]);
      const tout = seg(p, r[2], r[3]);
      const on = tin > 0 && tout < 1;
      sc.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return null;
      const els = groups[sc.id] || [];
      for (const el of els) {
        const v = easeO(seg(tin, el._s, el._s + 0.38)) * (1 - easeO(seg(tout, el._s * 0.5, el._s * 0.5 + 0.5)));
        el.style.opacity = v;
        el.style.filter = v > 0.98 ? 'none' : `blur(${(1 - v) * 8}px)`;
      }
      return [tin, tout];
    };

    const render = (p, force = false) => {
      if (!force && Math.abs(p - last) < 1e-5) return;
      last = p;

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${clamp(p) * 100}%`;
      }

      const e = seg(p, ENV[0], ENV[1]);
      animateFlap(fLRef.current, 'Y', -1, ease(seg(e, 0, 0.62)));
      animateFlap(fRRef.current, 'Y', 1, ease(seg(e, 0.04, 0.66)));
      animateFlap(fTRef.current, 'X', 1, ease(seg(e, 0.3, 1)));
      animateFlap(fBRef.current, 'X', -1, ease(seg(e, 0.34, 1)));

      if (flapsRef.current) flapsRef.current.style.visibility = e >= 1 ? 'hidden' : 'visible';
      if (hintRef.current) {
        hintRef.current.style.opacity = String(1 - seg(p, 0, 0.006));
        hintRef.current.style.pointerEvents = p < 0.004 ? 'auto' : 'none';
      }
      if (paperRef.current) paperRef.current.style.transform = `scale(${1.08 - 0.08 * easeO(e)})`;
      if (lightRef.current) lightRef.current.style.transform = `translateX(${(p - 0.5) * 12}%)`;

      let pam = 0;
      for (const sc of sceneEls) {
        const st = renderScene(sc, p);
        if (!st) continue;
        const [tin, tout] = st;
        const vis = easeO(seg(tin, 0, 0.7)) * (1 - easeO(seg(tout, 0, 0.8)));
        if (pampasIn.has(sc.id)) pam = Math.max(pam, vis);

        if (sc.id === 'sBismillah' && medallionRef.current && haloRef.current) {
          const g = easeO(seg(tin, 0.05, 0.8));
          medallionRef.current.style.opacity = String(g * (1 - easeO(seg(tout, 0.1, 0.8))));
          medallionRef.current.style.transform = `translateY(${(1 - g) * 16}px) scale(${0.9 + 0.1 * g})`;
          haloRef.current.style.opacity = String(Math.sin(Math.min(1, tin) * (Math.PI / 2)) * (1 - tout));
        }

        if (sc.id === 'sCouple') {
          const drawP = easeO(seg(tin, 0.05, 0.88));
          const fadeOut = 1 - easeO(seg(tout, 0.1, 0.8));
          couplePaths.forEach((path) => {
            path.style.strokeDashoffset = String(1 - drawP);
          });
          if (coupleSvgRef.current) {
            coupleSvgRef.current.style.opacity = String(fadeOut);
          }
        }
      }

      if (pampasRef.current) pampasRef.current.style.opacity = String(pam);

      const f = seg(p, FIN[0], FIN[1]);
      if (finalRef.current) {
        finalRef.current.style.opacity = String(f);
        finalRef.current.style.pointerEvents = f > 0.85 ? 'auto' : 'none';
        const dr = seg(p, FIN[1] - 0.02, FIN[2] - 0.02);
        crestPaths.forEach((el) => {
          el.style.strokeDashoffset = String(1 - easeO(dr));
        });
        crestRef.current?.querySelectorAll('.vs-mono').forEach((el) => {
          el.style.opacity = String(seg(dr, 0.55, 1));
        });
        ['.vs-final-name', '.vs-final-date', '.vs-final-acts', '.vs-final-closing'].forEach((sel, i) => {
          const el = finalRef.current.querySelector(sel);
          if (!el) return;
          const v = seg(dr, 0.45 + i * 0.1, 0.75 + i * 0.1);
          el.style.opacity = String(v);
          el.style.transform = `translateY(${(1 - v) * 14}px)`;
        });
      }
    };

    const buildLayout = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (Math.abs(w - W) < 2 && Math.abs(h - H) < 120 && W) return;
      W = w;
      H = h;
      const dpr = Math.min(1.6, window.devicePixelRatio || 1);
      const cw = Math.max(240, Math.round(W * dpr));
      const ch = Math.max(400, Math.round(H * dpr));

      const front = makeEnvelopeTexture(cw, ch, '#58141f', 'rgba(175,70,85,.6)', 'rgba(10,0,2,.85)', ['#5a1420', '#3a0a12']);
      const back = makeEnvelopeTexture(cw, ch, '#a24a56', 'rgba(235,150,160,.6)', 'rgba(60,10,20,.6)', ['#ac5560', '#86343f']);

      [fTRef.current, fBRef.current, fLRef.current, fRRef.current].forEach((el) => {
        if (!el) return;
        el.dataset.front = front;
        el.dataset.back = back;
        el.style.backgroundImage = `url(${front})`;
        el._face = 0;
      });

      if (paperRef.current) paperRef.current.style.backgroundImage = `url(${makePaperTexture(cw, ch)})`;
      if (pampasRef.current) pampasRef.current.style.backgroundImage = `url(${makePampasTexture(cw, ch)})`;

      const cx = W / 2;
      const cy = H / 2;
      const r = W * 0.05;
      if (fTRef.current) fTRef.current.style.clipPath = roundedTriClip([[0, 0], [cx, cy + H * 0.02], [W, 0]], r);
      if (fBRef.current) fBRef.current.style.clipPath = roundedTriClip([[0, H], [cx, cy - H * 0.03], [W, H]], r);
      if (fLRef.current) fLRef.current.style.clipPath = roundedTriClip([[0, -2], [cx + W * 0.04, cy], [0, H + 2]], r * 1.4);
      if (fRRef.current) fRRef.current.style.clipPath = roundedTriClip([[W, -2], [cx - W * 0.04, cy], [W, H + 2]], r * 1.4);

      render(cur, true);
    };

    const readScroll = () => {
      const m = document.documentElement.scrollHeight - window.innerHeight;
      target = m > 0 ? clamp(window.scrollY / m) : 0;
    };

    const tick = () => {
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 1e-4) cur = target;
      render(cur);
      rafId = requestAnimationFrame(tick);
    };

    window.scrollTo(0, 0);
    buildLayout();

    // If ?wish=1, jump directly to final RSVP screen
    if (isDirectWish) {
      const m = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, m);
      readScroll();
      cur = target;
      render(cur, true);
    }

    window.addEventListener('scroll', readScroll, { passive: true });
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(buildLayout, 180);
    };
    window.addEventListener('resize', onResize);
    rafId = requestAnimationFrame(tick);

    // Expose nudge for hint click
    stage._nudge = () => {
      const m = document.documentElement.scrollHeight - window.innerHeight;
      const goal = m * (timeline.sBismillah[1] + 0.004);
      const startTime = performance.now();
      const from = window.scrollY;
      const step = (now) => {
        const k = clamp((now - startTime) / 2800);
        window.scrollTo(0, from + (goal - from) * ease(k));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      startMusic();
    };

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [isDirectWish]);

  const handleHintClick = () => {
    if (stageRef.current?._nudge) stageRef.current._nudge();
  };

  // Calendar & Map links
  const when = new Date(VELVET_DATA.dateIso);
  const gd = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `حفل زفاف ${VELVET_DATA.groom} & ${VELVET_DATA.bride}`
  )}&dates=${gd(when)}/${gd(new Date(when.getTime() + 4 * 36e5))}&location=${encodeURIComponent(
    `${VELVET_DATA.venueName}، ${VELVET_DATA.venueAddress}`
  )}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${VELVET_DATA.venueName} ${VELVET_DATA.venueAddress}`
  )}`;
  const waUrl = `https://wa.me/${VELVET_DATA.whatsappNumber}?text=${encodeURIComponent(
    `أهلاً، أؤكد حضوري لحفل زفاف ${VELVET_DATA.groom} و${VELVET_DATA.bride} 🤍`
  )}`;

  const handleQuickRsvp = async (e) => {
    e.preventDefault();
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('يرجى كتابة الاسم الكريم أولاً');
      return;
    }
    setRsvpError('');
    setRsvpSubmitting(true);
    try {
      try {
        await submitRsvp({
          invitationId: VELVET_DATA.invitationId,
          name: cleanName,
          attending: rsvpAttending,
          guests: rsvpAttending === 'no' ? 1 : rsvpGuests,
          message: rsvpMsg.trim()
        });
      } catch (err) {
        console.warn('[VelvetScroll RSVP] Backend fallback:', err?.message);
      }
      saveGuestResponse({
        name: cleanName,
        attending: rsvpAttending,
        guests: rsvpAttending === 'no' ? 0 : rsvpGuests,
        message: rsvpMsg.trim(),
        invitationId: VELVET_DATA.invitationId,
        slug: VELVET_DATA.slug
      });
      setRsvpSent(true);
    } catch (err) {
      setRsvpError(err?.message || 'تعذر حفظ الرد');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  return (
    <div className="vs-root" dir="rtl">
      <div className="vs-progress" aria-hidden="true">
        <i ref={progressBarRef} />
      </div>

      {/* Scroll Track drives all 9 scenes smoothly */}
      <div className="vs-track" style={{ height: '1950vh' }} />

      <div className="vs-stage" ref={stageRef}>
        <div className="vs-paper" ref={paperRef} />
        <div className="vs-light" ref={lightRef} />
        <div className="vs-pampas" ref={pampasRef} />

        {/* Scene 1: Bismillah & Glowing Gold Arabesque Medallion */}
        <div className="vs-scene" id="sBismillah">
          <div className="vs-bismillah-top">
            <SplitWords text="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" />
          </div>
          <div className="vs-medallion-wrap">
            <div className="vs-halo" ref={haloRef} />
            <div className="vs-medallion-art" ref={medallionRef}>
              <svg viewBox="0 0 220 220" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="vsGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c99a45" />
                    <stop offset="50%" stopColor="#8a5a1c" />
                    <stop offset="100%" stopColor="#7a2a22" />
                  </linearGradient>
                </defs>
                {/* 8-point Islamic/Floral Geometric Rosette */}
                <rect x="46" y="46" width="128" height="128" rx="4" stroke="url(#vsGoldGrad)" strokeWidth="1.6" />
                <rect x="46" y="46" width="128" height="128" rx="4" transform="rotate(45 110 110)" stroke="url(#vsGoldGrad)" strokeWidth="1.6" />
                <circle cx="110" cy="110" r="76" stroke="url(#vsGoldGrad)" strokeWidth="1" strokeDasharray="3 4" />
                <circle cx="110" cy="110" r="52" stroke="url(#vsGoldGrad)" strokeWidth="1.4" />
                <circle cx="110" cy="110" r="44" stroke="url(#vsGoldGrad)" strokeWidth="0.8" />
                {/* Ornamental Petals */}
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <path
                    key={deg}
                    d="M110 34 C118 46 118 56 110 64 C102 56 102 46 110 34 Z"
                    fill="none"
                    stroke="url(#vsGoldGrad)"
                    strokeWidth="1.2"
                    transform={`rotate(${deg} 110 110)`}
                  />
                ))}
                {/* Intertwined Crescent & Heart in Center */}
                <path
                  d="M110 124 C96 114 90 104 96 97 C101 92 108 95 110 100 C112 95 119 92 124 97 C130 104 124 114 110 124 Z"
                  fill="url(#vsGoldGrad)"
                  opacity="0.9"
                />
              </svg>
            </div>
          </div>
          <div className="vs-verse">
            <SplitWords text="وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً" />
          </div>
        </div>

        {/* Scene 2: Blessings */}
        <div className="vs-scene" id="sBless">
          <div className="vs-caps vs-sm">
            <SplitWords text="بمباركة الأهل والأجداد الكرام" />
          </div>
          <div className="vs-scr vs-bless-title">
            <SplitWords text="دعاء ومباركة" />
          </div>
          {VELVET_DATA.blessings.map((b) => (
            <div key={b} className="vs-bless-nm">
              <SplitWords text={b} />
            </div>
          ))}
          <svg className="vs-orn" viewBox="0 0 150 14" aria-hidden="true">
            <path d="M0 7h55M95 7h55" stroke="currentColor" strokeWidth="1" />
            <path d="M75 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" />
            <circle cx="75" cy="7" r="1.6" fill="currentColor" />
          </svg>
        </div>

        {/* Scene 3: Hosts */}
        <div className="vs-scene" id="sHost">
          <div className="vs-caps vs-sm">
            <SplitWords text="بكل فرح وسرور" />
          </div>
          <div className="vs-scr vs-host-title">
            <SplitWords text={VELVET_DATA.hosts} />
          </div>
          <div className="vs-md">
            <SplitWords text={VELVET_DATA.inviteLine} />
          </div>
        </div>

        {/* Scene 4: Couple with Self-Drawing Line Art */}
        <div className="vs-scene" id="sCouple">
          <div className="vs-couple-art">
            <svg ref={coupleSvgRef} viewBox="0 0 260 175" fill="none" aria-hidden="true">
              {/* Botanical Arch & Intertwined Wedding Rings One-Line Drawing */}
              <path
                d="M42 162 V84 C42 36 82 14 130 14 C178 14 218 36 218 84 V162"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M54 162 V88 C54 46 88 26 130 26 C172 26 206 46 206 88 V162"
                stroke="#b58e4f"
                strokeWidth="1"
                strokeLinecap="round"
              />
              <circle cx="110" cy="102" r="28" stroke="currentColor" strokeWidth="2" />
              <circle cx="150" cy="102" r="28" stroke="#b58e4f" strokeWidth="2" />
              {/* Diamond Sparkle atop Ring */}
              <path
                d="M150 64 L156 72 L150 76 L144 72 Z M150 56 V61 M138 64 L142 68 M162 64 L158 68"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Delicate Left & Right Olive Leaves */}
              <path
                d="M42 124 C22 114 14 96 22 86 C34 94 40 108 42 124 M218 124 C238 114 246 96 238 86 C226 94 220 108 218 124"
                stroke="#b58e4f"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="vs-scr vs-couple-name">
            <SplitWords text={VELVET_DATA.groom} />
          </div>
          <div className="vs-couple-par">
            <SplitWords text={VELVET_DATA.groomParents} />
          </div>
          <div className="vs-couple-amp" aria-hidden="true">
            <SplitWords text="&" />
          </div>
          <div className="vs-scr vs-couple-name">
            <SplitWords text={VELVET_DATA.bride} />
          </div>
          <div className="vs-couple-par">
            <SplitWords text={VELVET_DATA.brideParents} />
          </div>
        </div>

        {/* Scene 5: Save the Date */}
        <div className="vs-scene vs-scene--date" id="sDate">
          <div className="vs-caps vs-sm">
            <SplitWords text="ليلة العمر" />
          </div>
          <div className="vs-scr vs-save-big">
            <div>
              <SplitWords text="احفظ" />
            </div>
            <div>
              <SplitWords text="الموعد" />
            </div>
          </div>
          <div className="vs-date-line">
            <SplitWords text={VELVET_DATA.dateFull} />
          </div>
          <div className="vs-foot">
            <div>{VELVET_DATA.dayLabel}</div>
            <div>{VELVET_DATA.venueName}</div>
            <div>{VELVET_DATA.venueAddress}</div>
          </div>
        </div>

        {/* Scene 6: Celebrations Page 1 */}
        <div className="vs-scene vs-scene--evs" id="sEv0">
          <div className="vs-scr vs-evs-h">
            <SplitWords text="ليالي الفرح" />
          </div>
          <div className="vs-caps vs-sm vs-evs-sub">
            <SplitWords text="شاركونا أجمل اللحظات" />
          </div>
          {VELVET_DATA.eventsPage1.map((ev) => (
            <div key={ev.name} className="vs-ev-row">
              <b>{ev.name}</b>
              <span>
                {ev.date} · {ev.time} · {ev.place}
              </span>
              <i>{ev.note}</i>
            </div>
          ))}
        </div>

        {/* Scene 7: Celebrations Page 2 */}
        <div className="vs-scene vs-scene--evs" id="sEv1">
          <div className="vs-scr vs-evs-h">
            <SplitWords text="وتستمر البهجة" />
          </div>
          <div className="vs-caps vs-sm vs-evs-sub">
            <SplitWords text="أمسية لا تُنسى معكم" />
          </div>
          {VELVET_DATA.eventsPage2.map((ev) => (
            <div key={ev.name} className="vs-ev-row">
              <b>{ev.name}</b>
              <span>
                {ev.date} · {ev.time} · {ev.place}
              </span>
              <i>{ev.note}</i>
            </div>
          ))}
        </div>

        {/* Scene 8: Kids Note & Families Welcome */}
        <div className="vs-scene" id="sFam">
          <div className="vs-caps vs-sm">
            <SplitWords text="رسالة لطيفة من الأحبّة الصغار" />
          </div>
          <svg className="vs-orn" viewBox="0 0 150 14" aria-hidden="true">
            <path d="M0 7h55M95 7h55" stroke="currentColor" strokeWidth="1" />
            <path d="M75 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" />
          </svg>
          <div className="vs-kid-line">
            <SplitWords text={VELVET_DATA.kidsLine} />
          </div>
          <div className="vs-caps vs-sm vs-kid-from">
            <SplitWords text={VELVET_DATA.kidsFrom} />
          </div>
          <svg className="vs-orn" style={{ marginTop: '24px' }} viewBox="0 0 150 14" aria-hidden="true">
            <path d="M0 7h55M95 7h55" stroke="currentColor" strokeWidth="1" />
            <path d="M75 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" />
          </svg>
          <div className="vs-welcome-h">
            <SplitWords text="بكل شوق ننتظركم" />
          </div>
          <div className="vs-welcome-list">
            {VELVET_DATA.welcome.map((line) => (
              <div key={line}>
                <SplitWords text={line} />
              </div>
            ))}
          </div>
        </div>

        {/* Scene 9: RSVP Page */}
        <div className="vs-scene vs-scene--rsvp" id="sRsvp">
          <div className="vs-scr vs-rsvp-k">
            <SplitWords text="يسعدنا" />
          </div>
          <div className="vs-rsvp-r">
            <SplitWords text="تأكيد الحضور" />
          </div>
          <div className="vs-caps vs-rsvp-by">
            <SplitWords text={VELVET_DATA.rsvpBy} />
          </div>
          <div className="vs-rsvp-who">
            {VELVET_DATA.rsvpContact.split('\n').map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
          <div className="vs-rsvp-gift">
            <SplitWords text={VELVET_DATA.note} />
          </div>
        </div>

        {/* 4-Flap 3D Embossed Velvet Envelope */}
        <div className="vs-flaps" ref={flapsRef}>
          <div className="vs-fw">
            <div className="vs-flap vs-flap--t" ref={fTRef}>
              <div className="vs-foil vs-foil-emblem">
                <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
                  <rect x="24" y="24" width="72" height="72" rx="4" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="24" y="24" width="72" height="72" rx="4" transform="rotate(45 60 60)" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="60" cy="60" r="24" stroke="currentColor" strokeWidth="1.2" />
                  <path
                    d="M60 69 C51 62 48 56 52 52 C55 49 59 51 60 54 C61 51 65 49 68 52 C72 56 69 62 60 69 Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
            </div>
          </div>
          <div className="vs-fw">
            <div className="vs-flap vs-flap--b" ref={fBRef}>
              <div className="vs-foil vs-gold vs-foil-sub">دعوة زفاف</div>
              <div className="vs-foil vs-gold vs-foil-title">
                {VELVET_DATA.groom} &amp; {VELVET_DATA.bride}
              </div>
            </div>
          </div>
          <div className="vs-fw vs-fw--lr">
            <div className="vs-flap vs-flap--l" ref={fLRef} />
          </div>
          <div className="vs-fw vs-fw--lr">
            <div className="vs-flap vs-flap--r" ref={fRRef} />
          </div>
        </div>

        {/* Glowing Ripple Scroll Prompt */}
        <button
          type="button"
          className="vs-hint"
          ref={hintRef}
          onClick={handleHintClick}
          aria-label="مرّر لفتح الدعوة"
        >
          <span className="vs-hint-dot">
            <i />
            <i />
            <i />
          </span>
          <span className="vs-hint-lbl">مرّر للفتح أو اضغط هنا</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>

        {/* Final Velvet Crest & Actions Card */}
        <div className="vs-final" ref={finalRef}>
          <svg className="vs-crest" ref={crestRef} viewBox="0 0 300 350" aria-hidden="true">
            <ellipse cx="150" cy="175" rx="82" ry="116" />
            <ellipse cx="150" cy="175" rx="74" ry="108" style={{ strokeWidth: 0.8 }} />
            <path d="M150 40 C120 40 92 52 80 72 C70 66 58 68 56 80 C52 92 64 100 72 94 C62 120 60 150 62 180 C52 182 44 192 48 204 C52 214 64 214 70 206 C78 244 100 272 128 286 C122 296 124 308 136 312" />
            <path
              d="M150 40 C120 40 92 52 80 72 C70 66 58 68 56 80 C52 92 64 100 72 94 C62 120 60 150 62 180 C52 182 44 192 48 204 C52 214 64 214 70 206 C78 244 100 272 128 286 C122 296 124 308 136 312"
              transform="translate(300 0) scale(-1 1)"
            />
            <path d="M150 40 C142 26 146 14 150 6 C154 14 158 26 150 40 M150 312 C144 322 146 334 150 342 C154 334 156 322 150 312" />
            <text className="vs-mono" x="128" y="172" textAnchor="middle">
              ع
            </text>
            <text className="vs-mono" x="174" y="216" textAnchor="middle" style={{ opacity: 0.85 }}>
              م
            </text>
          </svg>
          <div className="vs-final-name">
            {VELVET_DATA.groom} &amp; {VELVET_DATA.bride}
          </div>
          <div className="vs-final-date">{VELVET_DATA.dateFull}</div>
          <div className="vs-final-acts">
            <button
              type="button"
              className="vs-final-btn vs-final-btn--fill"
              onClick={() => setShowRsvpModal(true)}
            >
              تأكيد الحضور والتهنئة 🤍
            </button>
            <a className="vs-final-btn vs-final-btn--line" href={waUrl} target="_blank" rel="noopener noreferrer">
              تأكيد عبر واتساب
            </a>
            <a className="vs-final-btn vs-final-btn--line" href={mapUrl} target="_blank" rel="noopener noreferrer">
              افتح الموقع على الخريطة
            </a>
            <a className="vs-final-btn vs-final-btn--line" href={googleCalUrl} target="_blank" rel="noopener noreferrer">
              أضف الموعد إلى التقويم
            </a>
          </div>
          <div className="vs-final-closing">{VELVET_DATA.closing}</div>
          <div className="vs-final-brand">
            صُمم عبر <Link to="/demos">منصة وِصال للدعوات الرقمية</Link>
          </div>
        </div>
      </div>

      {/* Quick Wisal RSVP Modal */}
      {showRsvpModal && (
        <div className="vs-modal-backdrop" onClick={() => setShowRsvpModal(false)}>
          <div className="vs-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="vs-modal-close"
              onClick={() => setShowRsvpModal(false)}
              aria-label="إغلاق"
            >
              ×
            </button>
            {rsvpSent ? (
              <div style={{ padding: '16px 6px' }}>
                <h3>شكراً لكم 🤍</h3>
                <p style={{ fontSize: '14.5px', color: '#7a6a62', lineHeight: 1.8 }}>
                  تم تسجيل ردكم بنجاح في سجل ضيوف {VELVET_DATA.groom} و{VELVET_DATA.bride}.
                </p>
                <button
                  type="button"
                  className="vs-modal-submit"
                  onClick={() => {
                    setRsvpSent(false);
                    setShowRsvpModal(false);
                  }}
                >
                  إغلاق
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuickRsvp}>
                <h3>تأكيد الحضور</h3>
                <p style={{ fontSize: '13.5px', color: '#7a6a62', margin: 0 }}>
                  يسعدنا مشاركتكم فرحة {VELVET_DATA.groom} و{VELVET_DATA.bride}
                </p>
                <input
                  type="text"
                  className="vs-modal-input"
                  placeholder="الاسم الكريم"
                  value={rsvpName}
                  onChange={(e) => {
                    setRsvpName(e.target.value);
                    setRsvpError('');
                  }}
                />
                <div className="vs-modal-pills">
                  <button
                    type="button"
                    className={`vs-modal-pill ${rsvpAttending === 'yes' ? 'is-active' : ''}`}
                    onClick={() => setRsvpAttending('yes')}
                  >
                    🤍 سأحضر بإذن الله
                  </button>
                  <button
                    type="button"
                    className={`vs-modal-pill ${rsvpAttending === 'no' ? 'is-active' : ''}`}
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
                        style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #8a5a1c', background: '#fff' }}
                      >
                        −
                      </button>
                      <strong style={{ minWidth: '22px' }}>{rsvpGuests}</strong>
                      <button
                        type="button"
                        onClick={() => setRsvpGuests((g) => Math.min(15, g + 1))}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #8a5a1c', background: '#fff' }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}
                <textarea
                  rows={3}
                  className="vs-modal-input"
                  placeholder="كلمة تهنئة للعروسين (اختياري)..."
                  value={rsvpMsg}
                  onChange={(e) => setRsvpMsg(e.target.value)}
                />
                {rsvpError && <p style={{ color: '#b0283c', fontSize: '13px', fontWeight: 700, marginTop: '8px' }}>{rsvpError}</p>}
                <button type="submit" className="vs-modal-submit" disabled={rsvpSubmitting}>
                  {rsvpSubmitting ? 'جارٍ الإرسال...' : 'إرسال التأكيد'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Music Toggle */}
      <audio ref={audioRef} src={VELVET_DATA.musicSrc} loop preload="none" />
      <button
        type="button"
        className={`vs-music ${isPlaying ? 'is-on' : ''}`}
        onClick={toggleMusic}
        aria-label={isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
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
