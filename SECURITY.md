# Security notes

The live site is plain static files: **no dependencies, no build step, nothing from npm is ever shipped.**

## Dev tooling (lint only) lives in `dev-tools/`
- Exact-pinned versions + committed `package-lock.json`; install with `npm ci` (never `npm install` for routine use).
- `.npmrc`: official registry only, `ignore-scripts=true` (no install-time code runs), `engine-strict`.
- `.vercelignore` + `"installCommand": ""` in `vercel.json` keep Vercel from installing or serving it.
- Run: `cd dev-tools && npm ci && npm run lint`; check advisories with `npm audit`.
- Updating a dependency: change the exact version, review the lockfile diff (only `registry.npmjs.org` URLs), run lint, commit.

## Checklist for the claude.ai network setting (account level)
1. Choose the narrowest option: **package managers only**, not "all domains". Add no extra domains.
2. Turn it off when you aren't installing anything; turn it on only for the task that needs it.
3. Never put secrets or API keys in the session environment.
4. Ask for new packages by name and version; skim what gets added to `package.json` and the lockfile.
5. Prefer no new dependency at all. This site needs none.
6. Review commits before merging; deploys come only from `main`.

## Audit log
**2026-11-04 full audit** (client code, service worker, hosting headers, worksheet API, Supabase database/storage, dependencies, secrets).
- Fixed: parallel guesses could skip the passcode lock-out (now an atomic database counter, `supabase/migrations/20261104_security_hardening.sql`);
  non-object JSON bodies returned a 500; new passcodes now need 8+ characters; the public database roles lost all table privileges;
  the site now sends CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and COOP headers.
- Verified OK: no secrets in the repo or git history; private storage bucket with file-type and size limits; row security on every table;
  signed URLs expire in 1 hour; stored values are never injected as HTML; tokens are HMAC-signed and expire; CORS allows only this site.
- Known and accepted: the passcode hash uses 100k PBKDF2 rounds; tokens last 30 days and the Lock button only clears the local copy
  (changing the passcode signs out every device); the Fredoka font is self-hosted in `fonts/`, so no visitor data goes to Google.

**2026-11-29 code audit** (whole repo: client, worksheet service, tests, lint, dead code, docs).
- Fixed: the lint config checked no files (now checks all 61); the worksheet API now refuses oversized bodies before it parses them
  (JSON 128 KB, uploads 16 MB + headroom), with a regression test; unused code removed; the My World browser test no longer fails on
  blocked third-party fonts.
- Verified in the browser (all screens): no runtime errors and no stray `null`/`false` text.
- **Not yet verified:** row-level security on the worksheet tables and the bucket's file-type and size limits. The live project was
  unreachable during this audit, so the claims above still need checking against the database. The `worksheets` edge function must be
  redeployed to pick up the body-size change.

**2026-12-04 progress sync.**
- Verified on the live project (closes the open item from 2026-11-29): row-level security is on for every table with no
  policies and no grants to `anon`/`authenticated`; the `worksheets` bucket is private, 16 MB, JPEG/PNG/WebP/PDF only;
  `take_attempt` and the new `put_progress` can't be run with the public key. Advisor: only the expected
  "RLS enabled, no policy" notes (deny-all by design; only the edge function's service role reads these tables).
- New sync-only tokens (`s1`): issued by `login` with `scope: 'sync'`, accepted only by `progressGet`/`progressPut`
  (403 everywhere else). Same HMAC secret, so changing the passcode unlinks every device. They renew past half their life.
- Progress from the server is passed through the same repair checks as a saved file before the app uses it.
- Edge function v5 deployed (sync + the body-size limit from 2026-11-29).
