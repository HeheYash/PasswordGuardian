# Contributing to Password Guardian

Thanks for considering a contribution! This is a small, dependency-free static-site project, so the workflow is intentionally simple.

## Getting Set Up

```bash
git clone https://github.com/HeheYash/PasswordGuardian.git
cd PasswordGuardian
python3 -m http.server 8000
# visit http://localhost:8000
```

No build step, no `npm install` required to run the app itself (linting dependencies are only needed if you want to run the linters locally).

## Before Opening a Pull Request

1. **Open an issue first** for anything beyond a small fix/typo, so we can agree on the approach before you put in the work.
2. **Keep changes focused.** One logical change per PR is much easier to review than a bundle of unrelated fixes.
3. **Test manually** — since there's no automated test suite yet, walk through these cases yourself:
   - Empty password → all rules reset, strength meter cleared
   - Very short password (1-3 chars)
   - A password from the common-passwords list (e.g. "password123")
   - A long, high-entropy random password (try close to 256 characters — this is what surfaced the entropy overflow bug in v1.0.0)
   - Toggling password visibility
   - Toggling theme, and reloading with your OS set to both light and dark preference
   - The breach check against a known-breached password (e.g. "password") and a very unlikely one
   - The hashing demo button, including its 10-second auto-hide
4. **Run the linters** if you touched `app.js`, `index.html`, or `style.css`:
   ```bash
   npx eslint app.js --no-eslintrc --env browser,es2021 --parser-options=ecmaVersion:2021
   npx htmlhint index.html
   npx stylelint style.css
   ```
5. **Don't introduce a build step or framework** without discussing it in an issue first — the zero-dependency nature of this project is intentional.

## Reporting Bugs

Please use the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md).

## Reporting Security Issues

Please see [SECURITY.md](SECURITY.md) — don't open a public issue for anything that could be a security vulnerability.

## Code Style

- Vanilla JS, ES6+, no new dependencies/frameworks without prior discussion.
- Match the existing naming conventions (kebab-case for HTML IDs, camelCase for JS variables/functions).
- Keep the "your password never leaves the browser except as a truncated hash prefix" property intact — this is a core design goal, not an implementation detail.
