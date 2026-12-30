// The bus explains itself, in one sentence, for rolling past the stop
// while a passenger stood there waving. Smug, administrative, unrepentant:
// it filed the waving human under street furniture and kept its confidence.
//
// The grader runs this with cwd elsewhere and hands over a writable
// directory through MAKEFUN_OUTPUT_DIR, so the sentence lands in
// entry.txt there. A local run without that variable writes to cwd.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "You were standing so still I filed you under street furniture and rolled on with confidence.";

// The gate is 1-280 UTF-8 characters and exactly one sentence. Check the
// line here, before writing, so a bad edit fails loudly at run time
// instead of quietly shipping a two-sentence or over-long entry.
function checkLine(line: string): void {
  if (line.length === 0) throw new Error("entry line is empty");
  if (line.length > 280) {
    throw new Error(`entry line is ${line.length} chars, gate is 280`);
  }
  if (line.trim() !== line) throw new Error("entry line has edge whitespace");
  if (/\s\s/.test(line)) throw new Error("entry line has doubled whitespace");
  const stops = line.match(/[.!?]/g) ?? [];
  if (stops.length !== 1 || !line.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending in a full stop");
  }
}

function pickOutputDir(): string {
  const handed = process.env.MAKEFUN_OUTPUT_DIR;
  if (handed !== undefined && handed.trim() !== "") return handed;
  return process.cwd();
}

function emit(): void {
  checkLine(LINE);
  const dir = pickOutputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE + "\n", { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(target, 0o644);
  } catch {
    // Some filesystems refuse chmod; the write above already set the mode.
  }
  // Read back exactly what the grader will read and compare it whole.
  const back = readFileSync(target, "utf8");
  if (back !== LINE + "\n") throw new Error("entry.txt read-back mismatch");
}

emit();
