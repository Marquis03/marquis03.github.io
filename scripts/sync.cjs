"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT_DIR = path.resolve(__dirname, "..");

const GENERATED_FILES = new Set([
  "content/metrics.js",
  "index.html",
  "sitemap.xml",
  "robots.txt",
  "llms.txt",
]);

function git(args, options = {}) {
  return spawnSync("git", args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    ...options,
  });
}

function getTopStashOid() {
  const res = git(["rev-parse", "--verify", "--quiet", "stash@{0}"]);
  return res.status === 0 ? res.stdout.trim() : "";
}

function getGitDir() {
  const res = git(["rev-parse", "--git-dir"]);
  if (res.status !== 0) return null;
  return path.resolve(ROOT_DIR, res.stdout.trim());
}

function isRebaseInProgress(gitDir) {
  return (
    fs.existsSync(path.join(gitDir, "rebase-merge")) ||
    fs.existsSync(path.join(gitDir, "rebase-apply"))
  );
}

function getUnmergedFiles() {
  const res = git(["diff", "--name-only", "--diff-filter=U"]);
  if (res.status !== 0) return [];
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function fail(message, detail = "") {
  console.error(`[ERROR] ${message}`);
  if (detail) console.error(detail.trim());
  process.exit(1);
}

function main() {
  const gitDir = getGitDir();
  if (!gitDir) {
    fail("Not inside a Git repository.");
  }

  if (isRebaseInProgress(gitDir)) {
    fail("A Git rebase is already in progress. Please finish or abort it first.");
  }

  const branchRes = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  if (branchRes.status !== 0) {
    fail("Failed to determine current Git branch.", branchRes.stderr);
  }
  const branch = branchRes.stdout.trim();
  if (branch !== "main") {
    console.log(`Current branch is "${branch}" (not main); skipping origin/main sync.`);
    return;
  }

  const fetchRes = git(["fetch", "origin", "main"]);
  if (fetchRes.status !== 0) {
    fail("Failed to fetch origin/main. Check your network or Git remote.", fetchRes.stderr || fetchRes.stdout);
  }

  const behindRes = git(["rev-list", "--count", "HEAD..origin/main"]);
  if (behindRes.status !== 0) {
    fail("Failed to compare HEAD with origin/main.", behindRes.stderr);
  }
  const behind = Number(behindRes.stdout.trim() || "0");
  if (behind === 0) {
    console.log("Already up to date with origin/main.");
    return;
  }

  console.log(`origin/main is ${behind} commit(s) ahead. Syncing with rebase...`);
  const stashBefore = getTopStashOid();
  const pullRes = git(["pull", "--rebase", "--autostash", "origin", "main"]);

  if (pullRes.status === 0) {
    console.log("Synced with origin/main successfully.");
    return;
  }

  const resolvedGenerated = new Set();

  for (let step = 0; step < 20; step += 1) {
    const unmerged = getUnmergedFiles();
    const nonGenerated = unmerged.filter((file) => !GENERATED_FILES.has(file));

    if (nonGenerated.length > 0) {
      fail(
        "Sync conflict in hand-written file(s). Please resolve manually, then re-run:",
        nonGenerated.map((file) => `  - ${file}`).join("\n")
      );
    }

    if (isRebaseInProgress(gitDir)) {
      if (unmerged.length === 0) {
        fail("Rebase paused without unmerged files. Please check `git status`.", pullRes.stderr || pullRes.stdout);
      }

      for (const file of unmerged) {
        const co = git(["checkout", "--ours", "--", file]);
        if (co.status !== 0) fail(`Failed to resolve generated file ${file}.`, co.stderr);
        const add = git(["add", "--", file]);
        if (add.status !== 0) fail(`Failed to stage generated file ${file}.`, add.stderr);
        resolvedGenerated.add(file);
      }

      const emptyCommit = git(["diff", "--cached", "--quiet"]).status === 0;
      const nextArgs = emptyCommit ? ["rebase", "--skip"] : ["rebase", "--continue"];
      const nextRes = git(nextArgs, {
        env: { ...process.env, GIT_EDITOR: "true" },
      });

      if (nextRes.status === 0 && !isRebaseInProgress(gitDir) && getUnmergedFiles().length === 0) {
        console.log(
          `Synced with origin/main (auto-resolved generated files: ${[...resolvedGenerated].join(", ")}).`
        );
        return;
      }
      continue;
    }

    if (unmerged.length > 0) {
      for (const file of unmerged) {
        const co = git(["checkout", "--ours", "--", file]);
        if (co.status !== 0) fail(`Failed to resolve generated file ${file}.`, co.stderr);
        git(["reset", "HEAD", "--", file]);
        resolvedGenerated.add(file);
      }

      const stashAfter = getTopStashOid();
      if (stashAfter && stashAfter !== stashBefore) {
        git(["stash", "drop", "stash@{0}"]);
      }

      console.log(
        `Synced with origin/main (auto-resolved generated files: ${[...resolvedGenerated].join(", ")}).`
      );
      return;
    }

    fail("Failed to sync with origin/main.", pullRes.stderr || pullRes.stdout);
  }

  fail("Exceeded maximum rebase resolution steps. Please check `git status`.");
}

main();
