// PROPHETIC NIGHT — vertical 1080x1920 reel.
// Source: PROPHETIC NIGHT.mp4 (1080x1920, 30 fps). Its picture is a 3:4 band
// (y 236..1684) with black bars; we fill the frame with that band and drive
// a camera (punch-ins on key lines), sentence-case karaoke captions, pop-out
// info cards and ElevenLabs sound effects (public/sfx). Everything is a pure
// function of the frame.
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {backOut, clamp, easeIn, easeInOut, easeOut, envelope, ramp, Sparkle} from '../v2/kit';
import {PHRASES, Word} from './captions';

export const RFPS = 30;
export const R_FRAMES = 1886; // 62.87 s
export const RW = 1080;
export const RH = 1920;

const BAND_TOP = 236;
const BAND_BOT = 1684;
const FILL = RH / (BAND_BOT - BAND_TOP); // 1.326: band fills the height
const FLYER_AT = 60.3; // source cuts to the event flyer here

// palette from the flyer
const C = {
  ink: '#0B0D2E',
  navy: '#141a5c',
  violet: '#6B3FD6',
  magenta: '#D43C9A',
  sky: '#4FA8FF',
  gold: '#FFD25A',
  cream: '#FFF6E2',
};
const SANS = 'Outfit, sans-serif';
const SERIF = 'Fraunces, serif';
const SCRIPT = 'Caveat, cursive';

// ---------------------------------------------------------------------------
// Camera: keyframes of (t, zoom relative to FILL, focus x, focus y) in source px.
// `cut` = fast punch (0.28 s easeOut); otherwise a slow ease between keys.
// ---------------------------------------------------------------------------
type Key = {t: number; z: number; x: number; y: number; cut?: boolean};
const WOMAN = {x: 820, y: 860};
const BOTH = {x: 560, y: 900};
const KEYS: Key[] = [
  {t: 0, z: 1.0, x: 540, y: 960},
  {t: 4.0, z: 1.07, ...BOTH},
  {t: 5.6, z: 1.12, x: 700, y: 880, cut: true},
  {t: 8.2, z: 1.16, x: 720, y: 880},
  {t: 8.42, z: 1.04, ...BOTH, cut: true},
  {t: 9.5, z: 1.2, ...WOMAN, cut: true},
  {t: 11.62, z: 1.34, x: 840, y: 840, cut: true},
  {t: 13.2, z: 1.24, ...WOMAN},
  {t: 15.6, z: 1.02, ...BOTH, cut: true},
  {t: 16.78, z: 1.3, x: 830, y: 850, cut: true},
  {t: 19.5, z: 1.22, ...WOMAN},
  {t: 21.7, z: 1.04, ...BOTH, cut: true},
  {t: 25.1, z: 1.22, ...WOMAN, cut: true},
  {t: 27.9, z: 1.3, x: 840, y: 850, cut: true},
  {t: 28.9, z: 1.0, x: 540, y: 960, cut: true},
  {t: 32.7, z: 1.1, ...BOTH},
  {t: 32.98, z: 1.24, ...WOMAN, cut: true},
  {t: 33.9, z: 1.12, x: 640, y: 900, cut: true},
  {t: 37.7, z: 1.2, x: 680, y: 890},
  {t: 40.8, z: 1.03, ...BOTH, cut: true},
  {t: 44.6, z: 1.08, ...BOTH},
  {t: 45.18, z: 1.22, x: 780, y: 870, cut: true},
  {t: 47.0, z: 1.08, x: 520, y: 900, cut: true},
  {t: 52.0, z: 1.14, ...BOTH},
  {t: 52.56, z: 1.26, ...WOMAN, cut: true},
  {t: 54.78, z: 1.38, x: 840, y: 845, cut: true},
  {t: 57.5, z: 1.0, x: 540, y: 960, cut: true},
  {t: 60.2, z: 1.05, ...BOTH},
];

