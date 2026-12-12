import {Config} from '@remotion/cli/config';

// Remotion's own browser download host may be blocked; use a local headless shell
// when one is available (set REMOTION_BROWSER to override).
const local =
  process.env.REMOTION_BROWSER ??
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
import fs from 'fs';
if (fs.existsSync(local)) Config.setBrowserExecutable(local);

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setConcurrency(4);
