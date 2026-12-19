import {Composition} from 'remotion';
import {Announcement, DURATION_FRAMES, FPS} from './Announcement';
import {Gold} from './v2/Gold';
import {Panel} from './v2/Panel';
import {Pop} from './v2/Pop';
import {REF_FRAMES} from './v2/kit';
import {Dec20, DEC20_FRAMES} from './v2/Dec20';
import {Ann20, ANN20_FRAMES} from './v2/Ann20';
import {Prophetic, R_FRAMES, RFPS, RH, RW} from './reel/Prophetic';

export const Root: React.FC = () => (
  <>
    {/* v1: original audio, no music */}
    <Composition id="Announcement" component={Announcement} durationInFrames={DURATION_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* v2: reference soundtrack (speech + background music), three styles */}
    <Composition id="StyleGold" component={Gold} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="StylePanel" component={Panel} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="StylePop" component={Pop} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* 20 Dec: new presenter intro / Harvest Prayer Home / outro */}
    <Composition id="Dec20" component={Dec20} durationInFrames={DEC20_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* the editor's 20 Dec cut (20th DEC ANN.mp4) restyled in Style B */}
    <Composition id="Ann20" component={Ann20} durationInFrames={ANN20_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* vertical reel: Prophetic Night */}
    <Composition id="PropheticNight" component={Prophetic} durationInFrames={R_FRAMES} fps={RFPS} width={RW} height={RH} />
  </>
);
