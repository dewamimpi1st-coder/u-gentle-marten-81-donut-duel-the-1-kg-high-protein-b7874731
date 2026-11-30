// Donut Duel — The 1 kg High-Protein Recipe, a make.fun entry
// (Node 22, standard library only).
//
// This entrypoint writes the graded output: one recipe text, entry.txt,
// 1-1000 UTF-8 characters, baked from 1 kg of high-protein flour. It reads
// nothing from /input, makes no network request, and writes the same bytes
// on every run, because the recipe is a fixed string in this file.
//
// The grader runs as an unprivileged user with the repository read-only, so
// this program only ever writes under the output directory it is given, and
// never changes any mode: it reads MAKEFUN_OUTPUT_DIR (falling back to
// /output) and writes nothing anywhere else. It never chmods the output
// directory (that failed with EPERM in earlier entries), and if a previous
// run left a read-only entry.txt behind it unlinks it first instead of
// overwriting it in place.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The recipe: 965 characters (982 bytes), no trailing newline. Every amount is exact,
// every step carries its time and temperature, two toppings, three
// anti-fail tips. Baking numbers: 55% hydration (550 ml milk per 1 kg
// flour), 1.1% instant yeast, 1.5% salt, 13% sugar, 9% butter, 2 eggs.
const RECIPE = `High-Protein Donuts, Soft & Fluffy — 1 kg Flour

Ingredients: 1 kg high-protein flour, 11 g instant yeast, 130 g sugar, 2 eggs (110 g), 550 ml warm milk, 90 g butter, 15 g salt. Makes 26 donuts.

1. Mix flour, yeast and sugar. Add milk and eggs; knead 8 minutes until smooth.
2. Add butter and salt; knead 10 minutes until elastic (windowpane test).
3. Bulk proof 60–90 minutes at 27°C until doubled in size.
4. Punch down, shape 26 balls, poke a hole in each. Proof 30–45 minutes until puffy.
5. Fry at 170–175°C, 60–90 seconds per side, until golden. Drain on a wire rack.

Toppings: (a) Classic sugar: roll warm donuts in cinnamon sugar. (b) Chocolate glaze: melt 150 g chocolate with 30 g butter, dip, add sprinkles.

Anti-fail tips: (1) Hold oil at 170–175°C with a thermometer — cooler oil soaks in, hotter oil burns the outside, raw inside. (2) Never crowd the pan; space lets donuts rise fully. (3) Drain on a rack, not paper, and store sealed to stay soft.`;

/** The scorer's gate: entry.txt must be 1-1000 UTF-8 characters. */
const MAX_CHARS = 1000;

const chars = [...RECIPE].length;
if (chars < 1 || chars > MAX_CHARS) {
  process.stderr.write(`donut duel: recipe is ${chars} characters, outside the 1-${MAX_CHARS} gate\n`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, 'entry.txt');
// Unlink first so a read-only entry.txt left by an earlier run cannot
// block the write with EACCES; unlinking only needs the directory writable.
if (existsSync(dest)) {
  try {
    unlinkSync(dest);
  } catch {
    // Fall through and let the write report the real error.
  }
}
writeFileSync(dest, RECIPE, 'utf8');

process.stdout.write(`donut duel: wrote ${dest} (${chars} characters, ${Buffer.byteLength(RECIPE, 'utf8')} bytes)\n`);
