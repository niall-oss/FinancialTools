# Development

Contributor notes. The user-facing description is in [README.md](README.md).

`npm run build` writes `dist/financials.html`. The UI is React and shadcn, dark by default. Config is a `key=value` text file with `#` comments. Values save to localStorage. You can also import, export, or fetch `config.txt` when the file is served locally.

See [docs/DESIGN.md](docs/DESIGN.md) for the UI rules.

## Prerequisites

- Node.js 22 LTS. Installer at [nodejs.org](https://nodejs.org/).
- [uv](https://docs.astral.sh/uv/getting-started/installation/) for the Python venv and tools.
- Git

## Local development

### First-time setup

Clone this repository, then:

```bash
cd Financials

# Node dependencies (React, Vite, Vitest, ECharts, shadcn)
npm install

# Python 3.14 venv + build tools (ruff, ty, pytest)
uv sync
```

### Run the dev server

```bash
npm run dev
```

Open http://localhost:5173. Hot reload is on. Hash routes are `#/`, `#/paye`, `#/compound`, `#/mortgage`, `#/pension`, `#/autoenrol`, and learn pages at `#/learn/<id>`.

To test `config.txt` loading via fetch, serve the repo root in a second terminal:

```bash
uv run python -m http.server 8080
# then open http://localhost:8080/dist/financials.html
```

### Type-check and lint

Any TypeScript edit must pass `npm run typecheck` before finishing. Any Python edit must pass `uv run ruff check` and `uv run ty check`.

```bash
npm run typecheck          # tsc --noEmit (TypeScript 7)
uv run ruff check build/ tests/
uv run ruff format build/ tests/
uv run ty check            # paths from [tool.ty.src] in pyproject.toml
```

### Run tests

```bash
npm test                   # Vitest: calculation engines, config parser, rules year
uv run pytest              # Python: build-time config parser
npm run build              # end-to-end tests run against the built file
npx playwright install chromium   # once
npm run test:e2e           # Playwright: dist/financials.html from file://, desktop and phone
```

### Project layout

- `src/` is the React app (tools, core, shadcn components)
- `docs/DESIGN.md` is the UI design system for new tools
- `build/` is Python build and validation scripts
- `config/defaults.txt` is the default config
- `dist/financials.html` is the built single-file output, after `npm run build`

## Building for distribution

```bash
npm run build
```

Output is `dist/financials.html`, a single file you can open locally or host. Export and import config from the app UI.

Local and PR builds stamp the header as `dev`. Release builds stamp the integer version (`v1`, `v2`, and so on) via `RELEASE_VERSION` / `VITE_APP_VERSION`. CI and the release job run this same `npm run build` command.

## CI and releases

`.github/workflows/verify.yml` is the one definition of "good". It has two jobs:

- `check` runs `npm run typecheck`, `npm test`, `uv run ruff check`, `uv run ty check`, and `uv run pytest`.
- `build` runs `npm run build`, then the Playwright suite against `dist/financials.html`, and uploads that file as the `financials-html` artifact.

Every pull request runs it through `ci.yml`. Stale runs are cancelled.

Merging to `main` runs `release.yml`: it picks the next integer version from the tags (`v1`, `v2`, and so on; there is no version bump commit), runs `verify` with that version stamped into the build, then publishes the same file as a GitHub Release and, only after that succeeds, to GitHub Pages as `index.html`. The site and the release file are the same build, and nothing ships if any check fails.

Require the `verify / check` and `verify / build` status checks on `main` in the GitHub branch protection settings.

## Tax rules year

`RULES_YEAR` in `src/core/config/rules-year.ts` is the tax year the defaults describe. Saved and imported configs carry `[meta] rules_year`. When a config is older than `RULES_YEAR`, the values listed in `STATUTORY_KEYS` (tax bands, exit tax and CGT, pension comparison bands, auto-enrolment fees) are replaced with the current defaults. Everything the user typed is kept.

For a Budget update: change the rates in code and `config/defaults.txt`, bump `RULES_YEAR`, and add any new State-set value to `STATUTORY_KEYS`.

## Config format

```ini
# Irish Financial Tools config

[profile]
annual_salary=70000
age=30

[tax_ie]
standard_rate_pct=20
higher_rate_pct=40
band_single=44000

[compound]
initial_investment=10000
monthly_contribution=500
years=30
annual_return_pct=7.0
tax_mode=deemed_disposal    # none | deemed_disposal | cgt_on_exit | income_annual

[pension]
employee_contrib_pct=7
employment_type=paye
```

- Sections map to namespaces. `#` starts a comment, including after a value.
- Export and import from the Config menu write and read `.txt` files.
- Theme (dark or light) is stored separately in `localStorage` and is not part of the config file.
- Values auto-save to localStorage.

## Adding a new tool

See [docs/DESIGN.md](docs/DESIGN.md) for the checklist and UI rules.

1. Create `src/tools/<id>/` with `index.ts`, `engine.ts`, `learn.ts`, `<Name>Tool.tsx`
2. Register in `src/tools/registry.ts` (include `learn` on the definition)
3. Add defaults under `[<id>]` in `config/defaults.txt`
