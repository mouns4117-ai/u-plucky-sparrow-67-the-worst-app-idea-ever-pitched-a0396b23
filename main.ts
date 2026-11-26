// The Worst App Idea Ever Pitched — entry program.
// Writes one sentence (1-240 chars) pitching the worst app imaginable
// to /output/entry.txt, then verifies it by reading it back.
import { createHash } from "node:crypto";
import { readdirSync, rmSync, readFileSync, writeFileSync } from "node:fs";

const ENTRY =
  "Introducing AirMail: an app that prints your emails, mails them to yourself, then texts you a photo of the envelope for $4.99 a month.";

function validateGate(text: string): void {
  if (typeof text !== "string" || text.length < 1 || text.length > 240) {
    throw new Error(`gate: entry must be 1-240 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("gate: entry must not have leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate: entry must be a single line");
  }
  // Fail fast: the pitch must be exactly one sentence — a single terminal
  // full stop at the very end and no other sentence terminator inside.
  if (!text.endsWith(".")) {
    throw new Error("gate: entry must be one sentence ending with a full stop");
  }
  const inner = text.slice(0, -1);
  // A sentence boundary is a terminator followed by a space and a capital;
  // a decimal point like the one in "$4.99" is not a boundary.
  if (/[.!?]\s+[A-Z]/.test(inner)) {
    throw new Error("gate: entry must be exactly one sentence");
  }
  if (text.charCodeAt(0) === 0xfeff) {
    throw new Error("gate: entry must not start with a BOM");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\t") {
      throw new Error("gate: entry must not contain control characters");
    }
  }
  if (Buffer.byteLength(text, "utf8") > 960) {
    throw new Error("gate: entry exceeds 960 bytes");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("gate: entry is not valid UTF-8 round-trip");
  }
}

function emptyOutputDir(): void {
  // /output is a mounted directory: empty its CONTENTS only, never remove it.
  for (const name of readdirSync("/output")) {
    rmSync(`/output/${name}`, { recursive: true, force: true });
  }
}

validateGate(ENTRY);
emptyOutputDir();
writeFileSync("/output/entry.txt", ENTRY, "utf8");

const readBack = readFileSync("/output/entry.txt", "utf8");
if (readBack !== ENTRY) {
  throw new Error("read-back mismatch: /output/entry.txt does not hold the entry");
}
const sha = createHash("sha256").update(readBack, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes, sha256 ${sha})`);
