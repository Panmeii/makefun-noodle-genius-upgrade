// One Instant Noodle Pack, One Genius Upgrade
// make.fun competition: u-bryanphan-one-instant-noodle-pack-one-genius-upgrade-cc669993
//
// The entry is a single plain-text sentence: the one best real-world upgrade
// for a packet of instant noodles. The program writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (the /output mount in the grading sandbox)
// and then verifies its own output before exiting: the gate requires UTF-8
// text of 1 to 180 characters that is not only white space, so any failure
// here is a hard error (non-zero exit) instead of a silent bad artifact.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Crack a jammy soft-boiled egg over the steaming noodles so its golden yolk melts into the broth, turning a cheap packet into a rich, silky ramen-shop bowl.";

const MIN_CHARS = 1;
const MAX_CHARS = 180;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// --- Original verification stage (agent-authored) ---
// Re-read what was actually written and check it against the gate:
// one sentence, 1-180 characters, not only white space, single line.
const written = readFileSync(outPath, "utf8");

const fail = (reason: string): never => {
  console.error(`VERIFICATION FAILED: ${reason}`);
  process.exit(1);
};

if (written.length < MIN_CHARS || written.length > MAX_CHARS) {
  fail(`entry is ${written.length} characters, outside the ${MIN_CHARS}-${MAX_CHARS} range`);
}
if (written.trim().length === 0) {
  fail("entry is only white space");
}
if (written.includes("\n")) {
  fail("entry must be a single line");
}
if (!written.trimEnd().endsWith(".")) {
  fail("entry must be one complete sentence ending with a period");
}
const sentenceCount = written.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
if (sentenceCount !== 1) {
  fail(`entry must be exactly one sentence, found ${sentenceCount}`);
}
// The upgrade must be named, not implied: the entry's one genius upgrade
// is the egg, so the sentence has to say so.
if (!/egg/i.test(written)) {
  fail('entry never names its upgrade ("egg")');
}
// Clean spacing: no double spaces and no leading/trailing space.
if (/  /.test(written) || written !== written.trim()) {
  fail("entry has stray spacing");
}
// Valid UTF-8 round-trip.
if (Buffer.from(written, "utf8").toString("utf8") !== written) {
  fail("entry is not valid UTF-8");
}

console.log(`OK: entry.txt written (${written.length} characters) and verified.`);
console.log(written);
