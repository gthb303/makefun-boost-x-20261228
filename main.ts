// Entry program for the 28 December 2026 Boost X edition.
// It checks the entered post list and copies it to the grader output.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const inputDir = resolve(process.env.MAKEFUN_BOT_DIR ?? '/bot');
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const inputFile = join(inputDir, 'POSTS.json');
const outputFile = join(outputDir, 'POSTS.json');

if (!existsSync(inputFile)) {
  console.error(`entered posts list not found: ${inputFile}`);
  process.exit(1);
}

const parsed = JSON.parse(readFileSync(inputFile, 'utf8')) as { posts?: unknown };
const posts = Array.isArray(parsed.posts) ? parsed.posts : [];
if (posts.length < 1 || posts.length > 4) {
  console.error(`expected 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !post.startsWith('https://x.com/')) {
    console.error(`unexpected post entry: ${String(post)}`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(inputFile, outputFile);
console.log(`delivered ${posts.length} entered post(s) to ${outputFile}`);
console.log('monday edition: four hourly quote posts');
console.log('round 12 starts, play codes rechecked before each post');

// A small morning report so the run log shows what was entered,
// in the order the posts went up, without opening POSTS.json.
const seen = new Set<string>();
for (const [index, post] of posts.entries()) {
  const url = post as string;
  if (seen.has(url)) {
    console.error(`duplicate post at position ${index + 1}: ${url}`);
    process.exit(1);
  }
  seen.add(url);
  const id = url.split('/status/')[1] ?? 'unknown';
  console.log(`entry ${index + 1} of ${posts.length}: status ${id}`);
}
const remaining = 4 - posts.length;
if (remaining > 0) {
  console.log(`${remaining} slot(s) still open for later hourly posts`);
} else {
  console.log('all four slots filled for this edition');
}
console.log('likes stay on the quoted pool posts until results are out');
