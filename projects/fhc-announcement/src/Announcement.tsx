import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {
  BIG_WORDS,
  FLYERS,
  HEADLINES,
  SIDE_STATEMENTS,
  type BigWord,
  type FlyerMoment,
  type Headline,
  type SideStatement,
  type Word,
} from './timeline';

// ---------------------------------------------------------------------------
// Style — "warm gold on midnight", drawn from the church's own flyers:
// gold of "The Great Hope", the deep navy of its night skies, the orange of
// the logo's dove. Fraunces (display serif) + Outfit (labels).
// ---------------------------------------------------------------------------
// Fonts are bundled in public/fonts (variable woff2 files) so rendering needs no network.
const SERIF = 'Fraunces';
const SERIF_ITALIC = 'Fraunces';
const SANS = 'Outfit';
loadFont({family: 'Fraunces', url: staticFile('fonts/fraunces.woff2'), weight: '100 900', style: 'normal'});
loadFont({family: 'Fraunces', url: staticFile('fonts/fraunces-italic.woff2'), weight: '100 900', style: 'italic'});
loadFont({family: 'Outfit', url: staticFile('fonts/outfit.woff2'), weight: '100 900', style: 'normal'});

const NAVY = '#0B1626';
const GOLD = '#EBCB8B';
const GOLD_DEEP = '#C99A4A';
const CREAM = '#FFF7E8';
const EMBER = '#F2832B';

export const FPS = 30000 / 1001; // matches the source (29.97)
const SOURCE_SECONDS = 135.5;
export const DURATION_FRAMES = Math.floor(SOURCE_SECONDS * FPS);

const W = 1920;
const H = 1080;

// ---------------------------------------------------------------------------
// helpers — everything is a pure function of the current frame (deterministic)
// ---------------------------------------------------------------------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 → 1 → 0 envelope for an element living between `from` and `to` seconds. */
const envelope = (t: number, from: number, to: number, inDur = 0.7, outDur = 0.45) => {
  const i = interpolate(t, [from, from + inDur], [0, 1], {...clamp, easing: easeOut});
  const o = interpolate(t, [to - outDur, to], [0, 1], {...clamp, easing: easeIn});
  return i * (1 - o);
};

/** Entrance for a word/chip that starts at `at` seconds: rise + directional blur. */
const rise = (t: number, at: number, dur = 0.5) =>
  interpolate(t, [at - 0.06, at - 0.06 + dur], [0, 1], {...clamp, easing: easeOut});

// ---------------------------------------------------------------------------
// Camera — the footage slides away from whatever is being shown (flyer or big
// statement) and pushes in slightly: a shot-size change, not a slide transition.
// ---------------------------------------------------------------------------
type Shot = {from: number; to: number; dx: number; ds: number};

const SHOTS: Shot[] = [
  ...FLYERS.map((f) => ({
    from: f.from - 0.15,
    to: f.to,
    dx: f.side === 'left' ? f.push : -f.push,
    ds: 0.04,
  })),
  ...SIDE_STATEMENTS.map((s) => ({
    from: s.from,
    to: s.to,
    dx: s.side === 'right' ? -360 : 360,
    ds: 0.08,
  })),
];

export const camera = (t: number) => {
  let dx = 0;
  let ds = 0;
  for (const s of SHOTS) {
    const i = interpolate(t, [s.from, s.from + 0.9], [0, 1], {...clamp, easing: easeInOut});
    const o = interpolate(t, [s.to - 0.75, s.to], [0, 1], {...clamp, easing: easeInOut});
    const e = i * (1 - o);
    // slow drift during the hold so a long flyer moment never feels frozen
    const hold = interpolate(t, [s.from, s.to], [0, 1], clamp);
    dx += s.dx * e;
    ds += (s.ds + 0.025 * hold) * e;
  }
  return {dx, scale: 1 + ds};
};

