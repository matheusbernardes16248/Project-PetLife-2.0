const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const projectRoot = path.dirname(require.resolve("../package.json"));
const reportsDirectory = path.join(projectRoot, "reports");
const resultsPath = path.join(reportsDirectory, "jest-results.json");
const coverageSummaryPath = path.join(
  reportsDirectory,
  "coverage",
  "coverage-summary.json",
);
const evidencePath = path.join(reportsDirectory, "mobile-test-evidence.md");
const coverageDirectory = path.dirname(coverageSummaryPath);
const jestPath = path.join(projectRoot, "node_modules", "jest", "bin", "jest.js");

fs.rmSync(resultsPath, { force: true });
fs.rmSync(evidencePath, { force: true });
fs.rmSync(coverageDirectory, { recursive: true, force: true });
fs.mkdirSync(reportsDirectory, { recursive: true });

const startedAt = Date.now();
const jestResult = spawnSync(
  process.execPath,
  [
    jestPath,
    "--ci",
    "--runInBand",
    "--coverage",
    "--json",
    `--outputFile=${resultsPath}`,
    `--coverageDirectory=${coverageDirectory}`,
    "--coverageReporters",
    "text",
    "json-summary",
    "lcov",
    "html",
  ],
  { cwd: projectRoot, stdio: "inherit" },
);

let evidenceStatus = 0;
if (fs.existsSync(resultsPath)) {
  const duration = Date.now() - startedAt;
  const evidenceResult = spawnSync(
    process.execPath,
    [path.join(projectRoot, "scripts", "generate-test-evidence.js")],
    {
      cwd: projectRoot,
      stdio: "inherit",
      env: { ...process.env, MOBILE_TEST_DURATION_MS: String(duration) },
    },
  );
  if (evidenceResult.error) {
    console.error("Não foi possível gerar o relatório de evidências:", evidenceResult.error);
    evidenceStatus = 1;
  } else if (evidenceResult.status !== 0) {
    evidenceStatus = evidenceResult.status ?? 1;
  }
} else {
  console.error("O Jest não gerou o arquivo de resultados; não há evidências para documentar.");
  evidenceStatus = 1;
}

if (jestResult.error) {
  console.error("Não foi possível executar o Jest:", jestResult.error);
  process.exitCode = 1;
} else {
  process.exitCode = jestResult.status ?? 1;
}

if (evidenceStatus !== 0) {
  process.exitCode = 1;
}
