# Security And Quality Checks

Runestone includes lightweight public checks so forkers can verify basic diligence before experimenting with the project.

## Local Checks

Run the main local gate:

```bash
npm run check
```

This runs:

- TypeScript type checking.
- Unit tests.
- Production build.

Run dependency audit:

```bash
npm run security:audit
```

Generate a CycloneDX npm SBOM:

```bash
npm run sbom
```

The generated `sbom.npm.json` file is ignored by default.

## GitHub Checks

The public repository includes GitHub automation for:

| Check | File | Purpose |
|---|---|---|
| CI | `.github/workflows/ci.yml` | Install from lockfile, type check, test, build, audit dependencies, and upload SBOM artifact. |
| CodeQL | `.github/workflows/codeql.yml` | Static analysis for JavaScript and TypeScript. |
| Dependabot | `.github/dependabot.yml` | Weekly update PRs for npm packages and GitHub Actions. |
| PR checklist | `.github/pull_request_template.md` | Reminds contributors to run checks and avoid private data. |
| Security policy | `SECURITY.md` | Explains vulnerability reporting and POC security boundaries. |

## What These Checks Do Not Prove

These checks do not make Runestone production-ready by themselves. A real deployment still needs:

- Authentication and authorization.
- Secret management.
- Network exposure review.
- Logging and retention policy.
- Evidence minimization.
- Dependency review.
- Threat modeling for the target environment.
- Human review of detection logic and validation guidance.

## Public Publishing Reminder

Before publishing, verify that public commits do not include:

- Real SIEM or incident data.
- Private rule packs.
- Private docs under `docs/project/`.
- Generated private PDFs.
- Secrets or local `.env` files.
