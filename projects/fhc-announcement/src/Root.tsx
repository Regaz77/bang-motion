import {Composition} from 'remotion';
import {Announcement, DURATION_FRAMES, FPS} from './Announcement';

export const Root: React.FC = () => (
  <Composition
    id="Announcement"
    component={Announcement}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
