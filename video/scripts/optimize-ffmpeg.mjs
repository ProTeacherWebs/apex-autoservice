import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';

if (!ffmpegPath) {
  throw new Error('ffmpeg-static binary path was not found');
}

const rawInput = path.resolve(process.cwd(), 'out/hero-raw.mp4');
const outDir = path.resolve(process.cwd(), '../public/videos');
const outVideo = path.join(outDir, 'hero-bg.mp4');
const outPoster = path.join(outDir, 'hero-poster.jpg');

if (!fs.existsSync(rawInput)) {
  throw new Error(`Raw Remotion output missing at ${rawInput}`);
}

fs.mkdirSync(outDir, { recursive: true });

execFileSync(
  ffmpegPath,
  [
    '-y',
    '-i',
    rawInput,
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '24',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-vf',
    'scale=1280:720:flags=lanczos',
    outVideo,
  ],
  { stdio: 'inherit' }
);

execFileSync(
  ffmpegPath,
  ['-y', '-i', outVideo, '-frames:v', '1', '-q:v', '3', outPoster],
  { stdio: 'inherit' }
);

const videoSizeMb = (fs.statSync(outVideo).size / (1024 * 1024)).toFixed(2);
const posterSizeKb = (fs.statSync(outPoster).size / 1024).toFixed(1);
console.log(`Optimized hero-bg.mp4: ${videoSizeMb} MB, hero-poster.jpg: ${posterSizeKb} KB`);
