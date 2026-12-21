import { spawnSync } from "node:child_process";
import process from "node:process";

const requiredNode = [24, 0, 0];

function versionAtLeast(current, required) {
  for (let index = 0; index < required.length; index += 1) {
    if ((current[index] ?? 0) > required[index]) {
      return true;
    }
    if ((current[index] ?? 0) < required[index]) {
      return false;
    }
  }

  return true;
}

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function runPnpm(args) {
  const cli = process.env.npm_execpath;
  return cli?.endsWith(".cjs") || cli?.endsWith(".js")
    ? run(process.execPath, [cli, ...args])
    : run("pnpm", args);
}

console.log("Project setup started.");

const currentNode = process.versions.node.split(".").map(Number);

if (!versionAtLeast(currentNode, requiredNode)) {
  console.error(
    `Node.js ${process.versions.node} is too old for this project.`,
  );
  console.error(
    "Run the global-tools-setup project first, then run pnpm run setup again.",
  );
  process.exit(1);
}

console.log("Installing pnpm packages...");
runPnpm(["install", "--frozen-lockfile"]);

console.log("Installing Git pre-commit hook with prek...");
runPnpm(["run", "hooks:install"]);

console.log("Running project safety rules...");
runPnpm(["run", "check:project-rules"]);

console.log("Running Git hook checks once...");
runPnpm(["run", "hooks:run"]);

console.log("Setup complete. Start the site with: pnpm run dev");
