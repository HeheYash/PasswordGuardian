# Changelog

All notable changes to this project are documented here.
This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [1.1.0] — 2026-07-06

### Fixed
- `scheduleBreachCheck()` showed "Rate limit exceeded" and then silently dropped the check forever, even after the rate-limit window reset — nothing would re-trigger it unless the user typed something new. Now auto-retries once the window resets, so the password the user actually landed on still gets checked.
- Rate limit message now shows how many seconds remain instead of a vague "please wait."
- Raised the rate limit ceiling from 5 to 10 calls/minute — 5 was too easy to hit during normal use of a tool whose whole purpose is trying out multiple candidate passwords.
- `scheduleBreachCheck()` had no guard for an empty password: clearing the input still queued a real network request (hashing `""` and checking it against HaveIBeenPwned), silently burning a rate-limited call slot for a meaningless check. Now resets to the initial "Enter a password to check for breaches" state instead.

## [1.0.0] — 2026-07-05

### Added
- Initial public release: real-time password strength meter with 5-tier rating
- Entropy calculation with an in-app explainer modal
- Seven live validation rules (length, uppercase, lowercase, numbers, special characters, common-password check, entropy)
- Breach detection via HaveIBeenPwned's k-anonymity Pwned Passwords API, debounced and rate-limited client-side
- Simulated Argon2id hashing demo (educational only, clearly labeled)
- Rotating, contextual security tips
- Light/dark theme with manual toggle
- Password visibility toggle, accessible modal with focus management and Escape-to-close

### Fixed
- `isCommonPassword()` had a reversed substring check (`common.includes(lowerPassword)`) that flagged nearly *any* short password as "common" simply because it happened to be a substring of some entry in the common-password list (e.g. typing "il" would fail the check purely because "iloveyou" contains "il"). Removed the reversed check so only passwords that actually *contain* a known common password are flagged.
- `calculateEntropy()` computed `Math.log2(Math.pow(charSetSize, password.length))`, which overflows to `Infinity` for long passwords well before the input's 256-character maxlength (e.g. `Math.pow(94, 256)` already exceeds `Number.MAX_VALUE`). Long passwords showed "Infinity bits" instead of a real value. Fixed by computing `length × log2(charSetSize)` directly, which is mathematically equivalent but never overflows.
- Theme initialization always defaulted to light mode on first visit, silently overriding the user's OS dark-mode preference even though the CSS was already built with `@media (prefers-color-scheme: dark)` support. Now checks `window.matchMedia('(prefers-color-scheme: dark)')` when there's no saved preference yet.
- Removed a dead/redundant `margin: 0;` declaration in `.footer-disclaimer` that was immediately overridden by `margin: 0 auto;` two lines later — harmless, but confusing.
- Added a Content-Security-Policy meta tag to complete the existing security-header set (`X-Frame-Options`, `X-Content-Type-Options`, `no-referrer` were already present, CSP was the one missing), scoped to allow only the necessary `connect-src` for the HaveIBeenPwned API call.
