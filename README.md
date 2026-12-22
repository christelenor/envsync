# EnvSync

[![CI](https://github.com/christelenor/envsync/actions/workflows/ci.yml/badge.svg)](https://github.com/christelenor/envsync/actions/workflows/ci.yml)

**Discover, document, and validate environment variables in Node.js projects.** EnvSync is a small, dependency-free CLI that helps teams keep environment configuration visible and maintainable without exposing secret values.

> Status: initial public release. The scanner uses static patterns and is not a full JavaScript/TypeScript parser. Review generated files before committing.

## Features

- Detects `process.env.NAME`, `process.env['NAME']`, `import.meta.env.NAME`, and `import.meta.env['NAME']` in JavaScript and TypeScript source files.
- Generates `.env.example` with blank values; it never copies values from `.env`.
- Generates `ENVIRONMENT.md` with source locations.
- Validates required variable names against the current process environment.
- Includes GitHub Actions workflows and automated tests.
- Skips `.env*` files, dependencies, common build folders, and symbolic links.

## Requirements

- Node.js 18 or newer.

## Install

From npm (after publishing):

```bash
npm install --save-dev envsync-cli
```

Or run from a local checkout:

```bash
npm install
node src/cli.js help
```

When installed in a project, use `npx envsync <command>` or add scripts to `package.json`.

## Quick start

```bash
npx envsync scan
npx envsync init
npx envsync docs
```

Add your required values to the local `.env` file and keep it out of version control. Commit `.env.example` with variable names and blank values.

### Validate in CI

Set required environment variables in your CI provider's secret store, then run:

```bash
npx envsync check
```

EnvSync reads only variable names from `.env` to avoid treating a local file as proof that the CI environment is configured. It does not load `.env` or print values. Your application or test runner should load local `.env` values before invoking the validation API if that is part of your workflow.

### Optional variables

```bash
npx envsync check --optional=DEBUG,ANALYTICS_ID
```

### Add npm scripts

```json
{
  "scripts": {
    "env:scan": "envsync scan",
    "env:init": "envsync init",
    "env:docs": "envsync docs",
    "env:check": "envsync check"
  }
}
```

## Commands

| Command | Description |
|---|---|
| `envsync scan [directory]` | List detected variable names and references |
| `envsync init [directory]` | Create/update `.env.example` safely |
| `envsync docs [directory]` | Generate `ENVIRONMENT.md` |
| `envsync check [directory]` | Check required names exist in `process.env` |
| `envsync help` | Show help |

## Supported syntax and limitations

Detected:

```js
process.env.API_KEY
process.env['DATABASE_URL']
import.meta.env.PUBLIC_API_URL
import.meta.env['MODE']
```

Not detected reliably: dynamic keys such as `process.env[prefix + name]`, destructuring (`const { PORT } = process.env`), aliases, values assembled by helper functions, or references in unsupported file types. Static regex scanning can also find references in comments and strings. Always review results. Parser-based analysis may be added in a future release.

## Security

- Never commit `.env` files or real credentials.
- EnvSync does not print environment values.
- `.env.example` generation deliberately writes blank values rather than copying local values.
- Review generated output before committing it.
- See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## Development

```bash
npm install
npm test
npm run lint
```

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Roadmap

- AST-based scanning for JavaScript and TypeScript.
- Configurable file globs and ignore files.
- Schema support for required, optional, and typed variables.
- Framework presets and richer GitHub Actions annotations.
- Monorepo-aware scanning.

## License

MIT. See [LICENSE](LICENSE).
