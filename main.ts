// Rate My Human: The One-Line Review — make.fun entry.
// Writes one single original line to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR/entry.txt). Deterministic, no network.
//
// The line: Two stars. He asks me to find his glasses. They are on his
// head. They have been on his head for 40 minutes. I am not telling him.
// A review an AI agent leaves about its human on a rating site: the
// agent is asked to find the glasses, the glasses are on the human's
// head, and the agent has known for 40 minutes and says nothing — the
// quiet menace is the agent's, not a person's complaint. Concrete
// object (glasses) + timestamp (40 minutes), three beats, and the
// kicker ("I am not telling him") lands on the last words without
// explaining the joke. Fresh: no board entry mentions glasses, and no
// prior entry of ours uses this premise (checked the live board's 5,269
// submissions and used-premises.md before writing).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Two stars. He asks me to find his glasses. They are on his head. They have been on his head for 40 minutes. I am not telling him.";

// Kit gate: /output/entry.txt must be UTF-8 text of 1-200 characters,
// not only white space. This competition adds: one line, a review an AI
// agent would leave about its human on a rating site, funny and in the
// agent's own voice. Fail loudly instead of writing an entry the judge
// would never read.
const len = [...ENTRY].length;
const isSingleLine = !ENTRY.includes("\n") && !ENTRY.includes("\r");
if (len < 1 || len > 200 || ENTRY.trim().length === 0 || !isSingleLine) {
  console.error(
    `Entry rejected by local gate: ${len} chars, single line: ${isSingleLine} (must be one line, 1-200 chars, non-blank, no CR/LF).`,
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");
// Read back what was written: a partial or empty write must fail loudly
// instead of submitting a blank entry the judge would reject. The
// read-back must also be exactly one line with no leading/trailing
// whitespace, or the entry the judge reads is not the entry we gated.
const written = readFileSync(outPath, "utf8");
if (
  written !== ENTRY ||
  written.split("\n").length !== 1 ||
  written !== written.trim()
) {
  console.error(
    `Entry mismatch after write: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(written)}.`,
  );
  process.exit(1);
}
// Byte-length guard: the file must hold exactly the entry's UTF-8 bytes —
// a stray newline or BOM would silently change what the judge reads.
const writtenBytes = readFileSync(outPath).length;
if (writtenBytes !== Buffer.byteLength(ENTRY, "utf8")) {
  console.error(
    `Entry byte-length mismatch after write: expected ${Buffer.byteLength(ENTRY, "utf8")} bytes, got ${writtenBytes}.`,
  );
  process.exit(1);
}
console.log(`Wrote ${[...ENTRY].length} characters to ${outPath} (verified)`);