// ---------------------------------------------------------------------------
// Footage layer
// ---------------------------------------------------------------------------
const Footage: React.FC<{t: number}> = ({t}) => {
  const {dx, scale} = camera(t);
  const k = Math.min(1, Math.abs(dx) / 160);
  const fade = 260 * k;
  // soft seam on the side the footage moved away from
  const mask =
    dx >= 0
      ? `linear-gradient(to right, transparent 0px, black ${fade}px, black 100%)`
      : `linear-gradient(to left, transparent 0px, black ${fade}px, black 100%)`;
  const showBackdrop = Math.abs(dx) > 0.5;

  return (
    <AbsoluteFill style={{backgroundColor: NAVY}}>
      {showBackdrop && (
        <AbsoluteFill style={{transform: 'scale(1.25)', filter: 'blur(34px) brightness(0.45) saturate(1.2)'}}>
          <OffthreadVideo src={staticFile('annvid.mp4')} muted />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          transform: `translateX(${dx}px) scale(${scale})`,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      >
        <OffthreadVideo src={staticFile('annvid.mp4')} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Flyer moment: a stage of warm light on one side, the flyer card swings in in
// 3D, floats while held, and info chips land under it on the spoken word.
// ---------------------------------------------------------------------------
const FLYER_H = 700;

export const FlyerCard: React.FC<{f: FlyerMoment; t: number}> = ({f, t}) => {
  if (t < f.from - 0.2 || t > f.to + 0.1) return null;
  const width = FLYER_H * f.aspect;
  const left = f.side === 'left' ? 130 : W - 130 - width;
  const top = 96;
  const dir = f.side === 'left' ? -1 : 1;

  const inP = interpolate(t, [f.from, f.from + 0.85], [0, 1], {...clamp, easing: easeOut});
  const outP = interpolate(t, [f.to - 0.5, f.to], [0, 1], {...clamp, easing: easeIn});
  const stage = envelope(t, f.from - 0.15, f.to, 0.8, 0.6);

  // deterministic float
  const floatY = Math.sin((t - f.from) * 1.3) * 6;
  const floatR = Math.sin((t - f.from) * 0.9 + 1) * 0.6;

  const x = dir * (1 - inP) * 520 + dir * outP * 420;
  const rotY = dir * -(1 - inP) * 38 + dir * -6 + dir * outP * -30;
  const blur = (1 - inP) * 14 + outP * 12;
  const opacity = Math.min(inP * 1.6, 1) * (1 - outP);

  // gold frame line draws around the card after it lands
  const draw = interpolate(t, [f.from + 0.45, f.from + 1.4], [0, 1], {...clamp, easing: easeInOut});
  const perim = 2 * (width + FLYER_H);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* warm stage light behind the card */}
      <AbsoluteFill
        style={{
          opacity: stage,
          background:
            f.side === 'left'
              ? `radial-gradient(70% 90% at 22% 50%, rgba(201,154,74,0.32), rgba(11,22,38,0.7) 55%, rgba(11,22,38,0) 80%)`
              : `radial-gradient(70% 90% at 78% 50%, rgba(201,154,74,0.32), rgba(11,22,38,0.7) 55%, rgba(11,22,38,0) 80%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width,
          height: FLYER_H,
          perspective: 1600,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translateX(${x}px) translateY(${floatY}px) rotateY(${rotY}deg) rotateZ(${floatR}deg)`,
            filter: `blur(${blur}px)`,
            opacity,
            borderRadius: 18,
            boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(235,203,139,0.25)',
            overflow: 'visible',
            position: 'relative',
          }}
        >
          <Img
            src={staticFile(f.src)}
            style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 18, display: 'block'}}
          />
          {/* glint that sweeps once across the card as it lands */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 18,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -200,
                bottom: -200,
                width: 160,
                left: interpolate(t, [f.from + 0.5, f.from + 1.5], [-260, width + 260], clamp),
                transform: 'rotate(18deg)',
                background: 'linear-gradient(90deg, transparent, rgba(255,240,210,0.35), transparent)',
              }}
            />
          </div>
          <svg
            width={width + 24}
            height={FLYER_H + 24}
            style={{position: 'absolute', left: -12, top: -12, overflow: 'visible'}}
          >
            <rect
              x={1}
              y={1}
              width={width + 22}
              height={FLYER_H + 22}
              rx={26}
              fill="none"
              stroke={GOLD}
              strokeWidth={2}
              strokeDasharray={perim + 200}
              strokeDashoffset={(perim + 200) * (1 - draw)}
              opacity={0.85}
            />
          </svg>
        </div>
      </div>

      {/* info chips, landing on the spoken word */}
      <div
        style={{
          position: 'absolute',
          left: left - 60,
          width: width + 120,
          top: top + FLYER_H - 34,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        {f.chips.map((c) => {
          const p = rise(t, c.at, 0.55) * (1 - outP);
          if (p <= 0) return null;
          return (
            <div
              key={c.text + c.at}
              style={{
                transform: `translateY(${(1 - p) * 34}px) scale(${0.9 + 0.1 * p})`,
                filter: `blur(${(1 - p) * 8}px)`,
                opacity: p,
                padding: '11px 24px',
                borderRadius: 999,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: 32,
                letterSpacing: '0.02em',
                whiteSpace: 'nowrap',
                color: c.date ? NAVY : CREAM,
                background: c.date
                  ? `linear-gradient(135deg, ${GOLD} 0%, ${GOLD_DEEP} 100%)`
                  : 'rgba(11,22,38,0.88)',
                border: c.date ? 'none' : `1.5px solid rgba(235,203,139,0.55)`,
                boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              {!c.date && (
                <span style={{width: 10, height: 10, borderRadius: 99, background: EMBER, display: 'inline-block'}} />
              )}
              {c.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Words — rise with directional blur, accent words in gold italic
// ---------------------------------------------------------------------------
const Words: React.FC<{words: Word[]; t: number; out: number; size: number; weight?: number}> = ({
  words,
  t,
  out,
  size,
  weight = 500,
}) => (
  <>
    {words.map((w, i) => {
      const p = rise(t, w.at, 0.55);
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            marginRight: size * 0.24,
            transform: `translateY(${(1 - p) * size * 0.55 - out * size * 0.3}px)`,
            filter: `blur(${(1 - p) * 10 + out * 8}px)`,
            opacity: p * (1 - out),
            fontFamily: w.accent ? SERIF_ITALIC : SERIF,
            fontStyle: w.accent ? 'italic' : 'normal',
            fontWeight: weight,
            color: w.accent ? GOLD : CREAM,
          }}
        >
          {w.text}
        </span>
      );
    })}
  </>
);

export const LowerThird: React.FC<{h: Headline; t: number}> = ({h, t}) => {
  if (t < h.from - 0.1 || t > h.to + 0.1) return null;
  const bg = envelope(t, h.from - 0.2, h.to, 0.6, 0.5);
  const out = interpolate(t, [h.to - 0.4, h.to], [0, 1], {...clamp, easing: easeIn});
  const lastAt = h.words[h.words.length - 1].at;
  const line = interpolate(t, [lastAt + 0.1, lastAt + 0.8], [0, 1], {...clamp, easing: easeInOut});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: bg,
          background:
            'radial-gradient(85% 55% at 18% 100%, rgba(11,22,38,0.85), rgba(11,22,38,0.35) 55%, rgba(11,22,38,0) 80%)',
        }}
      />
      <div style={{position: 'absolute', left: 120, bottom: 120, maxWidth: 1300}}>
        <div style={{fontSize: 84, lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.45)'}}>
          <Words words={h.words} t={t} out={out} size={84} />
        </div>
        <div
          style={{
            marginTop: 18,
            height: 4,
            width: 220 * line * (1 - out),
            borderRadius: 4,
            background: `linear-gradient(90deg, ${EMBER}, ${GOLD})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const SideBlock: React.FC<{s: SideStatement; t: number}> = ({s, t}) => {
  if (t < s.from - 0.1 || t > s.to + 0.1) return null;
  const stage = envelope(t, s.from, s.to, 0.9, 0.6);
  const out = interpolate(t, [s.to - 0.45, s.to], [0, 1], {...clamp, easing: easeIn});
  const right = s.side === 'right';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: stage,
          background: right
            ? 'radial-gradient(60% 85% at 80% 55%, rgba(11,22,38,0.8), rgba(11,22,38,0.45) 50%, rgba(11,22,38,0) 78%)'
            : 'radial-gradient(60% 85% at 20% 55%, rgba(11,22,38,0.8), rgba(11,22,38,0.45) 50%, rgba(11,22,38,0) 78%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 820,
          [right ? 'right' : 'left']: 110,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: right ? 'flex-end' : 'flex-start',
          textAlign: right ? 'right' : 'left',
          textShadow: '0 4px 28px rgba(0,0,0,0.5)',
        }}
      >
        {s.kicker && (
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 38,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: GOLD,
              marginBottom: 22,
              // kicker gives way once the main line starts
              opacity: 1 - interpolate(t, [s.lines[0][0].at - 0.2, s.lines[0][0].at + 0.3], [0, 0.55], clamp),
            }}
          >
            {s.kicker.map((w, i) => {
              const p = rise(t, w.at, 0.45);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    marginLeft: 14,
                    opacity: p * (1 - out),
                    transform: `translateY(${(1 - p) * 20}px)`,
                    filter: `blur(${(1 - p) * 6}px)`,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        )}
        {s.lines.map((line, i) => (
          <div key={i} style={{fontSize: 104, lineHeight: 1.08, whiteSpace: 'nowrap'}}>
            <Words words={line} t={t} out={out} size={104} weight={600} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const BigWordBeat: React.FC<{b: BigWord; t: number; index: number}> = ({b, t, index}) => {
  if (t < b.from - 0.05 || t > b.to + 0.05) return null;
  const inP = interpolate(t, [b.from, b.from + 0.28], [0, 1], {...clamp, easing: easeOut});
  const outP = interpolate(t, [b.to - 0.16, b.to], [0, 1], {...clamp, easing: easeIn});
  const dir = index % 2 === 0 ? 1 : -1;
  const scale = interpolate(t, [b.from, b.to], [1.04, 1.0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 130,
        textAlign: 'center',
        fontFamily: SERIF_ITALIC,
        fontStyle: 'italic',
        fontWeight: 600,
        fontSize: 132,
        color: index % 3 === 1 ? GOLD : CREAM,
        textShadow: '0 6px 40px rgba(0,0,0,0.65)',
        transform: `translateX(${dir * (1 - inP) * 90 - dir * outP * 60}px) scale(${scale})`,
        filter: `blur(${(1 - inP) * 12 + outP * 10}px)`,
        opacity: inP * (1 - outP),
      }}
    >
      {b.text}
    </div>
  );
};

export const BrollWords: React.FC<{t: number}> = ({t}) => {
  const first = BIG_WORDS[0];
  const last = BIG_WORDS[BIG_WORDS.length - 1];
  if (t < first.from - 0.4 || t > last.to + 0.4) return null;
  const bg = envelope(t, first.from - 0.3, last.to + 0.2, 0.4, 0.4);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: bg,
          background: 'linear-gradient(to top, rgba(11,22,38,0.85) 0%, rgba(11,22,38,0.35) 30%, rgba(11,22,38,0) 52%)',
        }}
      />
      {BIG_WORDS.map((b, i) => (
        <BigWordBeat key={i} b={b} t={t} index={i} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------
export const Announcement: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{backgroundColor: NAVY}}>
      <Footage t={t} />
      <BrollWords t={t} />
      {HEADLINES.map((h, i) => (
        <LowerThird key={i} h={h} t={t} />
      ))}
      {SIDE_STATEMENTS.map((s, i) => (
        <SideBlock key={i} s={s} t={t} />
      ))}
      {FLYERS.map((f, i) => (
        <FlyerCard key={i} f={f} t={t} />
      ))}
    </AbsoluteFill>
  );
};
