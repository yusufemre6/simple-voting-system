import { defineConfig } from "vitest/config";
import { vitestSetupFilePath, getClarinetVitestsArgv } from "@hirosystems/clarinet-sdk/vitest";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts", "tests/**/*.spec.ts"],
    exclude: ["**/node_modules/**", "**/dist/**"],
    environment: "clarinet",
    pool: "forks",
    poolOptions: {
      threads: { singleThread: true },
      forks: { singleFork: true }
    },
    setupFiles: [vitestSetupFilePath],     // simnet + matcher'lar buradan yüklenir
    testTimeout: 60_000,
    hookTimeout: 60_000,
    reporters: ["default"],
    environmentOptions: {
      clarinet: {
        manifest: "./Clarinet.toml",
        ...getClarinetVitestsArgv()
      }
    }
  }
});