// Render a contact sheet of stills for visual QA: node scripts/stills.mjs 100 300 620 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const frames = process.argv.slice(2).map(Number);
const outDir = process.env.STILLS_DIR || 'out/stills';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_BROWSER || null;
const composition = await selectComposition({serveUrl, id: 'BenTVCinematicPromo', browserExecutable});
for (const frame of frames) {
  await renderStill({composition, serveUrl, frame, output: `${outDir}/f${String(frame).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5, browserExecutable});
  console.log('rendered', frame);
}
