// The entry is the post on X. The grader only needs POST.json, so this copies it from the
// repository root to the output folder. Node 22, standard library only, no network, no clock.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(join(botDir, 'POST.json'), join(outputDir, 'POST.json'));
} catch (error) {
  console.error(`POST.json could not be copied from ${botDir}: ${(error as Error).message}`);
  process.exit(1);
}
