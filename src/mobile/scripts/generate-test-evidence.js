const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const projectRoot = path.dirname(require.resolve("../package.json"));
const reportsDirectory = path.join(projectRoot, "reports");
const resultsPath = path.join(reportsDirectory, "jest-results.json");
const coveragePath = path.join(
  reportsDirectory,
  "coverage",
  "coverage-summary.json",
);
const evidencePath = path.join(reportsDirectory, "mobile-test-evidence.md");
if (!fs.existsSync(coveragePath)) {
  throw new Error("O Jest não gerou o resumo de cobertura esperado.");
}
const results = JSON.parse(fs.readFileSync(resultsPath, "utf8"));
const coverage = JSON.parse(fs.readFileSync(coveragePath, "utf8"));

const generatedAt = new Date().toISOString();
const passed = results.numPassedTests ?? 0;
const failed = results.numFailedTests ?? 0;
const skipped = results.numPendingTests ?? 0;
const total = results.numTotalTests ?? passed + failed + skipped;
const suites = results.testResults ?? [];
const failedSuites = suites.filter((suite) => suite.status === "failed").length;
const durationMilliseconds = Number(process.env.MOBILE_TEST_DURATION_MS);
const runUrl =
  process.env.GITHUB_SERVER_URL &&
  process.env.GITHUB_REPOSITORY &&
  process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
const runLink = runUrl ? `[Execução no GitHub Actions](${runUrl})` : "Execução local";
const status = failed === 0 && failedSuites === 0 ? "APROVADO" : "FALHOU";
const executionDuration = Number.isFinite(durationMilliseconds)
  ? `${(durationMilliseconds / 1000).toFixed(1)}s`
  : "não informado";

function gitValue(args) {
  try {
    return execFileSync("git", args, {
      cwd: projectRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

const localCommit = gitValue(["rev-parse", "HEAD"]);
const localBranch = gitValue(["branch", "--show-current"]);
const commit = process.env.GITHUB_SHA ?? localCommit ?? "Não informado";
const branch = process.env.GITHUB_REF_NAME ?? localBranch ?? "Não informado";

function markdownCell(value) {
  return String(value ?? "—").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function relativePath(filePath) {
  return path.relative(projectRoot, filePath).replace(/\\/g, "/");
}

function coverageRow(label, key) {
  const metric = coverage?.total?.[key];
  if (!metric) return `| ${label} | Não disponível |`;
  return `| ${label} | ${metric.covered}/${metric.total} (${metric.pct}%) |`;
}

const suiteRows = suites.map(
  (suite) =>
    `| ${markdownCell(relativePath(suite.name))} | ${markdownCell(
      suite.status,
    )} | ${suite.assertionResults?.length ?? 0} |`,
);

const testRows = suites.flatMap((suite) =>
  (suite.assertionResults ?? []).map(
    (test) =>
      `| ${markdownCell(relativePath(suite.name))} | ${markdownCell(
        [...(test.ancestorTitles ?? []), test.title].filter(Boolean).join(" › "),
      )} | ${markdownCell(test.status)} |`,
  ),
);

const evidence = [
  "# Evidências de testes automatizados — Mobile",
  "",
  `- **Resultado:** ${status}`,
  `- **Gerado em (UTC):** ${generatedAt}`,
  `- **Commit:** ${commit}${process.env.GITHUB_SHA ? "" : " (execução local)"}`,
  `- **Branch:** ${branch}${process.env.GITHUB_REF_NAME ? "" : " (execução local)"}`,
  `- **Execução:** ${runLink}`,
  `- **Comando:** \`npm run test:ci\``,
  `- **Ferramentas:** Jest com preset jest-expo e React Native Testing Library (RNTL)`,
  `- **Duração da execução:** ${executionDuration}`,
  `- **Suítes com falha:** ${failedSuites}`,
  "",
  "## Resumo",
  "",
  "| Testes | Passaram | Falharam | Ignorados |",
  "| ---: | ---: | ---: | ---: |",
  `| ${total} | ${passed} | ${failed} | ${skipped} |`,
  "",
  "## Suítes",
  "",
  "| Arquivo | Resultado | Casos |",
  "| --- | --- | ---: |",
  ...(suiteRows.length ? suiteRows : ["| Nenhuma suíte reportada | — | 0 |"]),
  "",
  "## Casos executados",
  "",
  "| Suíte | Caso | Resultado |",
  "| --- | --- | --- |",
  ...(testRows.length ? testRows : ["| — | Nenhum caso reportado | — |"]),
  "",
  "## Cobertura de código",
  "",
  "| Métrica | Cobertura |",
  "| --- | ---: |",
  coverageRow("Linhas", "lines"),
  coverageRow("Statements", "statements"),
  coverageRow("Funções", "functions"),
  coverageRow("Branches", "branches"),
  "",
  "> Este relatório registra testes automatizados com dependências e serviços externos simulados. Ele não substitui testes manuais de usabilidade nem evidência de execução em aparelho ou emulador.",
  "",
];

fs.mkdirSync(reportsDirectory, { recursive: true });
fs.writeFileSync(evidencePath, evidence.join("\n"), "utf8");
console.log(`Relatório de evidências gerado: ${path.relative(projectRoot, evidencePath)}`);
