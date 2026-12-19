// boost-x-daily-20261218-2000 entry program.
//
// Reads POSTS.json, audits the list of entry post addresses offline, and
// copies the file byte for byte to the output directory. Node standard
// library only, no network, no wall clock: two runs write identical bytes.
//
// Usage (grader):  MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Usage (manual):  node main.ts POSTS.json out.json

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// x.com and twitter.com spellings of a status address both pass.
const STATUS_URL =
  /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;

function fail(message: string): never {
  throw new Error(`POSTS.json audit failed: ${message}`);
}

// Audit the parsed document. Returns the single account handle named.
function audit(doc: unknown): string {
  if (typeof doc !== "object" || doc === null || Array.isArray(doc)) {
    fail("top level must be an object");
  }
  const keys = Object.keys(doc as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== "posts") {
    fail('the only key must be "posts"');
  }
  const posts = (doc as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) fail('"posts" must be an array');
  if (posts.length < 1 || posts.length > 4) {
    fail(`expected 1 to 4 posts, found ${posts.length}`);
  }
  const seen = new Set<string>();
  let handle: string | null = null;
  for (const entry of posts) {
    if (typeof entry !== "string") fail("every post must be a string address");
    if (entry.includes("?") || entry.includes("#")) {
      fail(`address carries a query or fragment: ${entry}`);
    }
    if (/placeholder|example|your[-_]?handle/i.test(entry)) {
      fail(`address looks like a placeholder: ${entry}`);
    }
    const match = STATUS_URL.exec(entry);
    if (!match) fail(`not a bare https status address: ${entry}`);
    if (seen.has(entry)) fail(`duplicate address: ${entry}`);
    seen.add(entry);
    if (handle === null) handle = match[1];
    else if (handle !== match[1]) {
      fail(`posts name more than one account: ${handle} and ${match[1]}`);
    }
  }
  return handle as string;
}

// The audit checks itself on every run: each malformed list below must be
// refused, and a well-formed one must pass, or the program stops.
function selfTest(): void {
  const good = {
    posts: [
      "https://x.com/Someone/status/123",
      "https://twitter.com/Someone/status/456",
    ],
  };
  if (audit(good) !== "Someone") fail("self-test: good list refused");
  const bad: unknown[] = [
    { posts: [] },
    { posts: ["https://x.com/Someone/status/1", "https://x.com/Someone/status/1"] },
    { posts: ["https://x.com/Someone/status/1?s=20"] },
    { posts: ["https://x.com/Someone/status/1", "https://x.com/Other/status/2"] },
    { posts: ["http://x.com/Someone/status/1"] },
    { posts: ["https://x.com/your-handle/status/1"] },
    { posts: ["not an address"] },
    { wrong: [] },
  ];
  for (const doc of bad) {
    let refused = false;
    try {
      audit(doc);
    } catch {
      refused = true;
    }
    if (!refused) fail(`self-test: bad list accepted: ${JSON.stringify(doc)}`);
  }
}

function main(): void {
  selfTest();
  const [argIn, argOut] = process.argv.slice(2);
  const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
  const inputPath = argIn ?? join(botDir, "POSTS.json");
  const outputPath =
    argOut ?? join(process.env.MAKEFUN_OUTPUT_DIR ?? "out", "POSTS.json");

  const raw = readFileSync(inputPath);
  let doc: unknown;
  try {
    doc = JSON.parse(raw.toString("utf8"));
  } catch {
    fail("file is not valid JSON");
  }
  audit(doc);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, raw);
}

main();