/** look of the segment that starts at KEYS[i], before any cut blend */
const segLook = (i: number, t: number) => {
  const a = KEYS[i];
  const b = KEYS[i + 1];
  if (!b) return {z: a.z, x: a.x, y: a.y};
  if (b.cut) {
    // hold a's framing with a slow 2% push until b punches in
    const d = 0.02 * ramp(t, a.t, b.t, easeInOut);
    return {z: a.z + d, x: a.x, y: a.y};
  }
  const p = ramp(t, a.t, b.t, easeInOut);
  return {z: a.z + (b.z - a.z) * p, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p};
};

const PUNCH = 0.28;
const camera = (t: number) => {
  let i = 0;
  while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const cur = segLook(i, t);
  const key = KEYS[i];
  if (i > 0 && key.cut && t - key.t < PUNCH) {
    const prev = segLook(i - 1, key.t);
    const p = ramp(t, key.t, key.t + PUNCH, easeOut);
    const big = Math.abs(cur.z - prev.z) > 0.05 || Math.abs(cur.x - prev.x) > 80;
    return {
      z: prev.z + (cur.z - prev.z) * p,
      x: prev.x + (cur.x - prev.x) * p,
      y: prev.y + (cur.y - prev.y) * p,
      blur: (1 - p) * (big ? 9 : 3),
    };
  }
  return {...cur, blur: 0};
};

// impact shake (dates, years)
const SHAKES = [11.74, 16.88, 52.66, 54.88, FLYER_AT];
const shake = (t: number) => {
  let dx = 0;
  let dy = 0;
  for (const s of SHAKES) {
    const u = t - s;
    if (u < 0 || u > 0.35) continue;
    const amp = 14 * (1 - u / 0.35) ** 2;
    dx += Math.sin(u * 95) * amp;
    dy += Math.cos(u * 77) * amp * 0.7;
  }
  return {dx, dy};
};

const Footage: React.FC<{t: number}> = ({t}) => {
  const cam = camera(t);
  const S = FILL * cam.z;
  // keep the band covering the frame
  const hx = RW / 2 / S;
  const hy = RH / 2 / S;
  const cx = Math.min(Math.max(cam.x, hx), RW - hx);
  const cy = Math.min(Math.max(cam.y, BAND_TOP + hy), BAND_BOT - hy);
  const {dx, dy} = shake(t);
  const tx = RW / 2 - cx * S + dx;
  const ty = RH / 2 - cy * S + dy;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile('prophetic.mp4')}
        muted
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RW,
          height: RH,
          transformOrigin: '0 0',
          transform: `translate(${tx}px, ${ty}px) scale(${S})`,
          filter: cam.blur > 0.3 ? `blur(${cam.blur.toFixed(1)}px)` : undefined,
        }}
      />
    </AbsoluteFill>
  );
};

// the end flyer: shown whole over its own blurred copy, slow push
const FlyerEnd: React.FC<{t: number}> = ({t}) => {
  const u = t - FLYER_AT;
  const z = 0.93 + 0.04 * ramp(t, FLYER_AT, FLYER_AT + 2.6, easeInOut);
  const pop = ramp(t, FLYER_AT, FLYER_AT + 0.45, backOut);
  const {dx, dy} = shake(t);
  const sweep = interpolate(u, [0.25, 1.4], [-500, 1500], clamp);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <OffthreadVideo
        src={staticFile('prophetic.mp4')}
        muted
        style={{
          position: 'absolute',
          width: RW,
          height: RH,
          transform: 'scale(1.6)',
          filter: 'blur(40px) brightness(0.55) saturate(1.3)',
        }}
      />
      <AbsoluteFill
        style={{
          transform: `translate(${dx}px, ${dy}px) scale(${z * (0.9 + 0.1 * pop)})`,
          // crop the band 285..1635 (the flyer) and give it a frame
          clipPath: `inset(285px 0 285px 0 round 28px)`,
        }}
      >
        <OffthreadVideo src={staticFile('prophetic.mp4')} muted style={{width: RW, height: RH}} />
        <div
          style={{
            position: 'absolute',
            top: 285,
            left: sweep,
            width: 220,
            height: 1350,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)',
            transform: 'skewX(-18deg)',
            mixBlendMode: 'screen',
          }}
        />
      </AbsoluteFill>
      {/* white flash on the cut */}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(u, [0, 0.22], [0.75, 0], clamp)}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Captions — sentence case, karaoke highlight, phrase rises in with blur
