# Security Policy

MORSYS is a **portfolio / demo MVP**. Credentials, JWT signing keys, and SQL passwords in this repository are **intentionally public demo values** for local Docker and recruiter walkthroughs.

## Do not use in production

- Rotate all secrets before any real deployment.
- Never reuse demo passwords or the demo JWT key outside this sandbox.
- Prefer environment variables (see [`.env.example`](.env.example)) over committed defaults when you fork the project.

## Reporting issues

If you find a vulnerability in the application logic (not the documented demo secrets), open a GitHub issue on [JheyssonD/Morsys](https://github.com/JheyssonD/Morsys).

## Historical secrets

Demo keys already exist in git history. They are not rotated for this portfolio release; treat the entire history as non-production.
