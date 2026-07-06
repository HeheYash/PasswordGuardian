# Screenshots

- `strength-analysis.png` — a strong, hidden password scoring "Excellent" with all 7 validation rules passed ✅
- `breach-check.png` — a weak, breached password (repeated digits) showing the breach check correctly flagging it as found in known leaks ✅

Both are already referenced in the main [README.md](../README.md).

To add more screenshots later (e.g. the entropy explainer modal, the hashing demo output, or a light-mode comparison):
1. Run the app locally (`python3 -m http.server 8000` from the repo root).
2. Use your browser's screenshot tool, or a full-page capture extension, at a standard width (e.g. 1440px) for consistency.
3. Save as PNG into this folder, then reference from `README.md`:

```markdown
![Alt text](screenshots/your-file.png)
```

As always: never screenshot a password you actually use — throwaway example passwords only.