// ---------------------------------------------------------------------------
const Captions: React.FC<{t: number}> = ({t}) => {
  const idx = PHRASES.findIndex((p, i) => {
    const start = p[0].s - 0.08;
    const next = PHRASES[i + 1];
    const end = next ? Math.min(next[0].s - 0.08, p[p.length - 1].e + 0.9) : p[p.length - 1].e + 0.6;
    return t >= start && t < end;
  });
  if (idx < 0 || t > FLYER_AT - 0.25) return null;
  const p = PHRASES[idx];
  const start = p[0].s - 0.08;
  const inP = ramp(t, start, start + 0.22);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1360,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        columnGap: 20,
        rowGap: 4,
        transform: `translateY(${(1 - inP) * 34}px)`,
        opacity: inP,
        filter: inP < 0.98 ? `blur(${(1 - inP) * 8}px)` : undefined,
      }}
    >
      {p.map((w, i) => (
        <CapWord key={i} w={w} t={t} />
      ))}
    </div>
  );
};

const CapWord: React.FC<{w: Word; t: number}> = ({w, t}) => {
  const said = t >= w.s - 0.04;
  const active = said && t < w.e + 0.1;
  const pop = ramp(t, w.s - 0.04, w.s + 0.14, backOut);
  const k = !!w.k;
  const base = said ? (k ? C.gold : '#ffffff') : 'rgba(255,255,255,0.55)';
  return (
    <span
      style={{
        position: 'relative',
        fontFamily: SANS,
        fontWeight: k ? 800 : 700,
        fontSize: k ? 82 : 74,
        lineHeight: 1.12,
        letterSpacing: -0.5,
        color: base,
        display: 'inline-block',
        transform: `scale(${said ? 1 + 0.12 * (1 - pop) * (k ? 1.6 : 0.6) + (active && k ? 0.04 : 0) : 1})`,
        textShadow: '0 4px 0 rgba(10,10,40,0.55), 0 0 26px rgba(10,10,40,0.85)',
        WebkitTextStroke: '1.5px rgba(10,10,40,0.35)',
        padding: '0 6px',
      }}
    >
      {active && k ? (
        <span
          style={{
            position: 'absolute',
            inset: '10px -4px 4px -4px',
            borderRadius: 16,
            background: `linear-gradient(100deg, ${C.violet}, ${C.magenta})`,
            opacity: 0.85 * pop,
            zIndex: -1,
            transform: `scaleX(${0.6 + 0.4 * pop})`,
          }}
        />
      ) : null}
      {w.w}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Pop-out cards (top third, over the wall)
// ---------------------------------------------------------------------------
const rise = (t: number, at: number, dist = 60, dur = 0.38) => {
  const p = ramp(t, at, at + dur);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * dist}px)`,
    filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined,
  } as React.CSSProperties;
};
const slam = (t: number, at: number) => {
  const p = ramp(t, at, at + 0.3, backOut);
  return {
    opacity: ramp(t, at, at + 0.08),
    transform: `scale(${2.2 - 1.2 * p})`,
    filter: p < 0.9 ? `blur(${(1 - p) * 14}px)` : undefined,
  } as React.CSSProperties;
};
const popIn = (t: number, at: number) => {
  const p = ramp(t, at, at + 0.3, backOut);
  return {opacity: ramp(t, at, at + 0.1), transform: `scale(${0.4 + 0.6 * p})`} as React.CSSProperties;
};

const Glass: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: 'linear-gradient(150deg, rgba(28,22,92,0.82), rgba(70,24,110,0.78))',
      border: '2px solid rgba(255,255,255,0.22)',
      borderRadius: 36,
      boxShadow: '0 24px 60px rgba(8,6,40,0.55), inset 0 1px 0 rgba(255,255,255,0.25)',
      padding: '26px 44px',
      ...style,
    }}
  >
    {children}
  </div>
);

const Chip: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({
  children,
  color = C.gold,
  style,
}) => (
  <div
    style={{
      display: 'inline-block',
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: 58,
      color: C.ink,
      background: color,
      borderRadius: 999,
      padding: '8px 34px 12px',
      boxShadow: '0 12px 30px rgba(8,6,40,0.45)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Twinkles: React.FC<{t: number; at: number; cx: number; cy: number; spread?: number}> = ({
  t,
  at,
  cx,
  cy,
  spread = 380,
}) => {
  const u = t - at;
  if (u < 0 || u > 2.4) return null;
  const pts = [
    [-1, -0.5, 26],
    [0.9, -0.7, 20],
    [1.05, 0.35, 30],
    [-0.85, 0.55, 18],
    [0.2, -1, 16],
    [-0.35, 0.95, 22],
  ];
  return (
    <>
      {pts.map(([x, y, r], i) => {
        const d = u - i * 0.06;
        const o = interpolate(d, [0, 0.15, 1.2, 2.0], [0, 1, 0.8, 0], clamp);
        const g = ramp(d, 0, 0.7);
        return (
          <Sparkle
            key={i}
            x={cx + x * spread * (0.75 + 0.25 * g)}
            y={cy + y * spread * 0.45 * (0.75 + 0.25 * g)}
            r={r * (0.5 + 0.5 * Math.sin(d * 7 + i) ** 2)}
            color={i % 2 ? C.gold : '#fff'}
            rot={d * 90}
            o={o}
          />
        );
      })}
    </>
  );
};

const CardLayer: React.FC<{children: React.ReactNode; t: number; from: number; to: number; top?: number}> = ({
  children,
  t,
  from,
  to,
  top = 150,
}) => {
  if (t < from - 0.05 || t > to + 0.05) return null;
  const out = ramp(t, to - 0.3, to, easeIn);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: 1 - out,
        transform: `translateY(${-out * 40}px) scale(${1 - out * 0.06})`,
        filter: out > 0.02 ? `blur(${out * 10}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const Cards: React.FC<{t: number}> = ({t}) => (
  <>
    {/* 0. opening tag */}
    <CardLayer t={t} from={0.2} to={3.9} top={170}>
      <div style={{...rise(t, 0.2), fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: 6, color: '#fff', opacity: 0.92}}>
        Faith Harvest Church
      </div>
      <div style={{...rise(t, 0.45), fontFamily: SCRIPT, fontSize: 64, color: C.gold, marginTop: -4}}>
        a word for the new year
      </div>
    </CardLayer>

    {/* 1. presence / direction / purpose */}
    <CardLayer t={t} from={5.7} to={8.3} top={190}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
        {[
          ['His presence', 5.74],
          ['His direction', 6.46],
          ['His purpose', 7.5],
        ].map(([s, at]) => (
          <div key={s as string} style={{...rise(t, at as number, 50, 0.3), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 84, color: '#fff', textShadow: '0 6px 30px rgba(10,8,50,0.8)'}}>
            {s}
          </div>
        ))}
      </div>
    </CardLayer>

    {/* 2. title */}
    <CardLayer t={t} from={9.95} to={11.62} top={170}>
      <Twinkles t={t} at={10.0} cx={540} cy={330} />
      <div style={{...rise(t, 9.95, 70, 0.45), fontFamily: SERIF, fontWeight: 700, fontSize: 150, color: '#fff', letterSpacing: -3, lineHeight: 1, textShadow: '0 10px 40px rgba(20,10,80,0.8)'}}>
        Prophetic
      </div>
      <div style={{...rise(t, 10.45, 50), display: 'flex', alignItems: 'baseline', gap: 20, marginTop: -6}}>
        <span style={{fontFamily: SCRIPT, fontWeight: 700, fontSize: 122, color: C.gold}}>prayer</span>
        <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 104, color: '#fff'}}>night</span>
      </div>
    </CardLayer>

    {/* 3. 31st December, 5 – 7 pm */}
    <CardLayer t={t} from={11.74} to={15.55} top={130}>
      <DateBlock t={t} at={11.74} day="Thursday" num="31" suf="st" month="December 2026" />
      <div style={{display: 'flex', gap: 18, marginTop: 20}}>
        <Chip style={popIn(t, 13.32)}>5 pm</Chip>
        <div style={{...popIn(t, 14.06), fontFamily: SANS, fontWeight: 700, fontSize: 58, color: '#fff', alignSelf: 'center'}}>to</div>
        <Chip style={popIn(t, 14.36)}>7 pm</Chip>
      </div>
    </CardLayer>

    {/* 4. 1st January 2027, 10 am – 1 pm */}
    <CardLayer t={t} from={16.88} to={21.7} top={130}>
      <DateBlock t={t} at={16.88} day="Friday" num="1" suf="st" month="January 2027" />
      <div style={{display: 'flex', gap: 18, marginTop: 20}}>
        <Chip color={C.sky} style={popIn(t, 19.62)}>10 am</Chip>
        <div style={{...popIn(t, 20.44), fontFamily: SANS, fontWeight: 700, fontSize: 58, color: '#fff', alignSelf: 'center'}}>to</div>
        <Chip color={C.sky} style={popIn(t, 20.76)}>1 pm</Chip>
      </div>
    </CardLayer>

    {/* 5. prayer & fasting + communion */}
    <CardLayer t={t} from={25.1} to={28.9} top={170}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
        <span style={{...rise(t, 25.15, 60), fontFamily: SERIF, fontWeight: 700, fontSize: 128, color: '#fff', letterSpacing: -2}}>Prayer</span>
        <span style={{...rise(t, 25.55, 60), fontFamily: SCRIPT, fontWeight: 700, fontSize: 92, color: C.gold}}>and</span>
      </div>
      <div style={{...rise(t, 25.8, 60), fontFamily: SERIF, fontWeight: 700, fontSize: 128, color: '#fff', letterSpacing: -2, marginTop: -18}}>
        fasting
      </div>
      <Chip color={C.cream} style={{...popIn(t, 28.0), marginTop: 18, fontSize: 50}}>
        + communion service
      </Chip>
    </CardLayer>

    {/* 6. God first */}
    <CardLayer t={t} from={32.84} to={34.5} top={200}>
      <Twinkles t={t} at={33.08} cx={540} cy={300} spread={300} />
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
        <span style={{...rise(t, 32.84, 40), fontFamily: SCRIPT, fontWeight: 700, fontSize: 96, color: C.gold}}>putting</span>
        <span style={{...slam(t, 33.06), fontFamily: SERIF, fontWeight: 800, fontSize: 150, color: '#fff'}}>God</span>
      </div>
      <div style={{...rise(t, 33.36, 40), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 110, color: '#fff', marginTop: -24}}>first</div>
    </CardLayer>

    {/* 7. lives, families, dreams, plans -> into His hands */}
    <CardLayer t={t} from={34.6} to={40.2} top={160}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, maxWidth: 900}}>
        {[
          ['our lives', 34.68, C.gold],
          ['families', 35.42, C.cream],
          ['dreams', 36.36, C.gold],
          ['plans', 37.04, C.cream],
        ].map(([s, at, col]) => (
          <Chip key={s as string} color={col as string} style={popIn(t, at as number)}>
            {s}
          </Chip>
        ))}
      </div>
      <div style={{...rise(t, 37.62, 50), fontFamily: SCRIPT, fontWeight: 700, fontSize: 104, color: '#fff', marginTop: 18, textShadow: '0 6px 30px rgba(10,8,50,0.8)'}}>
        into His hands
      </div>
    </CardLayer>

    {/* 8. bus services */}
    <CardLayer t={t} from={40.9} to={44.9} top={170}>
      <Glass style={{...popIn(t, 40.9), display: 'flex', alignItems: 'center', gap: 28}}>
        <BusIcon t={t} at={40.9} />
        <div>
          <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: '#fff', lineHeight: 1}}>Bus service</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.gold, marginTop: 8}}>will be arranged</div>
        </div>
      </Glass>
      <Chip style={{...popIn(t, 43.3), marginTop: 22}}>on 31st December</Chip>
    </CardLayer>

    {/* 9. mark your calendar */}
    <CardLayer t={t} from={45.2} to={49.0} top={150}>
      <CalendarIcon t={t} at={45.28} />
      <div style={{...rise(t, 45.5, 40), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 92, color: '#fff', marginTop: 14, textShadow: '0 6px 30px rgba(10,8,50,0.8)'}}>
        Mark your calendar
      </div>
      <div style={{...rise(t, 47.14, 30), fontFamily: SCRIPT, fontWeight: 700, fontSize: 72, color: C.gold, marginTop: 2}}>
        bring your family & loved ones
      </div>
    </CardLayer>

    {/* 10. end 2026 -> begin 2027 */}
    <CardLayer t={t} from={52.5} to={57.55} top={150}>
      <YearFlip t={t} />
      <div style={{...rise(t, 56.62, 40), fontFamily: SCRIPT, fontWeight: 700, fontSize: 88, color: C.gold, marginTop: 6}}>
        with Him at the center
      </div>
      <Twinkles t={t} at={56.76} cx={540} cy={420} spread={360} />
    </CardLayer>

    {/* 11. sign-off */}
    <CardLayer t={t} from={58.1} to={60.2} top={200}>
      <div style={{...rise(t, 58.1, 40), fontFamily: SCRIPT, fontWeight: 700, fontSize: 104, color: '#fff', textShadow: '0 6px 30px rgba(10,8,50,0.8)'}}>
        see you there!
      </div>
    </CardLayer>
  </>
);

