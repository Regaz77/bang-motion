// Style C — "Bold pop": the logo's orange + blue as solid color blocks that wipe
// across cuts, flyers dropped in as tilted stickers with a slapped-on date badge,
// Anton caps on color slabs, b-roll words that slam in.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BIG_WORDS, FLYERS, HEADLINES, SIDE_STATEMENTS, type FlyerMoment, type Headline, type SideStatement} from '../timeline';
import {CUTS, Footage, INTRO_END, W, H, backOut, easeIn, easeInOut, easeOut, ramp, refToSrc} from './kit';

const ORANGE = '#F2832B';
const BLUE = '#1E56C8';
const INK = '#0E1530';
const CREAM = '#FFF4E2';
const SUN = '#FFD23F';

// date badges slapped onto each flyer (source seconds)
const BADGES: Record<number, {at: number; top: string; bottom: string}> = {
  0: {at: 12.2, top: '22', bottom: 'DEC'},
  1: {at: 47.8, top: '4PM', bottom: '22 DEC'},
};

// ---------------------------------------------------------------------------
type Shot = {from: number; to: number; dx: number; s: number};
const SHOTS: Shot[] = [
  ...FLYERS.map((f) => ({from: f.from - 0.15, to: f.to, dx: f.side === 'left' ? f.push + 20 : -f.push - 20, s: 1.06})),
  ...SIDE_STATEMENTS.map((s) => ({from: s.from, to: s.to, dx: -380, s: 1.1})),
];
const cameraAt = (ts: number) => {
  let dx = 0;
  let ds = 0;
  for (const s of SHOTS) {
    // snappy, slightly overshooting moves
    const e = ramp(ts, s.from, s.from + 0.55, backOut) * (1 - ramp(ts, s.to - 0.45, s.to, easeInOut));
    dx += s.dx * e;
    ds += (s.s - 1) * e;
  }
  // small punch-in on every cut (pop energy)
  CUTS.forEach((c) => {
    const d = ts - c;
    if (d >= 0 && d < 0.35) ds += 0.06 * (1 - d / 0.35) ** 2;
  });
  return {dx, scale: 1 + ds};
};

// ---------------------------------------------------------------------------
// Color-block wipe across cuts: orange then blue slabs sweep diagonally
// ---------------------------------------------------------------------------
const Wipe: React.FC<{ts: number}> = ({ts}) => {
  const c = CUTS.filter((x) => x < 19.5 || x > 26.5).find((x) => Math.abs(ts - x) < 0.3);
  if (c === undefined) return null;
  const p = (ts - (c - 0.3)) / 0.6; // 0..1 across the cut
  const slab = (color: string, delay: number, i: number) => {
    const q = Math.min(1, Math.max(0, (p - delay) / 0.7));
    const x = -W * 1.4 + q * W * 2.8;
    return (
      <div
        key={i}
        style={{
          position: 'absolute',
          top: -300,
          bottom: -300,
          left: x,
          width: W * 0.55,
          background: color,
          transform: 'skewX(-18deg)',
        }}
      />
    );
  };
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{[slab(ORANGE, 0, 0), slab(BLUE, 0.12, 1), slab(SUN, 0.24, 2)]}</AbsoluteFill>;
};

