# Security Policy

Password Guardian is a client-side educational/portfolio project demonstrating password strength analysis, entropy calculation, and privacy-preserving breach checking. It has **not** undergone a formal third-party security audit.

## What This Tool Does and Doesn't Do

- **Never stores or transmits your actual password** to any server controlled by this project. Everything runs in your browser.
- **Does make one external network call**: a SHA-1 hash of your password is truncated to its first 5 hex characters and sent to the [HaveIBeenPwned Pwned Passwords API](https://haveibeenpwned.com/API/v3#PwnedPasswords) using k-anonymity — the full password or full hash is never sent. This is the same technique HaveIBeenPwned's own official tools use.
- **The hashing demo is a simulation only** — it does not use real Argon2id, it's illustrative output for educational purposes, clearly labeled as such in the UI.

## Reporting a Vulnerability

If you find a security issue (e.g. a way the actual password could leak beyond the k-anonymity check, an XSS vector, a logic flaw that misrepresents password strength in a dangerous way):

1. **Please do not open a public GitHub issue.**
2. Use GitHub's [private vulnerability reporting](../../security/advisories/new) (Security tab → "Report a vulnerability"), or open an issue titled only "Security issue — details sent privately" and I'll follow up for details via email.
3. Include steps to reproduce and, if possible, the potential impact.

I'll acknowledge reports within a few days and credit reporters in the changelog (unless you'd prefer to stay anonymous) once a fix ships.

## Scope

In scope:
- Any code path that would transmit the actual password (not just its truncated hash prefix) anywhere
- DOM-based XSS in how strength results, tips, or hash output are rendered
- Logic bugs in `analyzePassword`, `calculateEntropy`, or `isCommonPassword` that could meaningfully misrepresent a password's real-world strength

Out of scope:
- The fact that a network call to api.pwnedpasswords.com happens at all — this is a documented, intentional feature (k-anonymity breach checking), not a bug
- The simulated hash demo not matching a real Argon2id implementation byte-for-byte — it's explicitly labeled as a simulation
