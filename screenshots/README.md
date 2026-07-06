# Screenshots

Add screenshots here and reference them in the main [README.md](../README.md), e.g.:

```
screenshots/
├── strength-analysis.png   # Password typed in, strength meter + rules + entropy visible
└── breach-check.png        # Breach check result showing a safe or found status
```

Recommended way to capture these:
1. Run the app locally (`python3 -m http.server 8000`).
2. Type a sample password (never a real one you use) so the strength meter, validation rules, and entropy are all populated.
3. Use your browser's screenshot tool, or a full-page capture extension, at a standard width (e.g. 1440px) for consistency.
4. Save as PNG into this folder, then reference from `README.md`:

```markdown
![Strength analysis](screenshots/strength-analysis.png)
```

Consider also capturing one in light mode and one in dark mode, since the theme toggle is a feature worth showing off.
