/**
 * Entry program for "One Line, Anyone: Advice for a Fresh Start".
 *
 * The line is direct mentor advice for someone starting over, written to
 * be taped to a mirror: it forgives the lost time first (the shame that
 * blocks every restart), then gives one concrete action doable today --
 * pick up a pen and write the single thing you can do before noon.
 * Warmth first, insight second (lost-time guilt is the real wall), and
 * the last clause lands on today's one doable thing, with no coda after
 * it. No journeys, no chapters, no silver linings.
 *
 * The program writes that one sentence to entry.txt inside the directory
 * named by MAKEFUN_OUTPUT_DIR (falling back to /output when unset),
 * which is where the make.fun harness looks for the artifact it scores.
 * The gate wants UTF-8 text of 1 to 120 characters, one sentence, so
 * the sentence is validated here and refused instead of written if it
 * ever drifts outside the gate.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const FORGIVE =
  "Forgive yourself for the lost time, pick up a pen,";
const ACT = "and write the one thing you can do before noon.";

const TEXT = `${FORGIVE} ${ACT}`;

const OUTPUT_NAME = "entry.txt";
const CHAR_LIMIT = 120;

function validateText(text: string): void {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text !== trimmed) {
    throw new Error("entry must not start or end with white space");
  }
  if (text.length < 1 || text.length > CHAR_LIMIT) {
    throw new Error(
      `entry must be 1 to ${CHAR_LIMIT} characters, got ${text.length}`,
    );
  }
  if (text.includes("http") || text.includes("0x")) {
    throw new Error("entry must carry no links or wallet addresses");
  }
  const sentenceEnds = (text.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 1) {
    throw new Error(
      `entry must be exactly one sentence, got ${sentenceEnds} sentence-ending marks`,
    );
  }
}

function writeEntry(targetDir: string, text: string): string {
  validateText(text);
  mkdirSync(targetDir, { recursive: true });
  const artifact = join(targetDir, OUTPUT_NAME);
  writeFileSync(artifact, text, "utf-8");
  return artifact;
}

function main(): void {
  const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const written = writeEntry(destination, TEXT);
  const readBack = readFileSync(written, "utf-8");
  if (readBack !== TEXT) {
    throw new Error("read-back mismatch: entry.txt does not hold the sentence");
  }
  console.log(`wrote ${written} (${TEXT.length} chars):\n${TEXT}`);
}

main();
