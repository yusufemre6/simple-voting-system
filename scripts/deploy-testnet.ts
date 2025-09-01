// scripts/deploy-testnet.ts
// Testnet deployment runner for Clarinet CLI (uses --testnet and --low-cost)

import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

function sh(cmd: string, args: string[]) {
  const res = spawnSync(cmd, args, { stdio: "inherit" });
  if (res.error) {
    console.error(`[deploy-testnet] failed to start "${cmd}":`, res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`[deploy-testnet] command failed: ${cmd} ${args.join(" ")}`);
    process.exit(res.status ?? 1);
  }
}

function ensureFile(pathRel: string) {
  const p = resolve(process.cwd(), pathRel);
  if (!existsSync(p)) {
    console.error(`[deploy-testnet] missing required file: ${pathRel}`);
    process.exit(1);
  }
}

// Sanity checks
ensureFile("Clarinet.toml");
ensureFile("contracts/voting.clar");
ensureFile("settings/Testnet.toml");

console.log("[deploy-testnet] checking contract...");
sh("clarinet", ["check"]);

console.log("[deploy-testnet] generating deployment plan (--testnet --low-cost)...");
sh("clarinet", ["deployments", "generate", "--testnet", "--low-cost"]);

console.log("[deploy-testnet] applying deployment plan (--testnet)...");
sh("clarinet", ["deployments", "apply", "--testnet"]);

// If your Clarinet requires explicit publish, uncomment below:
// console.log("[deploy-testnet] publishing (--testnet)...");
// sh("clarinet", ["deployments", "publish", "--testnet"]);

console.log("[deploy-testnet] done.");