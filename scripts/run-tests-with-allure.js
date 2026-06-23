const { spawnSync } = require("child_process");

function run(command, args) {
  return spawnSync(command, args, {
    stdio: "inherit",
    shell: true,
  });
}

const jestResult = run("npx", ["jest", "--runInBand"]);
run("npx", ["allure", "generate", "allure-results", "--clean", "-o", "allure-report"]);

process.exit(jestResult.status ?? 1);