const DateBlock: React.FC<{t: number; at: number; day: string; num: string; suf: string; month: string}> = ({
  t,
  at,
  day,
  num,
  suf,
  month,
}) => (
  <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 26}}>
    {/* shock ring */}
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 420,
        height: 420,
        marginLeft: -210,
        marginTop: -210,
        borderRadius: '50%',
        border: `6px solid ${C.gold}`,
        opacity: interpolate(t - at, [0, 0.05, 0.6], [0, 0.8, 0], clamp),
        transform: `scale(${0.3 + 1.4 * ramp(t, at, at + 0.6)})`,
      }}
    />
    <div style={{...slam(t, at), display: 'flex', alignItems: 'flex-start'}}>
      <span style={{fontFamily: SERIF, fontWeight: 800, fontSize: 260, lineHeight: 0.9, color: '#fff', letterSpacing: -8, textShadow: '0 14px 50px rgba(20,10,80,0.85)'}}>{num}</span>
      <span style={{fontFamily: SERIF, fontWeight: 700, fontSize: 90, color: C.gold, marginTop: 18}}>{suf}</span>
    </div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <span style={{...rise(t, at + 0.2, 30), fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.gold}}>{day}</span>
      <span style={{...rise(t, at + 0.35, 30), fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 70, color: '#fff', lineHeight: 1}}>
        {month.split(' ')[0]}
      </span>
      <span style={{...rise(t, at + 0.5, 30), fontFamily: SANS, fontWeight: 700, fontSize: 48, color: '#fff', opacity: 0.85}}>{month.split(' ')[1]}</span>
    </div>
  </div>
);

