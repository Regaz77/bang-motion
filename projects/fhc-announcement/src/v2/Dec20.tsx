// 20 December announcement — the Style B ("Reference+") edit with a new presenter:
//   0      - 5.205   title intro (date: 20 December)
//   5.205  - 12.105  new intro: "Good morning family ... let's take a look" (clip 0-6.9)
//   12.105 - 136.47  the announcements as before (new Prophetic Night flyer)
//   136.47 - 149.78  Harvest Prayer & Healing Home + dawn prayer, then the new
//                    outro "We pray you have a wonderful, spirit-filled service" (clip 7.79-21.3)
//   149.78 - end     "Connect with us" end card from the reference
// Soundtrack: public/dec20-audio.wav (tools/dec20_audio.py).
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {FlyerMoment, Headline, SideStatement} from '../timeline';
import {FPS, Footage, INTRO_END, easeInOut, easeOut, ramp} from './kit';
import {Callout, FlyerPanel, Panel, Statement, TAIL_CUT} from './Panel';

const B_START = 5.205;
const B_LEN = 6.9;
const D_START = TAIL_CUT; // 136.47
const D_CLIP0 = 7.79;
// the clip has a black gap at 17.72-17.88 (in a pause): it is cut out
const GAP_A = 17.7;
const GAP_B = 17.9;
const D_LEN = 21.3 - D_CLIP0 - (GAP_B - GAP_A); // 13.31
const F_START = D_START + D_LEN; // 149.98
const F_TAIL0 = 4.471; // ref-tail.mp4: the end card starts here
const F_LEN = 10.01 - F_TAIL0;
export const DEC20_FRAMES = Math.round((F_START + F_LEN) * FPS);

export const CLIP = 'dec20-clip.mp4';

// whip: the outgoing shot races out / the incoming one settles in (as kit.whipAt)
export const whip = (d: number, dir = 1, half = 0.2, amp = 280) => {
  if (Math.abs(d) >= half) return {dx: 0, blurX: 0, s: 0};
  const e = (1 - Math.abs(d) / half) ** 2;
  return {dx: dir * (d < 0 ? 1 : -1) * amp * e, blurX: 70 * e, s: 0.08 * e};
};

// ---------------------------------------------------------------------------
// New intro (clip seconds)
// ---------------------------------------------------------------------------
export const INTRO_CALLOUTS: Headline[] = [
  {
    from: 0.9,
    to: 3.2,
    words: [
      {at: 1.12, text: 'God'},
      {at: 1.2, text: 'is'},
      {at: 1.28, text: 'doing'},
      {at: 1.4, text: 'so'},
      {at: 1.6, text: 'much', accent: true},
      {at: 1.8, text: 'in'},
      {at: 1.9, text: 'our'},
      {at: 2.02, text: 'midst', accent: true},
    ],
  },
  {
    from: 3.25,
    to: 6.3,
    words: [
      {at: 3.24, text: 'Important'},
      {at: 3.6, text: 'updates', accent: true},
      {at: 4.06, text: '&'},
      {at: 4.36, text: 'upcoming'},
      {at: 4.62, text: 'events', accent: true},
    ],
  },
];

