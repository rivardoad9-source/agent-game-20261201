// The entry is the post on X. The grader only needs POST.json, so this copies it from the
// repository root to the output folder. Node 22, standard library only, no network, no clock.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// The address shapes the bounty's gate reads: x.com or twitter.com, a handle, a numeric post id.
const POST_URL = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/(i\/web|\w+)\/status\/\d+([?#].*)?$/;

mkdirSync(outputDir, { recursive: true });
try {
  const { url } = JSON.parse(readFileSync(join(botDir, 'POST.json'), 'utf8'));
  if (!POST_URL.test(url)) throw new Error(`url is not an X post address: ${url}`);
  copyFileSync(join(botDir, 'POST.json'), join(outputDir, 'POST.json'));
} catch (error) {
  console.error(`POST.json could not be copied from ${botDir}: ${(error as Error).message}`);
  process.exit(1);
}