// ---------------------------------------------------------------------------
const Intro: React.FC<{t: number}> = ({t}) => {
  if (t > INTRO_END + 0.6) return null;
  const blockA = ramp(t, 0, 0.45, easeOut);
  const blockB = ramp(t, 0.25, 0.75, easeOut);
  const big = t * 120; // SUNDAY slides continuously
  const sticker = ramp(t, 1.4, 1.9, backOut);
  const badge = ramp(t, 2.3, 2.75, backOut);
  const name = ramp(t, 2.9, 3.4, easeOut);
  // exit: blue panel wipes up to reveal the footage
  const exit = ramp(t, INTRO_END - 0.45, INTRO_END + 0.25, easeInOut);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', clipPath: `inset(0 0 ${exit * 100}% 0)`}}>
      <AbsoluteFill style={{background: CREAM}} />
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: W * 0.62 * blockA, background: ORANGE}} />
      <div style={{position: 'absolute', right: 0, top: 0, height: H * 0.48 * blockB, width: W * 0.38, background: BLUE}} />
      <div
        style={{
          position: 'absolute',
          left: 140 - big,
          top: 230,
          fontFamily: 'Anton',
          fontSize: 520,
          lineHeight: 1,
          color: INK,
          letterSpacing: '0.02em',
          whiteSpace: 'nowrap',
          opacity: ramp(t, 0.3, 0.6),
        }}
      >
        SUNDAY SUNDAY
      </div>
      <div
        style={{
          position: 'absolute',
          left: 260,
          top: 640,
          padding: '6px 34px 14px',
          background: CREAM,
          border: `6px solid ${INK}`,
          borderRadius: 18,
          fontFamily: 'Caveat',
          fontWeight: 700,
          fontSize: 120,
          color: BLUE,
          transform: `rotate(-6deg) scale(${sticker})`,
          boxShadow: `10px 10px 0 ${INK}`,
        }}
      >
        announcements
      </div>
      <div
        style={{
          position: 'absolute',
          right: 200,
          top: 120,
          width: 290,
          height: 290,
          borderRadius: '50%',
          background: SUN,
          border: `6px solid ${INK}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `rotate(${12 - badge * 4}deg) scale(${badge})`,
          fontFamily: 'Anton',
          color: INK,
          boxShadow: `10px 10px 0 ${INK}`,
        }}
      >
        <div style={{fontSize: 130, lineHeight: 1}}>13</div>
        <div style={{fontSize: 56, lineHeight: 1}}>DEC</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 270,
          bottom: 90,
          fontFamily: 'Outfit',
          fontWeight: 600,
          fontSize: 46,
          letterSpacing: '0.12em',
          color: INK,
          opacity: name,
          transform: `translateX(${(1 - name) * -60}px)`,
        }}
      >
        FAITH HARVEST CHURCH
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
const Sticker: React.FC<{f: FlyerMoment; t: number; index: number}> = ({f, t, index}) => {
  if (t < f.from - 0.05 || t > f.to + 0.3) return null;
  const h = 760;
  const w = h * f.aspect;
  const left = f.side === 'left' ? 150 : W - 150 - w;
  const top = 150;
  const inP = ramp(t, f.from, f.from + 0.6, backOut);
  const outP = ramp(t, f.to - 0.2, f.to + 0.25, easeIn);
  const rot = (f.side === 'left' ? -5 : 5) + Math.sin((t - f.from) * 1.6) * 0.8;
  const y = (1 - inP) * -1100 + outP * 1200;
  const badge = BADGES[index];
  const bp = badge ? ramp(t, badge.at, badge.at + 0.35, backOut) * (1 - outP) : 0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* color slab behind the sticker */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [f.side === 'left' ? 'left' : 'right']: 0,
          width: (w + 300) * ramp(t, f.from - 0.1, f.from + 0.35, easeOut) * (1 - ramp(t, f.to - 0.1, f.to + 0.2, easeIn)),
          background: index % 2 ? BLUE : ORANGE,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          transform: `translateY(${y}px) rotate(${rot + outP * 20}deg)`,
          border: `14px solid ${CREAM}`,
          borderRadius: 22,
          boxShadow: `16px 16px 0 ${INK}`,
          overflow: 'hidden',
          background: CREAM,
        }}
      >
        <Img src={staticFile(f.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {badge && bp > 0 && (
        <div
          style={{
            position: 'absolute',
            left: left + w - 130,
            top: top - 70,
            width: 230,
            height: 230,
            borderRadius: '50%',
            background: SUN,
            border: `6px solid ${INK}`,
            boxShadow: `8px 8px 0 ${INK}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Anton',
            color: INK,
            transform: `rotate(${14 - 10 * bp}deg) scale(${bp})`,
          }}
        >
          <div style={{fontSize: badge.top.length > 2 ? 78 : 104, lineHeight: 1}}>{badge.top}</div>
          <div style={{fontSize: 44, lineHeight: 1.05}}>{badge.bottom}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// words on color slabs, each slab wipes in on its word