const YearFlip: React.FC<{t: number}> = ({t}) => {
  const A = 52.66;
  const B = 54.88;
  const flip = ramp(t, B - 0.05, B + 0.3, backOut);
  const label = t < B - 0.05 ? 'End' : 'Begin';
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{...rise(t, label === 'End' ? 52.4 : B, 30), fontFamily: SCRIPT, fontWeight: 700, fontSize: 84, color: C.gold, marginBottom: -20}}>
        {label === 'End' ? 'end' : 'begin'}
      </div>
      <div style={{...slam(t, A), display: 'flex', fontFamily: SERIF, fontWeight: 800, fontSize: 230, color: '#fff', letterSpacing: -6, lineHeight: 1, textShadow: '0 14px 50px rgba(20,10,80,0.85)'}}>
        <span>202</span>
        <span style={{position: 'relative', display: 'inline-block', width: 130, height: 240, overflow: 'hidden'}}>
          <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-flip * 240}px)`, opacity: 1 - flip}}>6</span>
          <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - flip) * 240}px)`, color: C.gold}}>7</span>
        </span>
      </div>
    </div>
  );
};

const BusIcon: React.FC<{t: number; at: number}> = ({t, at}) => {
  const drive = interpolate(t - at, [0, 0.5], [-60, 0], {...clamp, easing: easeOut});
  const bob = Math.sin((t - at) * 14) * 2;
  return (
    <svg width={150} height={130} viewBox="0 0 150 130" style={{transform: `translate(${drive}px, ${bob}px)`}}>
      <rect x={8} y={10} width={134} height={92} rx={20} fill={C.gold} />
      <rect x={20} y={22} width={50} height={36} rx={6} fill={C.navy} />
      <rect x={80} y={22} width={50} height={36} rx={6} fill={C.navy} />
      <rect x={8} y={70} width={134} height={10} fill="#E0A92E" />
      <circle cx={38} cy={104} r={15} fill={C.ink} />
      <circle cx={112} cy={104} r={15} fill={C.ink} />
      <circle cx={38} cy={104} r={6} fill="#bbb" />
      <circle cx={112} cy={104} r={6} fill="#bbb" />
      <circle cx={132} cy={88} r={5} fill="#fff" />
    </svg>
  );
};

