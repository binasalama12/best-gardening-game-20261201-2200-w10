// Amber Field Rows — handover program (Node 22, standard library only).
// The playable entry is the static site under game/ (open game/index.html in a
// desktop browser; it needs no server and makes no network requests). Running
// this file stages that site plus the screenshots/ folder into the output
// directory and asks the vendored make.fun helper to summarise the bundle as
// dossier.json for the judge.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// MAKEFUN_OUTPUT_DIR replaces the grader's default of /output when set.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DossierError,
  DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the two payload folders first; the dossier describes what landed there.
mkdirSync(targetDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(targetDir, 'game'), { recursive: true });
mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(targetDir, 'screenshots'), { recursive: true });
}

// Limits mirrored from the scorer's gate: at most four screenshots of 256 KiB
// each, and a game tree of at most 993 entries / 48 MiB with short paths.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(targetDir, 'dossier.json'), buildDossier(targetDir, limits));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier reports only the first problem; list them all so a local run
  // shows everything that would be refused, then fail the run.
  console.error(explainRefusals(targetDir, limits, err));
  process.exitCode = 1;
}

// ---- refusal listing: walk the staged bundle and name every broken limit ----

function explainRefusals(dir: string, caps: DossierCaps, err: Error): string {
  const problems: string[] = [];
  try {
    collectProblems(dir, caps, problems);
  } catch {
    // If the walk itself fails, the helper's own message below still explains.
  }
  if (problems.length === 0) return `main.ts: dossier.json not written: ${err.message}`;
  const head = `main.ts: dossier.json not written: ${problems.length} refusal(s):`;
  return [head, ...problems.map((p) => `  ${p}`), `(first refusal met: ${err.message})`].join('\n');
}

function collectProblems(dir: string, caps: DossierCaps, found: string[]): void {
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const isDir = (p: string): boolean => {
    try { return lstatSync(p).isDirectory(); } catch { return false; }
  };
  const listDir = (p: string, label: string) => {
    try { return readdirSync(p, { withFileTypes: true }); }
    catch { found.push(`dossier: ${label} cannot be read`); return []; }
  };

  // Game tree: count entries, sum bytes, flag long paths and a bad index.html.
  const gameDir = join(dir, 'game');
  if (!isDir(gameDir)) {
    found.push('dossier: game/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    let dirsSeen: string[] = [];
    const pending = [''];
    while (pending.length > 0) {
      const rel = pending.pop()!;
      for (const e of listDir(rel === '' ? gameDir : join(gameDir, rel), rel === '' ? 'game/' : `game/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        entries++;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
          found.push(`dossier cap: game/${path} path too long`);
        }
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) { dirsSeen.push(path); pending.push(path); }
        else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: game/${path} is a link or special file`);
      }
    }
    if (entries > (caps.game_max_files ?? Infinity)) found.push(`dossier cap: game/ has ${fmt(entries)} entries`);
    const total = files.reduce((s, f) => s + f.bytes, 0);
    if (total > (caps.game_max_bytes ?? Infinity)) found.push(`dossier cap: game/ totals ${fmt(total)} bytes`);
    const index = files.find((f) => f.path === 'index.html');
    if (dirsSeen.includes('index.html')) found.push('dossier: game/index.html is a directory');
    else if (!index) found.push('dossier: game/index.html is missing');
    else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes`);
  }

  // Screenshots: plain image files only, name/size/magic-byte checks.
  const shotsDir = join(dir, 'screenshots');
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = listDir(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    const maxCount = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (names.length === 0) found.push('dossier: screenshots/ holds no image');
    if (names.length > maxCount) found.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxCount)})`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name}: bad file name`);
      if (lstatSync(path).size > maxBytes) found.push(`dossier cap: screenshots/${name} is over ${fmt(maxBytes)} bytes`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const isPng = head.equals(pngMagic);
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
    }
  }
}