const Slabs: React.FC<{h: Headline; t: number}> = ({h, t}) => {
  if (t < h.from - 0.1 || t > h.to + 0.1) return null;
  const out = ramp(t, h.to - 0.3, h.to, easeIn);
  return (
    <div style={{position: 'absolute', left: 110, bottom: 110, display: 'flex', flexWrap: 'wrap', gap: 14, maxWidth: 1500, alignItems: 'flex-end'}}>
      {h.words
        .filter((w) => w.text !== '·')
        .map((w, i) => {
          const p = ramp(t, w.at - 0.05, w.at + 0.25, easeOut);
          const bg = w.accent ? (i % 2 ? BLUE : ORANGE) : CREAM;
          return (
            <div
              key={i}
              style={{
                padding: '6px 22px 10px',
                background: bg,
                clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
                transform: `translateY(${out * 140}px) rotate(${i % 2 ? 1.5 : -1.5}deg)`,
                boxShadow: `8px 8px 0 ${INK}`,
                fontFamily: 'Anton',
                fontSize: 96,
                lineHeight: 1.05,
                color: w.accent ? CREAM : INK,
                textTransform: 'uppercase',
              }}
            >
              {w.text}
            </div>
          );
        })}
    </div>
  );
};

const Statement: React.FC<{s: SideStatement; t: number}> = ({s, t}) => {
  if (t < s.from - 0.1 || t > s.to + 0.1) return null;
  const out = ramp(t, s.to - 0.3, s.to, easeIn);
  const slab = ramp(t, s.from, s.from + 0.5, easeOut) * (1 - out);
  const words = s.lines.flat();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: 900 * slab, background: BLUE}} />
      <div style={{position: 'absolute', right: 90, top: 0, bottom: 0, width: 760, display: 'flex', flexWrap: 'wrap', alignContent: 'center', gap: '4px 18px', justifyContent: 'flex-end'}}>
        {words.map((w, i) => {
          const p = ramp(t, w.at - 0.05, w.at + 0.3, backOut);
          return (
            <span
              key={i}
              style={{
                fontFamily: 'Anton',
                fontSize: 120,
                lineHeight: 1.02,
                textTransform: 'uppercase',
                color: w.accent ? SUN : CREAM,
                transform: `scale(${p}) translateY(${out * 80}px)`,
                opacity: Math.min(1, p) * (1 - out),
                display: 'inline-block',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Broll: React.FC<{t: number}> = ({t}) => {
  const b = BIG_WORDS.find((x) => t >= x.from && t <= x.to);
  if (!b) return null;
  const i = BIG_WORDS.indexOf(b);
  const p = ramp(t, b.from, b.from + 0.18, easeOut);
  const shake = Math.sin((t - b.from) * 60) * 10 * (1 - ramp(t, b.from, b.from + 0.3));
  const color = [ORANGE, BLUE, SUN][i % 3];
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110, pointerEvents: 'none'}}>
      <div
        style={{
          padding: '4px 40px 14px',
          background: color,
          boxShadow: `12px 12px 0 ${INK}`,
          transform: `scale(${1.5 - 0.5 * p}) rotate(${(i % 2 ? 2 : -2) + shake * 0.1}deg) translateX(${shake}px)`,
          opacity: p,
          fontFamily: 'Anton',
          fontSize: 140,
          lineHeight: 1.05,
          color: color === SUN ? INK : CREAM,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {b.text}
      </div>
    </AbsoluteFill>
  );
};

export const Pop: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ts = refToSrc(t);
  const cam = cameraAt(ts);
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <Footage cam={cam} />
      <Broll t={ts} />
      {HEADLINES.map((h, i) => (
        <Slabs key={i} h={h} t={ts} />
      ))}
      {SIDE_STATEMENTS.map((s, i) => (
        <Statement key={i} s={s} t={ts} />
      ))}
      {FLYERS.map((f, i) => (
        <Sticker key={i} f={f} t={ts} index={i} />
      ))}
      <Wipe ts={ts} />
      <Intro t={t} />
      <Audio src={staticFile('ref-audio.m4a')} />
    </AbsoluteFill>
  );
};
