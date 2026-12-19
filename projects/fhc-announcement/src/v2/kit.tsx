// Shared kit for the three style variants. The composition runs on the
// REFERENCE edit's timeline ("13th Dec Ann.mp4": its audio + background music);
// footage-ref.mp4 is the clean source footage retimed to that timeline
// (tools/retime.py). Overlay data stays in SOURCE seconds (timeline.ts):
// each frame converts ref time -> source time with the same anchors.
import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

export const FPS = 30000 / 1001;
export const REF_SECONDS = 146.18;
export const REF_FRAMES = Math.floor(REF_SECONDS * FPS);
export const W = 1920;
export const H = 1080;

// keep in sync with tools/retime.py
const ANCHORS: [number, number][] = [
  [5.705, 0.0],
  [58.4, 58.4 - 5.705],
  [61.4, 61.4 - 5.81],
  [95.6, 95.6 - 5.81],
  [97.4, 97.4 - 6.14],
  [114.2, 114.2 - 6.14],
  [116.3, 116.3 - 6.81],
  [200.0, 200.0 - 6.81],
];
export const INTRO_END = ANCHORS[0][0];

/** reference-timeline seconds -> source seconds (negative during the title intro) */
export const refToSrc = (t: number) => {
  if (t < INTRO_END) return t - INTRO_END;
  for (let i = 1; i < ANCHORS.length; i++) {
    const [x0, y0] = ANCHORS[i - 1];
    const [x1, y1] = ANCHORS[i];
    if (t <= x1) return y0 + ((t - x0) / (x1 - x0)) * (y1 - y0);
  }
  return t - 6.81;
};

// Source shot cuts (seconds) — where the cut gets a transition in the styles that want one.
export const CUTS = [6.4, 16.55, 19.75, 26.43, 30.9, 54.35, 56.2];

// ---------------------------------------------------------------------------
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);

export const ramp = (t: number, a: number, b: number, ease = easeOut) =>
  interpolate(t, [a, b], [0, 1], {...clamp, easing: ease});

export const envelope = (t: number, from: number, to: number, inDur = 0.6, outDur = 0.4) =>
  ramp(t, from, from + inDur) * (1 - ramp(t, to - outDur, to, easeIn));

// ---------------------------------------------------------------------------
// Fonts — bundled, no network at render time
// ---------------------------------------------------------------------------
const fonts: [string, string, string?][] = [
  ['Fraunces', 'fonts/fraunces.woff2'],
  ['Fraunces', 'fonts/fraunces-italic.woff2', 'italic'],
  ['Outfit', 'fonts/outfit.woff2'],
  ['Big Shoulders Display', 'fonts/big-shoulders-display.woff2'],
  ['Anton', 'fonts/anton.woff2'],
  ['Caveat', 'fonts/caveat.woff2'],
];
for (const [family, url, style] of fonts) {
  loadFont({family, url: staticFile(url), weight: '100 900', style: style ?? 'normal'});
}

// ---------------------------------------------------------------------------
// Footage with a camera (dx, scale, optional whip blur) and a soft seam
// ---------------------------------------------------------------------------
export type Cam = {dx: number; dy?: number; scale: number; blurX?: number};