const CalendarIcon: React.FC<{t: number; at: number}> = ({t, at}) => {
  const p = ramp(t, at, at + 0.35, backOut);
  const tick = ramp(t, at + 0.35, at + 0.75);
  return (
    <div style={{opacity: ramp(t, at, at + 0.1), transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -12}deg)`, display: 'flex', gap: 22}}>
      {[
        ['Dec', '31', C.magenta],
        ['Jan', '1', C.violet],
      ].map(([m, d, col], i) => (
        <div key={m} style={{width: 210, borderRadius: 26, overflow: 'hidden', background: '#fff', boxShadow: '0 18px 44px rgba(8,6,40,0.55)', position: 'relative'}}>
          <div style={{background: col, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 40, textAlign: 'center', padding: '8px 0'}}>{m}</div>
          <div style={{fontFamily: SERIF, fontWeight: 800, fontSize: 120, color: C.ink, textAlign: 'center', lineHeight: 1.1}}>{d}</div>
          <svg width={210} height={170} viewBox="0 0 210 170" style={{position: 'absolute', left: 0, top: 50}}>
            <circle
              cx={105}
              cy={78}
              r={64}
              fill="none"
              stroke={C.magenta}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={420}
              strokeDashoffset={420 * (1 - ramp(t, at + 0.35 + i * 0.25, at + 0.8 + i * 0.25))}
              transform="rotate(-100 105 78)"
              opacity={tick > 0 ? 0.9 : 0}
            />
          </svg>
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Grade + vignette + top/bottom gradient for legibility
// ---------------------------------------------------------------------------
const Grade: React.FC<{t: number}> = ({t}) => {
  // a soft violet light-leak that blooms on the big moments
  const leak = Math.max(
    envelope(t, 9.9, 11.4, 0.3, 0.8),
    envelope(t, 33.0, 34.4, 0.25, 0.8),
    envelope(t, 54.85, 57.3, 0.25, 1.2),
  );
  return (
    <>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(11,13,46,0.62) 0%, rgba(11,13,46,0.0) 34%, rgba(11,13,46,0.0) 60%, rgba(11,13,46,0.78) 100%)',
        }}
      />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(5,5,30,0.55)'}} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(70% 40% at 80% 18%, rgba(212,60,154,${0.45 * leak}), transparent 70%), radial-gradient(60% 35% at 10% 30%, rgba(107,63,214,${0.4 * leak}), transparent 70%)`,
          mixBlendMode: 'screen',
        }}
      />
    </>
  );
};

