// "20th DEC ANN.mp4" (the church editor's own 20 Dec cut, with music) restyled
// in Style B. Its soundtrack is used as-is; the picture is rebuilt from the
// clean sources on its timeline (N = seconds of 20th DEC ANN.mp4), mapped by
// audio cross-correlation:
//   0      - 5.44    title (Style B intro, 20 December)
//   5.606  - 12.905  new presenter, clip = N - 5.606
//   12.905 - 137.27  the 13 Dec reference shifted +0.8 s (R13 = N - 0.8):
//                    Panel overlays + footage-ref.mp4, original flyers
//   137.27 - 151.084 new presenter: clip = N - 129.696, then N - 129.53 after
//                    the editor removed the clip's black gap (17.72-17.886)
//   151.084 - end    "Connect with us" end card (ref-tail.mp4 from 4.471)
import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, Footage, easeOut, ramp} from './kit';
import {Callout, FlyerPanel, Intro, Panel, Statement} from './Panel';
import {CLIP, HARVEST, INTRO_CALLOUTS, OUTRO_CALLOUTS, STATEMENTS, camAt, whip} from './Dec20';

export const ANN20_SECONDS = 155.955;
export const ANN20_FRAMES = Math.floor(ANN20_SECONDS * FPS);

const TITLE_END = 5.44; // the editor's cut from title to presenter
const B_OFF = 5.606; // clip = N - B_OFF
const B_END = 12.905; // whip into the first announcement shot (R13 12.105 + 0.8)
const SHIFT = 0.8; // R13 = N - SHIFT
const D_START = 137.27; // R13 136.47 (the reference's last whip) + 0.8
const D_OFF1 = 129.696;
const GAP_A = 17.72; // clip seconds: the editor cut 17.72-17.886
const GAP_B = 17.886;
const D_OFF2 = 129.53;
const F_START = 151.084;
const F_TAIL0 = 4.471;

const IntroClip: React.FC = () => {
  // local time 0 = N TITLE_END
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = TITLE_END + frame / fps;
  const u = Math.max(0, n - B_OFF); // clip seconds
  const iw = 1 - ramp(n, TITLE_END - 0.15, TITLE_END + 0.4, easeOut);
  const wOut = whip(n - B_END, 1);
  const cam = {
    dx: iw * 300 + wOut.dx,
    scale: 1.02 + 0.05 * ramp(u, 0, B_END - B_OFF, (x) => x) + iw * 0.15 + wOut.s,
    blurX: iw * 60 + wOut.blurX,
  };
  const lead = Math.round((B_OFF - TITLE_END) * fps);
  return (
    <AbsoluteFill>
      {/* hold the clip's first frame until its audio starts */}
      <Sequence durationInFrames={lead} layout="none">
        <Freeze frame={0}>
          <Footage src={CLIP} cam={cam} />
        </Freeze>
      </Sequence>
      <Sequence from={lead} durationInFrames={Math.round(7.1 * fps)} layout="none">
        <Footage src={CLIP} cam={cam} />
      </Sequence>
      {/* the clip goes black at 7.17: hold 7.1 through the whip */}
      <Sequence from={lead + Math.round(7.1 * fps)} layout="none">
        <Freeze frame={Math.round(7.1 * fps)}>
          <Footage src={CLIP} cam={cam} />
        </Freeze>
      </Sequence>
      {INTRO_CALLOUTS.map((h, i) => (
        <Callout key={i} h={h} t={u} />
      ))}
    </AbsoluteFill>
  );
};

const HarvestOutro: React.FC = () => {
  // local time 0 = N D_START
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const n = D_START + frame / fps;
  const gapN = GAP_A + D_OFF1; // N where the editor's cut is (147.416)
  const u = n < gapN ? Math.max(7.8, n - D_OFF1) : n - D_OFF2; // clip seconds
  const c = camAt(u);
  const wIn = whip(n - D_START, -1);
  const wJump = whip(n - gapN, 1, 0.15, 160);
  const wOut = whip(n - F_START, -1);
  const w = {dx: wIn.dx + wJump.dx + wOut.dx, blurX: wIn.blurX + wJump.blurX + wOut.blurX, s: wIn.s + wJump.s + wOut.s};
  const cam = {dx: c.dx + w.dx, dy: c.dy, scale: 1 + c.ds + w.s, blurX: w.blurX};
  const f = (s: number) => Math.round(s * fps);
  const holdEnd = f(7.8 + D_OFF1 - D_START); // clip is black before 7.8: hold that frame
  const cut = f(gapN - D_START);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={holdEnd} layout="none">
        <Freeze frame={f(7.8)}>
          <Footage src={CLIP} cam={cam} />
        </Freeze>
      </Sequence>
      <Sequence from={holdEnd} durationInFrames={cut - holdEnd} layout="none">
        <Footage src={CLIP} startFrom={f(7.8)} cam={cam} />
      </Sequence>
      <Sequence from={cut} layout="none">
        <Footage src={CLIP} startFrom={f(GAP_B)} cam={cam} />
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

export const Ann20: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{backgroundColor: '#071c26'}}>
      {/* the announcements: Panel on the 13 Dec reference clock, 0.8 s later */}
      <Sequence from={f(SHIFT)} durationInFrames={f(D_START) - f(SHIFT)}>
        <Panel variant="ann20" />
      </Sequence>
      <Sequence from={f(TITLE_END)} durationInFrames={f(B_END) - f(TITLE_END)}>
        <IntroClip />
      </Sequence>
      <Sequence from={f(D_START)} durationInFrames={f(F_START) - f(D_START)}>
        <HarvestOutro />
      </Sequence>
      <Sequence from={f(F_START)}>
        <OffthreadVideo src={staticFile('ref-tail.mp4')} startFrom={f(F_TAIL0)} muted />
      </Sequence>
      <Intro t={t} dateLine="20 DECEMBER 2026" end={TITLE_END + 0.1} />
      <Audio src={staticFile('ann20-audio.m4a')} />
    </AbsoluteFill>
  );
};