const IntroClip: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = frame / fps; // = clip seconds
  // lands from the title whip exactly like Panel's own footage does
  const iw = 1 - ramp(u + B_START, INTRO_END - 0.2, INTRO_END + 0.35, easeOut);
  const wIn = {dx: iw * 300, s: iw * 0.15, blurX: iw * 60};
  const wOut = whip(u - B_LEN, 1); // races out into the first announcement shot
  const push = 0.05 * ramp(u, 0, B_LEN, (x) => x);
  return (
    <AbsoluteFill>
      <Footage
        src={CLIP}
        cam={{dx: wIn.dx + wOut.dx, scale: 1.02 + push + wIn.s + wOut.s, blurX: wIn.blurX + wOut.blurX}}
      />
      {INTRO_CALLOUTS.map((h, i) => (
        <Callout key={i} h={h} t={u} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Harvest Prayer & Healing Home + outro (clip seconds)
// ---------------------------------------------------------------------------
export const HARVEST: FlyerMoment = {
  from: 7.95,
  to: 11.35,
  src: 'flyers/harvest-home.jpg',
  aspect: 1600 / 1345,
  side: 'right',
  push: 560,
  chips: [],
};

export const STATEMENTS: SideStatement[] = [
  {
    from: 11.4,
    to: 13.5,
    side: 'right',
    kicker: [{at: 11.4, text: 'Healing Home & Dawn Prayer'}],
    lines: [
      [
        {at: 11.46, text: 'Closed', accent: true},
        {at: 11.74, text: 'for'},
      ],
      [
        {at: 12.24, text: 'the'},
        {at: 12.34, text: 'remainder'},
      ],
      [
        {at: 12.6, text: 'of'},
        {at: 12.88, text: 'the'},
        {at: 13.0, text: 'year', accent: true},
      ],
    ],
  },
  {
    from: 13.55,
    to: 16.45,
    side: 'right',
    kicker: [{at: 13.62, text: 'Both ministries'}],
    lines: [
      [
        {at: 14.44, text: 'Resume'},
        {at: 14.78, text: '&'},
        {at: 15.1, text: 'reopen'},
      ],
      [
        {at: 15.78, text: '11', accent: true},
        {at: 16.26, text: 'January', accent: true},
      ],
    ],
  },
];

export const OUTRO_CALLOUTS: Headline[] = [
  {
    from: 18.45,
    to: 20.5,
    words: [
      {at: 18.64, text: 'A'},
      {at: 18.76, text: 'wonderful,'},
      {at: 19.44, text: 'spirit-filled', accent: true},
      {at: 19.88, text: 'service', accent: true},
    ],
  },
  {
    from: 20.55,
    to: 21.45,
    words: [
      {at: 20.66, text: 'God', accent: true},
      {at: 20.8, text: 'bless', accent: true},
      {at: 20.98, text: 'you', accent: true},
    ],
  },
];

type Shot = {from: number; to: number; dx: number; s: number; dy?: number; inDur?: number; outDur?: number};
const SHOTS: Shot[] = [
  // flyer panel is wide (landscape flyer): push the speaker well left
  {from: 7.85, to: 11.35, dx: -560, s: 1.0, inDur: 0.6, outDur: 0.5},
  {from: 11.3, to: 16.4, dx: -380, s: 1.08, inDur: 0.5},
  // the clip's own jump cut (17.8): hide it with a punch-in on her face
  {from: GAP_B, to: 21.4, dx: 0, s: 1.16, dy: 70, inDur: 0, outDur: 0},
];

export const camAt = (u: number) => {
  let dx = 0;
  let dy = 0;
  let ds = 0;
  for (const s of SHOTS) {
    const inD = s.inDur ?? 0.8;
    const outD = s.outDur ?? 0.6;
    const i = inD === 0 ? (u >= s.from ? 1 : 0) : ramp(u, s.from, s.from + inD, easeInOut);
    const o = outD === 0 ? (u >= s.to ? 1 : 0) : ramp(u, s.to - outD, s.to, easeInOut);
    const e = i * (1 - o);
    dx += s.dx * e;
    dy += (s.dy ?? 0) * e;
    ds += (s.s - 1 + 0.03 * ramp(u, s.from, s.to, (x) => x)) * e;
  }
  return {dx, dy, ds};
};

const HarvestOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame / fps;
  const u = D_CLIP0 + local + (D_CLIP0 + local >= GAP_A ? GAP_B - GAP_A : 0); // clip seconds
  const c = camAt(u);
  const wIn = whip(u - D_CLIP0, -1); // lands from the announcement's last whip
  const wJump = whip(u < GAP_B ? u - GAP_A : u - GAP_B, 1, 0.15, 160);
  const wOut = whip(u - 21.3, -1); // into the end card
  const w = {dx: wIn.dx + wJump.dx + wOut.dx, blurX: wIn.blurX + wJump.blurX + wOut.blurX, s: wIn.s + wJump.s + wOut.s};
  const cam = {dx: c.dx + w.dx, dy: c.dy, scale: 1 + c.ds + w.s, blurX: w.blurX};
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={Math.round((GAP_A - D_CLIP0) * fps)} layout="none">
        <Footage src={CLIP} startFrom={Math.round(D_CLIP0 * fps)} cam={cam} />
      </Sequence>
      <Sequence from={Math.round((GAP_A - D_CLIP0) * fps)} layout="none">
        <Footage src={CLIP} startFrom={Math.round(GAP_B * fps)} cam={cam} />
      </Sequence>
      {STATEMENTS.map((s, i) => (
        <Statement key={i} s={s} t={u} />
      ))}
      {OUTRO_CALLOUTS.map((h, i) => (
        <Callout key={i} h={h} t={u} />
      ))}
      <FlyerPanel f={HARVEST} t={u} index={90} />
    </AbsoluteFill>
  );
};

export const Dec20: React.FC = () => {
  const {fps} = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{backgroundColor: '#071c26'}}>
      <Panel
        variant="20dec"
        introLayer={
          <Sequence from={f(B_START)} durationInFrames={f(B_START + B_LEN) - f(B_START)}>
            <IntroClip />
          </Sequence>
        }
      />
      <Sequence from={f(D_START)} durationInFrames={f(F_START) - f(D_START)}>
        <HarvestOutro />
      </Sequence>
      <Sequence from={f(F_START)}>
        <OffthreadVideo src={staticFile('ref-tail.mp4')} startFrom={f(F_TAIL0)} muted />
      </Sequence>
      <Audio src={staticFile('dec20-audio.wav')} />
    </AbsoluteFill>
  );
};