export const Footage: React.FC<{cam: Cam; backdrop?: 'blur' | 'none'; src?: string; startFrom?: number}> = ({
  cam,
  backdrop = 'blur',
  src = 'footage-ref.mp4',
  startFrom = 0,
}) => {
  const {dx, dy = 0, scale, blurX = 0} = cam;
  // exposed edge = how far the scaled frame no longer covers the screen
  const exposedL = dx - ((scale - 1) * W) / 2;
  const exposedR = -dx - ((scale - 1) * W) / 2;
  const fadeL = Math.max(0, Math.min(260, exposedL * 1.6));
  const fadeR = Math.max(0, Math.min(260, exposedR * 1.6));
  const mask = `linear-gradient(to right, transparent 0px, black ${fadeL / scale}px, black calc(100% - ${fadeR / scale}px), transparent 100%)`;
  const needsBackdrop = backdrop === 'blur' && (exposedL > 0.5 || exposedR > 0.5);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1626'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whip" x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${blurX} 0`} />
        </filter>
      </svg>
      {needsBackdrop && (
        <AbsoluteFill style={{transform: 'scale(1.25)', filter: 'blur(34px) brightness(0.45) saturate(1.2)'}}>
          <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          WebkitMaskImage: mask,
          maskImage: mask,
          filter: blurX > 0.5 ? 'url(#whip)' : undefined,
        }}
      >
        <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Whip pan across a cut: returns extra dx + horizontal blur around each cut. */
export const whipAt = (tSrc: number, cuts = CUTS, half = 0.2, amp = 280) => {
  let dx = 0;
  let blurX = 0;
  let s = 0;
  cuts.forEach((c, i) => {
    const d = tSrc - c;
    if (Math.abs(d) >= half) return;
    const dir = i % 2 === 0 ? 1 : -1;
    const k = 1 - Math.abs(d) / half; // 0 at edges, 1 at the cut
    const e = k * k;
    // before the cut the old shot races out, after it the new shot settles in
    dx += dir * (d < 0 ? -1 : 1) * -amp * e;
    blurX += 70 * e;
    s += 0.08 * e;
  });
  return {dx, blurX, scale: 1 + s};
};

// ---------------------------------------------------------------------------
// Hand-drawn ellipse with an orbiting comet of sparkles (annotation)
// ---------------------------------------------------------------------------
export const Sparkle: React.FC<{x: number; y: number; r: number; color: string; rot?: number; o?: number}> = ({
  x,
  y,
  r,
  color,
  rot = 0,
  o = 1,
}) => (
  <path
    d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`}
    fill={color}
    opacity={o}
    transform={`rotate(${rot} ${x} ${y})`}
  />
);

export const OrbitEllipse: React.FC<{
  t: number;
  at: number;
  to: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color?: string;
  tilt?: number;
  width?: number;
}> = ({t, at, to, cx, cy, rx, ry, color = '#F5D27A', tilt = -4, width = 6}) => {
  if (t < at - 0.05 || t > to + 0.05) return null;
  const draw = ramp(t, at, at + 0.55, easeInOut);
  const out = ramp(t, to - 0.35, to, easeIn);
  // ellipse drawn as a slightly open spiral (hand-drawn: start and end don't meet)
  const pts: string[] = [];
  const N = 90;
  const sweep = Math.PI * 2 * 1.08 * draw;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI * 0.62 + (sweep * i) / N;
    const wob = 1 + 0.025 * Math.sin(a * 3 + 1);
    const grow = 1 + 0.05 * (i / N); // second pass a little wider
    pts.push(`${cx + Math.cos(a) * rx * wob * grow},${cy + Math.sin(a) * ry * wob * grow}`);
  }
  const theta = -Math.PI * 0.62 + (t - at) * 2.4; // comet keeps orbiting
  const comet = (k: number) => ({
    x: cx + Math.cos(theta - k * 0.09) * rx * 1.04,
    y: cy + Math.sin(theta - k * 0.09) * ry * 1.04,
  });
  const head = comet(0);
  const op = 1 - out;
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy})`} opacity={op} style={{filter: `drop-shadow(0 0 10px ${color})`}}>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      {draw > 0.98 &&
        Array.from({length: 14}).map((_, k) => {
          const p = comet(k);
          return <circle key={k} cx={p.x} cy={p.y} r={Math.max(0.5, 5 - k * 0.35)} fill="#FFF6D8" opacity={1 - k / 14} />;
        })}
      {draw > 0.98 && <Sparkle x={head.x} y={head.y} r={22} color="#FFFFFF" rot={(t - at) * 90} />}
      {/* sparkle dust that twinkles around the ellipse */}
      {Array.from({length: 6}).map((_, k) => {
        const a = k * 1.05 + 0.4;
        const tw = Math.max(0, Math.sin((t - at) * 5 + k * 1.7));
        return (
          <Sparkle
            key={'s' + k}
            x={cx + Math.cos(a) * rx * 1.18}
            y={cy + Math.sin(a) * ry * 1.3}
            r={6 + 8 * tw}
            color={color}
            o={tw * draw}
          />
        );
      })}
    </g>
  );
};

// Words revealed on spoken time, with directional blur
export type W8 = {at: number; text: string; accent?: boolean};