// ---------------------------------------------------------------------------
// Sound effects (ElevenLabs text-to-sound v3). `pre` = seconds of lead-in
// before the transient, so the hit lands on the word.
// ---------------------------------------------------------------------------
type Sfx = {at: number; file: string; vol: number; pre?: number};
const SFX: Sfx[] = [
  {at: 0.2, file: 'whoosh-hi', vol: 0.25, pre: 0.3},
  {at: 5.74, file: 'pop', vol: 0.55, pre: 0.03},
  {at: 6.46, file: 'pop2', vol: 0.45, pre: 0.06},
  {at: 7.5, file: 'pop', vol: 0.55, pre: 0.03},
  {at: 9.5, file: 'whoosh', vol: 0.32, pre: 0.36},
  {at: 9.95, file: 'shimmer', vol: 0.9, pre: 0.2},
  {at: 11.74, file: 'impact', vol: 0.42, pre: 0.1},
  {at: 13.32, file: 'pop', vol: 0.6, pre: 0.03},
  {at: 14.36, file: 'pop2', vol: 0.5, pre: 0.06},
  {at: 15.6, file: 'whoosh-hi', vol: 0.22, pre: 0.3},
  {at: 16.88, file: 'impact', vol: 0.42, pre: 0.1},
  {at: 19.62, file: 'pop', vol: 0.6, pre: 0.03},
  {at: 20.76, file: 'pop2', vol: 0.5, pre: 0.06},
  {at: 25.15, file: 'whoosh', vol: 0.32, pre: 0.36},
  {at: 28.0, file: 'ding', vol: 0.3},
  {at: 28.9, file: 'whoosh-hi', vol: 0.2, pre: 0.3},
  {at: 33.06, file: 'shimmer', vol: 0.75, pre: 0.2},
  {at: 34.68, file: 'pop', vol: 0.55, pre: 0.03},
  {at: 35.42, file: 'pop2', vol: 0.45, pre: 0.06},
  {at: 36.36, file: 'pop', vol: 0.55, pre: 0.03},
  {at: 37.04, file: 'pop2', vol: 0.45, pre: 0.06},
  {at: 40.9, file: 'whoosh', vol: 0.3, pre: 0.36},
  {at: 41.0, file: 'ding', vol: 0.28},
  {at: 43.3, file: 'pop', vol: 0.55, pre: 0.03},
  {at: 45.28, file: 'ding', vol: 0.34},
  {at: 52.66, file: 'impact', vol: 0.38, pre: 0.1},
  {at: 54.88, file: 'whoosh', vol: 0.3, pre: 0.36},
  {at: 54.9, file: 'impact', vol: 0.32, pre: 0.1},
  {at: 56.76, file: 'shimmer', vol: 0.7, pre: 0.2},
  {at: FLYER_AT - 2.27, file: 'riser', vol: 0.45},
  {at: FLYER_AT, file: 'impact', vol: 0.4, pre: 0.1},
  {at: FLYER_AT + 0.05, file: 'shimmer', vol: 0.6, pre: 0.2},
];

const SfxTrack: React.FC = () => (
  <>
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, Math.round((s.at - (s.pre ?? 0)) * RFPS))} durationInFrames={90} layout="none">
        <Audio src={staticFile(`sfx/${s.file}.mp3`)} volume={s.vol} />
      </Sequence>
    ))}
  </>
);

// ---------------------------------------------------------------------------
export const Prophetic: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / RFPS;
  const flyer = t >= FLYER_AT;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {flyer ? <FlyerEnd t={t} /> : <Footage t={t} />}
      {flyer ? null : <Grade t={t} />}
      {flyer ? null : <Cards t={t} />}
      <Captions t={t} />
      {/* audio: the original speech (stream from the source) + sfx */}
      <Audio src={staticFile('prophetic.mp4')} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
