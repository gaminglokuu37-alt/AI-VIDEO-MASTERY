import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const webDir = process.cwd();
const apiDir = path.join(webDir, 'src', 'app', 'api');
const stashDir = path.join(webDir, '.api-stash-tmp');

let moved = false;
try {
  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(stashDir)) {
      fs.rmSync(stashDir, { recursive: true, force: true });
    }
    fs.renameSync(apiDir, stashDir);
    moved = true;
  }

  const nextBin = path.join(webDir, 'node_modules', 'next', 'dist', 'bin', 'next');
  const result = spawnSync(process.execPath, [nextBin, 'build'], {
    cwd: webDir,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  const apkSrc = path.join(webDir, 'storage', 'apk', 'ai-video-mastery-release.apk');
  if (fs.existsSync(apkSrc)) {
    const apkDestDir = path.join(webDir, 'out', 'downloads');
    fs.mkdirSync(apkDestDir, { recursive: true });
    fs.copyFileSync(apkSrc, path.join(apkDestDir, 'ai-video-mastery-release.apk'));
  }
} finally {
  if (moved && fs.existsSync(stashDir)) {
    if (!fs.existsSync(apiDir)) {
      fs.renameSync(stashDir, apiDir);
    }
  }
}
