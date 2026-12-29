#!/usr/bin/env node
/**
 * Runs the SMS and payment-link end-to-end suites in sequence.
 *
 * Usage:
 *   npm run test:e2e
 *   npm run test:e2e -- --base-url https://firstopenslot.com
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { baseUrl } from "./test-lib.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const suites = [
  { name: "sms", script: "scripts/test-sms-flow.mjs" },
  { name: "payment-link", script: "scripts/test-payment-link.mjs" },
  { name: "payments", script: "scripts/test-payment-fixes.mjs" },
  { name: "verticals", script: "scripts/test-verticals.mjs" },
  { name: "alerts", script: "scripts/test-alerts.mjs" },
];

const extraArgs = process.argv.slice(2);
const summary = [];

console.log(`Running e2e suites against ${baseUrl()}\n`);

for (const suite of suites) {
  const result = spawnSync(process.execPath, [suite.script, ...extraArgs], {
    cwd: repoRoot,
    stdio: "inherit",
    env: process.env,
  });
  summary.push({ name: suite.name, ok: result.status === 0 });
}

console.log("\nE2E summary");
console.log("-----------");
for (const row of summary) {
  console.log(`${row.ok ? "PASS" : "FAIL"}  ${row.name}`);
}

if (summary.some((row) => !row.ok)) process.exit(1);
