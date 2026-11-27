// makefun-x-reposts-02 entry by @tri-le.
// The entry is a list of posts on X from @donglaochoicoin, each quoting a different post of @makefunai.
// This program hands that list to the grader: it reads POSTS.json from the repository and writes it to the output dir.
//
// Local run: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/\d+$/;

function fail(msg: string): never {
  console.error(`POSTS.json: ${msg}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(repoDir, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`cannot read it from ${repoDir}: ${(err as Error).message}`);
}

// Check the shape the gate expects before handing it over: {"posts": [1..15 post addresses]}.
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('is not valid JSON');
}
const posts = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(posts)) fail('needs a "posts" list');
if (posts.length < 1 || posts.length > 15) fail(`lists ${posts.length} posts; 1 to 15 are allowed`);
for (const p of posts) {
  if (typeof p !== 'string' || !POST_URL.test(p)) fail(`not an X post address: ${JSON.stringify(p)}`);
}
if (Buffer.byteLength(raw) > 16384) fail('is over 16384 bytes');

mkdirSync(outDir, { recursive: true });
// Write the bytes as they are, so both grader runs produce identical output.
writeFileSync(join(outDir, 'POSTS.json'), raw);
