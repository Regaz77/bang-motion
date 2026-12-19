// Style B — "Reference+": the reference edit's language (full-height flyer
// panel flush right, gold ellipse with sparkles circling key info, whip-blur
// cuts, outline-letter title) pushed further: letters whip in and fill with
// gold, the panel whips in with a light edge, ellipses orbit a comet,
// condensed-caps callouts with outline echoes, light-leak flashes on whips.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BIG_WORDS, FLYERS, HEADLINES, SIDE_STATEMENTS, type FlyerMoment, type Headline, type SideStatement} from '../timeline';
import {
  CUTS,
  Footage,
  INTRO_END,
  OrbitEllipse,
  W,
  H,
  easeIn,
  easeInOut,
  easeOut,
  envelope,
  ramp,
  refToSrc,
  whipAt,
} from './kit';
import {HIGHLIGHTS} from './highlights';

// The closing line ("Let's have a wonderful service in the presence of God. Be
// blessed.") exists only in the reference edit, so its last stretch is played
// from the reference itself (public/ref-tail.mp4 = reference from 136.2 s):
// a clean shot of the speaker, then its "Connect with us" outro.
const TAIL_FILE_START = 136.2; // reference seconds where ref-tail.mp4 begins
export const TAIL_CUT = 136.47; // reference seconds: cut on the blurriest frame of its whip
const TAIL_CUT_SRC = refToSrc(TAIL_CUT);
const WHIP_CUTS = [...CUTS.filter((c) => c < 19 || c > 26), TAIL_CUT_SRC];

// closing callouts, given in REFERENCE seconds (words from the reference transcript)
const r2s = (r: number) => refToSrc(r);
const CLOSING: Headline[] = [
  {
    from: r2s(137.2),
    to: r2s(139.55),
    words: [
      {at: r2s(137.42), text: 'A'},
      {at: r2s(137.42), text: 'wonderful'},
      {at: r2s(137.68), text: 'service'},
      {at: r2s(138.18), text: 'in'},
      {at: r2s(138.42), text: 'the'},
      {at: r2s(138.52), text: 'presence', accent: true},
      {at: r2s(138.78), text: 'of', accent: true},
      {at: r2s(139.06), text: 'God', accent: true},
    ],
  },
  {
    from: r2s(139.6),
    to: r2s(140.6),
    words: [
      {at: r2s(139.72), text: 'Be', accent: true},
      {at: r2s(139.8), text: 'blessed', accent: true},
    ],
  },
];

const GOLD = '#F5D27A';
const GOLD2 = '#D9A441';
const CREAM = '#FFF8EC';
const TEAL = '#0E3B4A';
const COND = 'Big Shoulders Display';

// ---------------------------------------------------------------------------
// camera — shots in SOURCE seconds; inDur/outDur 0 = change hidden by a whip cut
// ---------------------------------------------------------------------------
type Shot = {from: number; to: number; dx: number; s: number; dy?: number; inDur?: number; outDur?: number};
const SHOTS: Shot[] = [
  // flyer 1: two speakers — zoom onto the left speaker, panel covers the right
  {from: 11.2, to: 16.55, dx: 60, s: 1.32, dy: 40, outDur: 0},
  {from: 16.55, to: 19.5, dx: -470, s: 1.04, inDur: 0},
  // big statements: speaker pushed left
  ...SIDE_STATEMENTS.map((s) => ({from: s.from, to: s.to, dx: -380, s: 1.08})),
  // later flyers: speaker pushed left of the panel; back-to-back flyers share
  // one camera move so the speaker doesn't swing out and back between panels
  ...FLYERS.slice(1)
    .map((f) => ({from: f.from - 0.1, to: f.to, dx: -470, s: 1.04}))
    .reduce<Shot[]>((acc, s) => {
      const prev = acc[acc.length - 1];
      if (prev && s.from - prev.to < 1.0) prev.to = s.to;
      else acc.push({...s});
      return acc;
    }, []),
];

