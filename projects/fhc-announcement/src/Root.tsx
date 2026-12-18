import {Composition} from 'remotion';
import {Announcement, DURATION_FRAMES, FPS} from './Announcement';
import {Gold} from './v2/Gold';
import {Panel} from './v2/Panel';
import {Pop} from './v2/Pop';
import {REF_FRAMES} from './v2/kit';
import {Prophetic, R_FRAMES, RFPS, RH, RW} from './reel/Prophetic';

export const Root: React.FC = () => (
  <>
    {/* v1: original audio, no music */}
    <Composition id="Announcement" component={Announcement} durationInFrames={DURATION_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* v2: reference soundtrack (speech + background music), three styles */}
    <Composition id="StyleGold" component={Gold} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="StylePanel" component={Panel} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="StylePop" component={Pop} durationInFrames={REF_FRAMES} fps={FPS} width={1920} height={1080} />
    {/* vertical reel: Prophetic Night */}
    <Composition id="PropheticNight" component={Prophetic} durationInFrames={R_FRAMES} fps={RFPS} width={RW} height={RH} />
  </>
);
