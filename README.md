# Password Guardian

[![Lint](https://github.com/HeheYash/PasswordGuardian/actions/workflows/lint.yml/badge.svg)](https://github.com/HeheYash/PasswordGuardian/actions/workflows/lint.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](#tech-stack)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-blueviolet.svg)](CONTRIBUTING.md)

A privacy-first, client-side password strength analyzer with real-time entropy calculation, rule-based validation, and breach detection via HaveIBeenPwned's k-anonymity API.

Your password **never leaves your browser** except as a truncated, irreversible hash prefix used solely for the optional breach check — see [How It Works](#how-it-works) for exactly what that means.

**[Live Demo](https://HeheYash.github.io/PasswordGuardian/)** · **[Report a Bug](.github/ISSUE_TEMPLATE/bug_report.md)** · **[Request a Feature](.github/ISSUE_TEMPLATE/feature_request.md)**

> If the Live Demo link 404s, GitHub Pages hasn't been enabled yet — see [Deployment](#deployment) for the one-time setup.

---

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How It Works](#how-it-works)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Deployment](#deployment)
- [Tech Stack](#tech-stack)
- [Security Notes & Limitations](#security-notes--limitations)
- [Known Limitations / Roadmap](#known-limitations--roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Real-time strength meter** — five-tier rating (Very Weak → Excellent) with a live progress bar, updated on every keystroke.
- **Entropy calculation** — computes `length × log2(character set size)` and displays it in bits, with an in-app explainer modal covering what the thresholds mean.
- **Seven validation rules** checked live: minimum length, uppercase, lowercase, numbers, special characters, not-a-common-password, and entropy ≥ 50 bits.
- **Breach detection via k-anonymity** — checks your password against the [HaveIBeenPwned Pwned Passwords](https://haveibeenpwned.com/API/v3#PwnedPasswords) database without ever sending your full password or full hash (see [How It Works](#how-it-works)). Debounced and rate-limited client-side.
- **Password hashing demo** — generates a simulated Argon2id-formatted hash purely for educational illustration, clearly labeled as a simulation, and auto-clears after 10 seconds.
- **Rotating security tips**, contextual to your current password's score.
- **Light/dark theme** that respects your OS preference on first visit, with a manual toggle that's remembered afterward.
- **Password visibility toggle**, accessible modal (focus management + Escape-to-close), and ARIA attributes on the strength meter.
- **Security-conscious by default**: `Cache-Control: no-store`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a `no-referrer` policy, and a Content-Security-Policy restricting network calls to only what's needed.

## Screenshots

> Add screenshots to the `screenshots/` folder — see [screenshots/README.md](screenshots/README.md) for guidance — then swap these placeholders for real `![alt](screenshots/your-file.png)` images.

| Strength Analysis | Breach Check |
|---|---|
| *(screenshot placeholder)* | *(screenshot placeholder)* |

## How It Works

### Entropy

```
entropy (bits) = password length × log2(character set size in use)
```

Character set size grows by 26 (lowercase), 26 (uppercase), 10 (digits), or 32 (symbols) depending on what's actually present in the password — so a longer password using more character categories scores higher.

### Overall Score

The score (0–100) blends:
- The fraction of the 7 validation rules passed (up to 70 points)
- A length bonus (up to 15 points, for passwords longer than 8 characters)
- An entropy bonus (up to 15 points, for entropy above 40 bits)

### Breach Check (k-Anonymity)

This is the same technique used by HaveIBeenPwned's own official tools, and it's designed so your actual password is never transmitted anywhere:

1. Your password is hashed locally using SHA-1 (via the Web Crypto API).
2. Only the **first 5 characters** of that hash (the "prefix") are sent to `api.pwnedpasswords.com/range/{prefix}`.
3. The API returns *every* hash suffix in the world that shares that 5-character prefix — typically hundreds of them — along with how many times each has appeared in known breaches.
4. Your browser checks locally whether your full hash's suffix is in that list. The server never learns your actual hash, let alone your password.

This is the one place this tool talks to a server. Everything else — strength scoring, entropy, validation rules, the hashing demo — runs entirely offline in your browser.

## Getting Started

No build step, no dependencies. It's a static site.

```bash
git clone https://github.com/HeheYash/PasswordGuardian.git
cd PasswordGuardian
```

Then either open `index.html` directly in a browser, or serve it locally (recommended, since the Content-Security-Policy and some browser APIs behave more predictably over `http://` than `file://`):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Usage

1. Type a password into the input field — analysis happens instantly, on every keystroke.
2. Watch the strength meter, entropy value, and the seven validation rules update live.
3. After a short debounce, the breach checker queries HaveIBeenPwned automatically (see [How It Works](#how-it-works) for exactly what's sent).
4. Click the eye icon to reveal/hide the password as you type.
5. Click "Generate Hash Demo" to see what a (simulated) Argon2id hash of your password would look like — this is for education only and isn't a real hash used anywhere.
6. Use the theme toggle in the header to switch between light and dark mode; your choice is remembered for next time.

## Deployment

Since this is a fully static site with no build step, [GitHub Pages](https://pages.github.com/) is the simplest way to host a live demo:

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment," set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Save — your live demo will be at `https://HeheYash.github.io/PasswordGuardian/`.

## Tech Stack

- Vanilla JavaScript (ES6+, no frameworks)
- Web Crypto API for SHA-1 hashing (used only for the k-anonymity breach check)
- Plain CSS with custom properties for theming (light/dark mode, respecting `prefers-color-scheme`)
- [HaveIBeenPwned Pwned Passwords API](https://haveibeenpwned.com/API/v3#PwnedPasswords) — the only external service this tool talks to

## Security Notes & Limitations

This is a learning/portfolio project demonstrating applied password-security concepts — please read this section before relying on it for anything beyond casual, personal use.

- **The hashing demo is simulated**, not a real Argon2id implementation. It's clearly labeled as such in the UI and exists purely to illustrate what a modern password hash looks like structurally.
- **The common-password list is small (50 entries)** and substring-matched — it will catch obviously weak passwords but is not a substitute for a real breach-aware policy in a production system. That's what the HaveIBeenPwned check is for.
- **Client-side analysis can be bypassed.** If you're building this kind of check into a real signup/login flow, always re-validate password strength and breach status server-side too — a determined attacker can bypass any client-side JavaScript.
- **Entropy is an estimate**, not a guarantee. It measures character-set diversity and length, not whether a password follows a guessable pattern (e.g. "Password1!" scores reasonably on entropy despite being a very guessable pattern in practice) — that's exactly why the tool also checks against a common-password list and encourages passphrases in its tips.
- **No metadata scrubbing needed** — this tool has no file upload/output, so there's nothing to scrub, but do be mindful of screenshots if you're demoing with a real password.

## Known Limitations / Roadmap

- [ ] Add automated tests for `analyzePassword`, `calculateEntropy`, and `isCommonPassword`
- [ ] Expand the common-password list, or optionally fetch a larger curated list
- [ ] Add a passphrase-strength mode tuned for Diceware-style multi-word passphrases, which the entropy formula currently underestimates (it assumes per-character randomness, not per-word)
- [ ] Optional "copy generated strong password" helper

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing expectations, and code style.

Found a security issue? Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

MIT — see [LICENSE](LICENSE).
