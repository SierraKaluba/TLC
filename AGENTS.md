# Project instructions

- Save every text file as valid UTF-8. Preserve French accents, apostrophes, and punctuation as Unicode characters.
- Never commit mojibake or replacement characters. Run `pnpm encoding:check` before every build or deployment; the build runs this check automatically.
- Keep API request and response bodies as UTF-8 JSON. Continue using the platform JSON APIs and the PostgreSQL driver so text remains Unicode end to end; correct corrupted source data at its source instead of adding lossy conversions.
- The Next.js App Router emits the UTF-8 charset meta tag for rendered HTML. Keep the root document language set to French (`lang="fr"`).
- Do not change wording or meaning while fixing encoding unless the user asks for copy edits.
