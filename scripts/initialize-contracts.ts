// scripts/initialize-contracts.ts
// Initialization helper for the Simple Voting System.
// - Comments in English only (per pre-work requirement).
// - The voting contract does not require any on-chain initialization,
//   but this script can optionally seed an initial proposal on DEVNET.
// - Usage examples:
//     INIT_TITLE="Hello" INIT_DESC="World" INIT_DURATION=5 npm run init:contracts -- --devnet
//
// Notes:
// - DEVNET ONLY: this uses `clarinet console` to call the contract locally.
// - TESTNET/MAINNET: this script does not broadcast transactions.
//   Use the Stacks Explorer or a stacks.js script to call `create-proposal` on-chain.

import { spawnSync } from "node:child_process";

function sh(cmd: string, args: string[]) {
  const res = spawnSync(cmd, args, { stdio: "inherit" });
  if (res.error) {
    console.error(`[initialize-contracts] failed to start "${cmd}":`, res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`[initialize-contracts] command failed: ${cmd} ${args.join(" ")}`);
    process.exit(res.status ?? 1);
  }
}

function parseArgs(): { devnet: boolean } {
  const devnet = process.argv.includes("--devnet");
  return { devnet };
}

function escapeClarityUtf8(s: string): string {
  // Escape backslashes and double quotes for safe embedding in a Clarity string literal u"..."
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function ensureOptionalBounds(title?: string, desc?: string, duration?: number) {
  if (title && title.length > 100) {
    console.error("[initialize-contracts] INIT_TITLE exceeds 100 chars (contract bound).");
    process.exit(1);
  }
  if (desc && desc.length > 500) {
    console.error("[initialize-contracts] INIT_DESC exceeds 500 chars (contract bound).");
    process.exit(1);
  }
  if (duration !== undefined && (duration < 0 || !Number.isFinite(duration))) {
    console.error("[initialize-contracts] INIT_DURATION must be a non-negative integer.");
    process.exit(1);
  }
}

(function main() {
  const { devnet } = parseArgs();

  const titleRaw = process.env.INIT_TITLE;
  const descRaw = process.env.INIT_DESC;
  const durationRaw = process.env.INIT_DURATION;

  if (!titleRaw && !descRaw && !durationRaw) {
    console.log("[initialize-contracts] nothing to initialize (no INIT_* env provided).");
    console.log("[initialize-contracts] tip: to seed an initial proposal on DEVNET, run:");
    console.log('  INIT_TITLE="Hello" INIT_DESC="World" INIT_DURATION=5 npm run init:contracts -- --devnet');
    process.exit(0);
  }

  const duration = durationRaw ? Number(durationRaw) : 5;
  ensureOptionalBounds(titleRaw, descRaw, duration);

  if (!devnet) {
    console.log("[initialize-contracts] non-devnet networks are not supported by this helper.");
    console.log("[initialize-contracts] use Stacks Explorer or a stacks.js script to call `create-proposal` on testnet/mainnet.");
    process.exit(0);
  }

  if (!titleRaw || !descRaw) {
    console.error("[initialize-contracts] DEVNET seeding requires INIT_TITLE and INIT_DESC.");
    process.exit(1);
  }

  const title = escapeClarityUtf8(titleRaw);
  const desc = escapeClarityUtf8(descRaw);

  // Build a single REPL expression to create a proposal via devnet console.
  // Clarity call:
  //   (contract-call? .voting create-proposal u"Title" u"Desc" u<duration>)
  const expr = `(contract-call? .voting create-proposal u"${title}" u"${desc}" u${duration})`;

  console.log("[initialize-contracts] seeding initial proposal on DEVNET via clarinet console...");
  sh("clarinet", ["console", "--devnet", "--execute", expr]);

  console.log("[initialize-contracts] done.");
})();