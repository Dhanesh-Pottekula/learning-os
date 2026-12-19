#!/usr/bin/env node
// build-answers.js — bundles your private my-data/profile.json + engine/scripts/answers.js
// into a single git-ignored browser-ready file: engine/scripts/answers.bundle.js.
// Run after editing my-data/profile.json:  node engine/scripts/build-answers.js
const fs = require('fs');
const path = require('path');
const os = require('os');

function resolveDataDir() {
  if (process.env.JOB_APPLY_DATA) return process.env.JOB_APPLY_DATA;
  const ptr = path.join(os.homedir(), '.config', 'job-apply', 'data-dir');
  if (fs.existsSync(ptr)) {
    const d = fs.readFileSync(ptr, 'utf8').trim();
    if (d && fs.existsSync(d)) return d;
  }
  return path.resolve(__dirname, '../../my-data');
}

const dataDir = resolveDataDir();
const profilePath = path.join(dataDir, 'profile.json');
if (!fs.existsSync(profilePath)) {
  console.error('Missing profile.json at:', profilePath);
  console.error('Run ./setup.sh first to initialize my-data/ from templates.');
  process.exit(1);
}

const profileJson = JSON.stringify(JSON.parse(fs.readFileSync(profilePath, 'utf8')), null, 2);
const engineSrc = fs.readFileSync(path.join(__dirname, 'answers.js'), 'utf8');
const outPath = path.join(__dirname, 'answers.bundle.js');

const banner = [
  '// AUTO-GENERATED — DO NOT COMMIT OR SHARE (contains private profile.json).',
  '// Regenerate with: node engine/scripts/build-answers.js',
  `(typeof window !== 'undefined' ? window : globalThis).__JA_PROFILE = ${profileJson};`,
  ''
].join('\n');

fs.writeFileSync(outPath, banner + engineSrc, 'utf8');
console.log('Built browser bundle:', outPath);
