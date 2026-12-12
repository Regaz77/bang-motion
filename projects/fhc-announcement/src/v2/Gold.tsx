// Style A — "Gold cinematic": the first cut's look (3D flyer card, gold chips,
// Fraunces italic), now on the reference soundtrack with its own title intro.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrollWords, FlyerCard, LowerThird, SideBlock, camera} from '../Announcement';
import {FLYERS, HEADLINES, SIDE_STATEMENTS} from '../timeline';
import {Footage, INTRO_END, ramp, easeIn, easeInOut, refToSrc} from './kit';

const GOLD = '#EBCB8B';
const CREAM = '#FFF7E8';

const GoldIntro: React.FC<{t: number}> = ({t}) => {
  if (t > INTRO_END + 0.8) return null;
  const out = ramp(t, INTRO_END - 0.5, INTRO_END + 0.6, easeInOut);
  const line = ramp(t, 1.4, 2.6, easeInOut);
  const word = (i: number) => ramp(t, 0.5 + i * 0.22, 1.3 + i * 0.22);
  const sub = ramp(t, 2.3, 3.2);
  const words = ['Sunday', 'announcements'];
  return (
    <AbsoluteFill style={{opacity: 1 - out, pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(60% 70% at 50% 42%, #24324a 0%, #0B1626 70%), #0B1626',
        }}
      />
      {/* light rays that slowly turn */}
      <AbsoluteFill
        style={{
          background: `conic-gradient(from ${t * 6}deg at 50% -10%, transparent 0deg, rgba(235,203,139,0.16) 8deg, transparent 18deg, transparent 40deg, rgba(235,203,139,0.12) 48deg, transparent 60deg, transparent 300deg, rgba(235,203,139,0.14) 312deg, transparent 325deg)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* drifting dust */}
      {Array.from({length: 40}).map((_, i) => {
        const x = (i * 197) % 1920;
        const y = (((i * 113) % 1080) - t * (14 + (i % 5) * 6) + 1080) % 1080;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 3 + (i % 3) * 2,
              height: 3 + (i % 3) * 2,
              borderRadius: 9,
              background: GOLD,
              opacity: 0.15 + 0.35 * Math.abs(Math.sin(t * 1.3 + i)),
            }}
          />
        );
      })}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${1 + out * 0.25})`,
          filter: `blur(${out * 10}px)`,
        }}
      >
        <div style={{fontFamily: 'Fraunces', fontSize: 150, lineHeight: 1, color: CREAM, fontWeight: 500}}>
          {words.map((w, i) => (
            <span
              key={w}
              style={{
                display: 'inline-block',
                marginRight: 34,
                fontStyle: i === 1 ? 'italic' : 'normal',
                color: i === 1 ? GOLD : CREAM,
                opacity: word(i),
                transform: `translateY(${(1 - word(i)) * 70}px)`,
                filter: `blur(${(1 - word(i)) * 14}px)`,
              }}
            >
              {w}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 34,
            height: 3,
            width: 760 * line,
            background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
          }}
        />
        <div
          style={{
            marginTop: 30,
            fontFamily: 'Outfit',
            fontWeight: 500,
            fontSize: 40,
            letterSpacing: '0.28em',
            color: CREAM,
            opacity: sub,
            transform: `translateY(${(1 - sub) * 20}px)`,
          }}
        >
          FAITH HARVEST CHURCH · 13 DEC 2026
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Gold: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ts = refToSrc(t);
  const cam = camera(ts);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1626'}}>
      <Footage cam={{dx: cam.dx, scale: cam.scale * (t < INTRO_END + 1 ? 1 + 0.12 * (1 - ramp(t, INTRO_END - 0.4, INTRO_END + 0.9, easeInOut)) : 1)}} />
      <BrollWords t={ts} />
      {HEADLINES.map((h, i) => (
        <LowerThird key={i} h={h} t={ts} />
      ))}
      {SIDE_STATEMENTS.map((s, i) => (
        <SideBlock key={i} s={s} t={ts} />
      ))}
      {FLYERS.map((f, i) => (
        <FlyerCard key={i} f={f} t={ts} />
      ))}
      <GoldIntro t={t} />
      <Audio src={staticFile('ref-audio.m4a')} />
    </AbsoluteFill>
  );
};
