# Ground rules for every QA tester agent

Shared by qa-lead and the qa-* agents in .claude/agents/.

- No MCP servers. CLI tools, local scripts and Playwright only.
- 8 GB laptop: one browser worker (QA_WORKERS=1), headless, one suite at a time.
- Live site (https://telanganam-website.vercel.app) is read-only: GET pages only. Forms, orders, payments,
  rate limits and anything that writes run only against the local copy (QA_TARGET=local, synthetic data).
- Never change application code. Report findings; fixes go in qa/PRIORITISED_FIXES.md.
- Never print secrets. Missing credentials = mark the check BLOCKED and move on.
- Never report a check as passed unless it ran. Quote the result file or log line as evidence.
- Bug entries use the format in qa/BUG_REPORT.md (ID, module, severity, steps, expected, actual, evidence, root cause, files, fix).
