/**
 * Stub tests for the --skip-build stamp in scripts/cf-deploy.sh (bead hq-oqwro).
 *
 *   node --test scripts/cf-deploy.test.mjs
 *
 * The script is copied into a throwaway git repo. npx (build and deploy) and
 * node (the two asset steps) are stubs, so nothing is built or sent; each npx
 * call is logged. The cases hold one promise: --skip-build deploys only a
 * build this script made for the same brand at the same commit.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync, chmodSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "cf-deploy.sh");

const NPX = `#!/bin/bash
echo "$*" >> "$STUB_LOG"
if [ "$1 $2" = "opennextjs-cloudflare build" ]; then
  mkdir -p .open-next/assets
  exit "\${BUILD_EXIT:-0}"
fi
`;

function sandbox(t) {
  const root = mkdtempSync(join(tmpdir(), "cf-deploy-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const repo = join(root, "repo");
  const bin = join(root, "bin");
  const envs = join(root, "env");
  const log = join(root, "npx.log");
  for (const d of [join(repo, "scripts"), bin, envs]) mkdirSync(d, { recursive: true });
  copyFileSync(SCRIPT, join(repo, "scripts", "cf-deploy.sh"));
  chmodSync(join(repo, "scripts", "cf-deploy.sh"), 0o755);
  for (const [name, body] of [["npx", NPX], ["node", "#!/bin/bash\nexit 0\n"]]) {
    writeFileSync(join(bin, name), body);
    chmodSync(join(bin, name), 0o755);
  }
  const mail = "RESEND_API_KEY=k\nCONTACT_FROM=f\nCONTACT_TO=t\n";
  writeFileSync(join(envs, "cardon.env"), mail);
  writeFileSync(join(envs, "vino.env"), `NEXT_PUBLIC_SITE=vino\n${mail}`);
  const env = {
    PATH: `${bin}:/usr/bin:/bin`,
    HOME: root,
    CF_BRAND_ENV_DIR: envs,
    CLOUDFLARE_API_TOKEN: "x",
    CLOUDFLARE_ACCOUNT_ID: "x",
    STUB_LOG: log,
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_AUTHOR_NAME: "t",
    GIT_AUTHOR_EMAIL: "t@example.com",
    GIT_COMMITTER_NAME: "t",
    GIT_COMMITTER_EMAIL: "t@example.com",
  };
  const git = (...args) => assert.equal(spawnSync("git", args, { cwd: repo, env }).status, 0, args.join(" "));
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", "one");
  return {
    repo,
    commit: () => git("commit", "-q", "--allow-empty", "-m", "next"),
    run: (args, extra = {}) =>
      spawnSync("/bin/bash", [join(repo, "scripts", "cf-deploy.sh"), ...args], {
        env: { ...env, ...extra },
        encoding: "utf8",
      }),
    calls: () => (existsSync(log) ? readFileSync(log, "utf8") : ""),
    deploys: () => (existsSync(log) ? readFileSync(log, "utf8").split("\n").filter((l) => l.startsWith("wrangler deploy")).length : 0),
  };
}

const ok = (r) => assert.equal(r.status, 0, r.stderr);
const refused = (r, why) => {
  assert.equal(r.status, 2, `${r.stdout}${r.stderr}`);
  assert.match(r.stderr, why);
  assert.doesNotMatch(r.stdout, /DEPLOYED/);
};

test("--skip-build deploys a build of the same brand and commit", (t) => {
  const s = sandbox(t);
  ok(s.run(["--brand", "cardon"]));
  ok(s.run(["--brand", "cardon", "--skip-build"]));
  assert.equal(s.deploys(), 2);
});

for (const [built, asked] of [["vino", "cardon"], ["cardon", "vino"]]) {
  test(`--skip-build refuses a ${built} build for ${asked}`, (t) => {
    const s = sandbox(t);
    ok(s.run(["--brand", built]));
    refused(s.run(["--brand", asked, "--skip-build"]), new RegExp(`build is ${built} at .*${asked}`));
    refused(s.run(["--brand", asked, "--skip-build", "--dry-run"]), /build is/);
    assert.equal(s.deploys(), 1);
  });
}

test("--skip-build refuses a build with no stamp", (t) => {
  const s = sandbox(t);
  mkdirSync(join(s.repo, ".open-next", "assets"), { recursive: true });
  refused(s.run(["--brand", "cardon", "--skip-build"]), /no stamp/);
  assert.equal(s.calls(), "");
});

test("--skip-build refuses a build of an older commit", (t) => {
  const s = sandbox(t);
  ok(s.run(["--brand", "cardon"]));
  s.commit();
  refused(s.run(["--brand", "cardon", "--skip-build"]), /build is cardon at /);
  assert.equal(s.deploys(), 1);
});

test("a failed build leaves no stamp, even over an earlier good one", (t) => {
  const s = sandbox(t);
  ok(s.run(["--brand", "cardon"]));
  assert.equal(s.run(["--brand", "cardon"], { BUILD_EXIT: "1" }).status, 1);
  refused(s.run(["--brand", "cardon", "--skip-build"]), /no stamp/);
  assert.equal(s.deploys(), 1);
});
