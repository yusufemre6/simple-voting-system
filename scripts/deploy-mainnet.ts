// scripts/deploy-mainnet.ts
// Mainnet deployment runner for Clarinet CLI (uses --mainnet and --low-cost)

import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

function sh(cmd: string, args: string[]) {
  const res = spawnSync(cmd, args, { stdio: "inherit" });
  if (res.error) {
    console.error(`[deploy-mainnet] failed to start "${cmd}":`, res.error.message);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`[deploy-mainnet] command failed: ${cmd} ${args.join(" ")}`);
    process.exit(res.status ?? 1);
  }
}

function ensureFile(pathRel: string) {
  const p = resolve(process.cwd(), pathRel);
  if (!existsSync(p)) {
    console.error(`[deploy-mainnet] missing required file: ${pathRel}`);
    process.exit(1);
  }
}

// Sanity checks
ensureFile("Clarinet.toml");
ensureFile("contracts/voting.clar");
ensureFile("settings/Mainnet.toml");

console.log("[deploy-mainnet] checking contract...");
sh("clarinet", ["check"]);

console.log("[deploy-mainnet] generating deployment plan (--mainnet --low-cost)...");
sh("clarinet", ["deployments", "generate", "--mainnet", "--low-cost"]);

console.log("[deploy-mainnet] applying deployment plan (--mainnet --yes)...");
sh("clarinet", ["deployments", "apply", "--mainnet", "--yes"]);

console.log("[deploy-mainnet] done.");