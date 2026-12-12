# Faith Harvest Church — season announcement (Remotion)

Overlays the church's event flyers and key-word callouts on the announcement video,
timed to a word-level transcript of the speech. Bang Motion rules applied: camera
moves to the subject (the footage slides away and pushes in when a flyer or statement
appears), words rise with directional blur, everything is a pure function of the frame.

- `src/timeline.ts` — every flyer, chip, headline and statement, in seconds of the source
- `src/Announcement.tsx` — the components (footage camera, flyer card, chips, text)
- `public/flyers/` — the six flyers; `public/fonts/` — Fraunces + Outfit (bundled, no network)

The source video is not committed. Put it at `public/annvid.mp4`, then:

```bash
npm install
npm run studio   # preview / scrub
npm run render   # -> out/announcement.mp4
```

`remotion.config.ts` uses a local headless Chromium when one exists; set
`REMOTION_BROWSER` to point at another.