const cameraAt = (ts: number) => {
  let dx = 0;
  let dy = 0;
  let ds = 0;
  for (const s of SHOTS) {
    const inD = s.inDur ?? 0.8;
    const outD = s.outDur ?? 0.6;
    const i = inD === 0 ? (ts >= s.from ? 1 : 0) : ramp(ts, s.from, s.from + inD, easeInOut);
    const o = outD === 0 ? (ts >= s.to ? 1 : 0) : ramp(ts, s.to - outD, s.to, easeInOut);
    const e = i * (1 - o);
    dx += s.dx * e;
    dy += (s.dy ?? 0) * e;
    ds += (s.s - 1 + 0.03 * ramp(ts, s.from, s.to, (x) => x)) * e;
  }
  const w = whipAt(ts, WHIP_CUTS);
  return {dx: dx + w.dx, dy, scale: 1 + ds + (w.scale - 1), blurX: w.blurX};
};

// ---------------------------------------------------------------------------
// Title intro — outline letters whip in, gold fills through them
// ---------------------------------------------------------------------------
export const Intro: React.FC<{t: number; dateLine: string; end?: number}> = ({t, dateLine, end = INTRO_END}) => {
  const INTRO_END_ = end;
  if (t > INTRO_END_ + 0.5) return null;
  const out = ramp(t, INTRO_END_ - 0.45, INTRO_END_ + 0.35, easeIn);
  const letters = 'SUNDAY'.split('');
  const fill = ramp(t, 1.5, 2.6, easeInOut);
  const bar = ramp(t, 1.0, 1.7, easeOut);
  const line2 = `FAITH HARVEST CHURCH  ·  ${dateLine}`;
  const typed = Math.floor(ramp(t, 2.0, 3.6, (x) => x) * line2.length);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* teal bokeh ground (the reference's color, deepened) */}
      <AbsoluteFill
        style={{
          opacity: 1 - ramp(t, INTRO_END_ - 0.2, INTRO_END_ + 0.3),
          background: `radial-gradient(70% 80% at 30% 30%, #1d6a7c 0%, ${TEAL} 55%, #071c26 100%)`,
        }}
      >
        {Array.from({length: 18}).map((_, i) => {
          const r = 60 + ((i * 53) % 160);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: ((i * 331) % 2100) - 90 + Math.sin(t * 0.4 + i) * 40,
                top: ((i * 197) % 1200) - 60 + Math.cos(t * 0.3 + i) * 30,
                width: r,
                height: r,
                borderRadius: '50%',
                background: i % 3 === 0 ? 'rgba(245,210,122,0.18)' : 'rgba(170,230,240,0.10)',
                filter: 'blur(8px)',
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${1 + out * 2.2})`,
          opacity: 1 - out,
          filter: `blur(${out * 16}px)`,
        }}
      >
        <div style={{display: 'flex', gap: 26}}>
          {letters.map((ch, i) => {
            const p = ramp(t, 0.15 + i * 0.09, 0.65 + i * 0.09);
            const f = Math.min(1, Math.max(0, fill * (letters.length + 1) - i));
            return (
              <div key={i} style={{position: 'relative', fontFamily: COND, fontWeight: 800, fontSize: 250, lineHeight: 1}}>
                <span
                  style={{
                    display: 'inline-block',
                    color: 'transparent',
                    WebkitTextStroke: `3px ${CREAM}`,
                    transform: `translateX(${(1 - p) * 420}px) skewX(${(1 - p) * -18}deg)`,
                    filter: `blur(${(1 - p) * 18}px)`,
                    opacity: p,
                  }}
                >
                  {ch}
                </span>
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    background: `linear-gradient(180deg, #FFF1C4, ${GOLD} 45%, ${GOLD2})`,
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                    clipPath: `inset(${(1 - f) * 100}% 0 0 0)`,
                    opacity: p,
                  }}
                >
                  {ch}
                </span>
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 14,
            padding: '10px 0',
            width: 1000 * bar,
            overflow: 'hidden',
            background: CREAM,
            textAlign: 'center',
            fontFamily: 'Outfit',
            fontWeight: 600,
            fontSize: 34,
            letterSpacing: '0.85em',
            color: TEAL,
            whiteSpace: 'nowrap',
          }}
        >
          ANNOUNCEMENTS
        </div>
        <div
          style={{
            marginTop: 26,
            height: 50,
            fontFamily: 'Outfit',
            fontWeight: 600,
            fontSize: 38,
            letterSpacing: '0.2em',
            color: CREAM,
            whiteSpace: 'pre',
          }}
        >
          {line2.slice(0, typed)}
          <span style={{opacity: Math.sin(t * 12) > 0 && typed < line2.length ? 1 : 0, color: GOLD}}>|</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Flyer panel — full height, flush right, whips in with a light edge
// ---------------------------------------------------------------------------
export const FlyerPanel: React.FC<{f: FlyerMoment; t: number; index: number}> = ({f, t, index}) => {
  if (t < f.from - 0.05 || t > f.to + 0.3) return null;
  const pw = H * f.aspect;
  const inP = ramp(t, f.from, f.from + 0.42, easeOut);
  const outP = ramp(t, f.to - 0.1, f.to + 0.25, easeIn);
  const x = (1 - inP) * (pw + 120) + outP * (pw + 120);
  const blur = (1 - inP) * 40 + outP * 40;
  const zoom = 1.08 - 0.08 * ramp(t, f.from, f.to, (v) => v);
  const edgeGlow = 0.5 + 0.5 * Math.sin((t - f.from) * 2.2);
  const hl = HIGHLIGHTS[f.src + '#' + index] ?? HIGHLIGHTS[f.src] ?? [];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={`pw${index}`} x="-30%" y="0" width="160%" height="100%">
          <feGaussianBlur stdDeviation={`${blur} 0`} />
        </filter>
      </svg>
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: pw,
          height: H,
          transform: `translateX(${x}px)`,
          filter: blur > 0.5 ? `url(#pw${index})` : undefined,
          boxShadow: '-30px 0 80px rgba(0,0,0,0.55)',
          overflow: 'hidden',
        }}
      >
        <Img src={staticFile(f.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
        <svg width={pw} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {hl.map((h, k) => {
            const cx = ((h.box[0] + h.box[2]) / 2) * pw;
            const cy = ((h.box[1] + h.box[3]) / 2) * H;
            // keep the ellipse in step with the image zoom (scaled about the centre)
            const zx = (cx - pw / 2) * zoom + pw / 2;
            const zy = (cy - H / 2) * zoom + H / 2;
            return (
              <OrbitEllipse
                key={k}
                t={t}
                at={h.at}
                to={Math.min(h.to, f.to - 0.05)}
                cx={zx}
                cy={zy}
                rx={((h.box[2] - h.box[0]) / 2) * pw * 1.1 * zoom}
                ry={((h.box[3] - h.box[1]) / 2) * H * 1.35 * zoom}
                color={h.color ?? GOLD}
              />
            );
          })}
        </svg>
      </div>
      {/* light edge */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: pw - 3 + x,
          width: 6,
          background: `linear-gradient(180deg, transparent, ${GOLD} 30%, #fff 50%, ${GOLD} 70%, transparent)`,
          boxShadow: `0 0 ${20 + 20 * edgeGlow}px ${GOLD}`,
          opacity: inP * (1 - outP),
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Callouts — condensed caps, outline echoes, gold bar
// ---------------------------------------------------------------------------
export const Callout: React.FC<{h: Headline; t: number}> = ({h, t}) => {
  if (t < h.from - 0.1 || t > h.to + 0.1) return null;
  const out = ramp(t, h.to - 0.35, h.to, easeIn);
  const bg = envelope(t, h.from - 0.2, h.to, 0.5, 0.4);
  const bar = ramp(t, h.from, h.from + 0.6, easeInOut);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: bg,
          background: 'linear-gradient(to top, rgba(7,28,38,0.85) 0%, rgba(7,28,38,0.35) 30%, rgba(7,28,38,0) 50%)',
        }}
      />
      <div style={{position: 'absolute', left: 110, bottom: 110}}>
        <div style={{width: 120 * bar * (1 - out), height: 8, background: GOLD, marginBottom: 18}} />
        <div style={{display: 'flex', gap: 22, flexWrap: 'wrap', maxWidth: 1500}}>
          {h.words.map((w, i) => {
            const p = ramp(t, w.at - 0.05, w.at + 0.35);
            return (
              <div key={i} style={{position: 'relative', fontFamily: COND, fontWeight: 800, fontSize: 118, lineHeight: 0.95, textTransform: 'uppercase'}}>
                {/* outline echo trailing behind */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    color: 'transparent',
                    WebkitTextStroke: `2px ${w.accent ? GOLD : CREAM}`,
                    opacity: p * (1 - p) * 2.2 * (1 - out),
                    transform: `translateX(${(1 - p) * 60 + 24}px)`,
                  }}
                >
                  {w.text}
                </span>
                <span
                  style={{
                    display: 'inline-block',
                    color: w.accent ? GOLD : CREAM,
                    opacity: p * (1 - out),
                    transform: `translateX(${(1 - p) * -50 - out * 40}px)`,
                    filter: `blur(${(1 - p) * 12 + out * 10}px)`,
                    textShadow: '0 6px 30px rgba(0,0,0,0.5)',
                  }}
                >
                  {w.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Statement: React.FC<{s: SideStatement; t: number}> = ({s, t}) => {
  if (t < s.from - 0.1 || t > s.to + 0.1) return null;
  const out = ramp(t, s.to - 0.35, s.to, easeIn);
  const stage = envelope(t, s.from, s.to, 0.8, 0.5);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: stage,
          background: 'linear-gradient(to left, rgba(7,28,38,0.9) 0%, rgba(7,28,38,0.55) 38%, rgba(7,28,38,0) 62%)',
        }}
      />
      <div style={{position: 'absolute', right: 110, top: 0, bottom: 0, width: 860, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end'}}>
        {s.kicker && (
          <div style={{fontFamily: 'Caveat', fontWeight: 700, fontSize: 64, color: GOLD, marginBottom: 6, transform: 'rotate(-3deg)', opacity: ramp(t, s.kicker[0].at, s.kicker[0].at + 0.4) * (1 - out)}}>
            {s.kicker.map((w) => w.text).join(' ')}
          </div>
        )}
        {s.lines.map((line, li) => (
          <div key={li} style={{display: 'flex', gap: 20, justifyContent: 'flex-end'}}>
            {line.map((w, i) => {
              const p = ramp(t, w.at - 0.05, w.at + 0.35);
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: COND,
                    fontWeight: 800,
                    fontSize: 128,
                    lineHeight: 0.98,
                    textTransform: 'uppercase',
                    color: w.accent ? 'transparent' : CREAM,
                    WebkitTextStroke: w.accent ? `3px ${GOLD}` : undefined,
                    background: w.accent ? `linear-gradient(180deg, #FFF1C4, ${GOLD} 50%, ${GOLD2})` : undefined,
                    WebkitBackgroundClip: w.accent ? 'text' : undefined,
                    opacity: p * (1 - out),
                    transform: `translateY(${(1 - p) * 60}px)`,
                    filter: `blur(${(1 - p) * 10 + out * 10}px)`,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Broll: React.FC<{t: number}> = ({t}) => {
  const b = BIG_WORDS.find((x) => t >= x.from - 0.05 && t <= x.to + 0.05);
  const first = BIG_WORDS[0];
  const last = BIG_WORDS[BIG_WORDS.length - 1];
  const bg = envelope(t, first.from - 0.3, last.to + 0.2, 0.3, 0.3);
  if (bg <= 0) return null;
  const idx = b ? BIG_WORDS.indexOf(b) : 0;
  const inP = b ? ramp(t, b.from, b.from + 0.22) : 0;
  const outP = b ? ramp(t, b.to - 0.12, b.to, easeIn) : 1;
  const text = b?.text.toUpperCase() ?? '';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{opacity: bg, background: 'linear-gradient(to top, rgba(7,28,38,0.85), rgba(7,28,38,0) 55%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center'}}>
        {[2, 1].map((k) => (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              fontFamily: COND,
              fontWeight: 800,
              fontSize: 170,
              lineHeight: 1,
              color: 'transparent',
              WebkitTextStroke: `2px ${idx % 2 ? GOLD : CREAM}`,
              opacity: 0.35 / k * inP * (1 - outP),
              transform: `translateX(${(idx % 2 ? -1 : 1) * k * 40 * (1 - inP * 0.6)}px) translateY(${-k * 6}px)`,
            }}
          >
            {text}
          </div>
        ))}
        <div
          style={{
            position: 'relative',
            fontFamily: COND,
            fontWeight: 800,
            fontSize: 170,
            lineHeight: 1,
            color: idx % 2 ? GOLD : CREAM,
            textShadow: '0 8px 40px rgba(0,0,0,0.6)',
            transform: `translateX(${(idx % 2 ? 1 : -1) * (1 - inP) * 160}px) scale(${1.06 - 0.06 * inP})`,
            filter: `blur(${(1 - inP) * 16 + outP * 12}px)`,
            opacity: inP * (1 - outP),
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** warm light leak that flashes on each whip */
const Leak: React.FC<{ts: number}> = ({ts}) => {
  let a = 0;
  WHIP_CUTS.forEach((c) => {
    const d = Math.abs(ts - c);
    if (d < 0.25) a = Math.max(a, (1 - d / 0.25) ** 2);
  });
  FLYERS.forEach((f) => {
    const d = Math.abs(ts - f.from - 0.1);
    if (d < 0.25) a = Math.max(a, 0.7 * (1 - d / 0.25) ** 2);
  });
  if (a < 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        opacity: a * 0.75,
        mixBlendMode: 'screen',
        background: 'radial-gradient(50% 80% at 85% 40%, rgba(255,190,110,0.9), rgba(255,120,60,0.35) 40%, transparent 70%)',
        pointerEvents: 'none',
      }}
    />
  );
};

// "20 Dec" edit (Dec20.tsx): new presenter for the intro, Harvest Prayer Home
// and outro, refreshed Prophetic Night flyer. The old intro/closing overlays
// are dropped and the soundtrack comes from the parent composition.
export type PanelProps = {
  variant?: '13dec' | '20dec' | 'ann20';
  /** drawn above the footage + overlays, below the title intro */
  introLayer?: React.ReactNode;
};
const FLYER_SWAP_20: Record<string, string> = {'flyers/prophetic-prayer-night.jpg': 'flyers/prophetic-prayer-night-v2.jpg'};

export const Panel: React.FC<PanelProps> = ({variant = '13dec', introLayer}) => {
  // ann20: the editor's 20 Dec cut — overlays only (intro/audio come from Ann20.tsx), original flyers
  const dec20 = variant !== '13dec';
  const flyers = variant === '20dec' ? FLYERS.map((f) => ({...f, src: FLYER_SWAP_20[f.src] ?? f.src})) : FLYERS;
  const headlines = dec20 ? HEADLINES.filter((h) => h.from > 6.4) : [...HEADLINES, ...CLOSING];
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ts = refToSrc(t);
  const cam = cameraAt(ts);
  // intro → footage: a whip that lands on the first shot
  const introWhip = 1 - ramp(t, INTRO_END - 0.2, INTRO_END + 0.35, easeOut);
  return (
    <AbsoluteFill style={{backgroundColor: '#071c26'}}>
      <Footage
        cam={{
          dx: cam.dx + introWhip * 300,
          dy: cam.dy,
          scale: cam.scale + introWhip * 0.15,
          blurX: (cam.blurX ?? 0) + introWhip * 60,
        }}
      />
      {dec20 ? null : (
        <Sequence from={Math.round(TAIL_CUT * fps)}>
          <OffthreadVideo src={staticFile('ref-tail.mp4')} startFrom={Math.round((TAIL_CUT - TAIL_FILE_START) * fps)} muted />
        </Sequence>
      )}
      <Broll t={ts} />
      {headlines.map((h, i) => (
        <Callout key={i} h={h} t={ts} />
      ))}
      {SIDE_STATEMENTS.map((s, i) => (
        <Statement key={i} s={s} t={ts} />
      ))}
      {flyers.map((f, i) => (
        <FlyerPanel key={i} f={f} t={ts} index={i} />
      ))}
      <Leak ts={ts} />
      {introLayer}
      {variant === 'ann20' ? null : <Intro t={t} dateLine={dec20 ? '20 DECEMBER 2026' : '13 DECEMBER 2026'} />}
      {dec20 ? null : <Audio src={staticFile('ref-audio.m4a')} />}
    </AbsoluteFill>
  );
};

export const _W = W;
