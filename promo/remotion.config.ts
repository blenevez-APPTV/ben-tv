import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer('swangle');
// Use the pre-installed headless shell when available (set REMOTION_BROWSER to override).
const browser = process.env.REMOTION_BROWSER;
if (browser) Config.setBrowserExecutable(browser);
