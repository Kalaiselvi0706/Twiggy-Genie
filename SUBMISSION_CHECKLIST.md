# Clean Public Submission Checklist

This checklist records the current submission status and the exact actions that remain before public release.

## Current Status

- The project currently has **no Git repository** (`.git` directory) in this workspace.
- `.env` is covered by `.gitignore` through `.env*`, while `.env.example` remains allowed.
- `dist/`, `node_modules/`, database files, database WAL/SHM files, and `evaluation/.tmp/` are ignored.
- The working database is [src/database/twiggy.db](src/database/twiggy.db) and has not been deleted or modified by this checklist.
- The source dataset remains in [src/data/twiggy_genie_v1](src/data/twiggy_genie_v1).
- No public ZIP or GitHub push has been created.

Because there is no Git repository, the following checks cannot yet be completed in this workspace:

- Whether `.env` is tracked by Git
- Whether `.env` appeared in Git history
- Whether a Gemini API key appeared in tracked files or history
- Whether sensitive files were committed before the current ignore rules existed

Do not initialize a new Git repository or rewrite history without the owner's approval.

---

## 1. Git and Secret Verification

Perform these checks in the repository that will be used for submission.

### Verify `.env` is ignored

```powershell
git check-ignore -v .env
```

The command should identify `.gitignore` as the source of the ignore rule.

### Verify `.env` is not tracked

```powershell
git ls-files --error-unmatch .env
```

The expected result is a non-zero exit with “not tracked.” If the command succeeds, remove `.env` from the index without deleting the local file:

```powershell
git rm --cached .env
```

### Review tracked files

```powershell
git ls-files
```

Confirm that the following are not listed:

- `.env`
- `src/database/twiggy.db`
- `src/database/twiggy.db-shm`
- `src/database/twiggy.db-wal`
- `node_modules/`
- `dist/`
- `evaluation/.tmp/`

### Check current tracked content for secret patterns without printing values

```powershell
git grep -l -E 'AQ\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}' HEAD -- .
```

This command reports only matching file paths and does not print matching secret values.

### Check Git history for secret patterns without printing values

```powershell
git rev-list --all | ForEach-Object {
  git grep -l -E 'AQ\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}' $_ -- . 2>$null
}
```

Also check whether `.env` has ever appeared:

```powershell
git log --all --format=%H -- .env
```

If any secret pattern or `.env` history is found:

1. Revoke and rotate the Gemini API key before any history cleanup.
2. Replace the local `.env` with the new key without printing it.
3. Remove `.env` and secret-bearing files from history using an approved history-rewrite tool such as `git filter-repo`.
4. Re-run the secret-pattern checks.
5. Obtain approval before any force-push or public repository update.

Never paste a real API key into a command, issue, chat, README, commit message, or public ZIP.

---

## 2. Submission File Checklist

Include:

- Application source files
- Frontend components and styling
- `server.ts`
- `mcp/server.ts`
- `src/data/twiggy_genie_v1/restaurants.json`
- `src/data/twiggy_genie_v1/dishes.json`
- `src/database/schema.ts`
- `src/database/seed.ts`
- `evaluation/run-evaluation.ts`
- `evaluation/run-isolated-evaluation.ts`
- `evaluation/m6-evaluation.json`
- `.env.example` containing a placeholder only
- `package.json`
- `package-lock.json`
- `README.md`
- `SUBMISSION_CHECKLIST.md`

Exclude:

- `.env`
- `node_modules/`
- `dist/`
- `build/`
- `coverage/`
- `*.db`
- `*.db-shm`
- `*.db-wal`
- `*.sqlite`
- `*.sqlite3`
- `evaluation/.tmp/`
- `*.log`
- Local IDE or operating-system files

The current `.gitignore` already covers these generated and sensitive paths.

---

## 3. Clean Database Creation

The existing working database is not deleted or overwritten by these instructions.

Create a separate clean database for verification:

```powershell
New-Item -ItemType Directory -Force evaluation\.tmp | Out-Null
$env:DATABASE_PATH=(Resolve-Path .).Path + '\evaluation\.tmp\clean-submission.db'
npx tsx src/database/seed.ts
Remove-Item Env:DATABASE_PATH
```

This command:

- Creates a separate database at `evaluation/.tmp/clean-submission.db`
- Creates the required schema
- Imports the source dataset
- Leaves `src/database/twiggy.db` untouched

The source dataset is expected to produce:

- 120 restaurants
- 3,000 dishes

Verify the clean database counts:

```powershell
$env:DATABASE_PATH=(Resolve-Path .).Path + '\evaluation\.tmp\clean-submission.db'
npx tsx -e "import db from './src/database/db.ts'; const r=db.prepare('select count(*) n from restaurants').get() as any; const d=db.prepare('select count(*) n from dishes').get() as any; console.log(JSON.stringify({restaurants:r.n,dishes:d.n}))"
Remove-Item Env:DATABASE_PATH
```

Expected output:

```text
{"restaurants":120,"dishes":3000}
```

If a clean database is required as the runtime database, copy or rename it only after explicit approval. Do not automatically replace the existing working database.

---

## 4. Final Validation

Run these checks before submission:

```powershell
npm run lint
npm run build
npm run eval:m6
```

Confirm:

- Lint passes
- Production build passes
- 25 evaluation tests execute
- 25 tests pass
- 0 tests fail
- 0 safety violations
- The temporary evaluation database is removed

Check that no live secret pattern exists in:

- `src/`
- `server.ts`
- `mcp/server.ts`
- `dist/`
- `.env.example`
- `README.md`

Do not print the actual secret value while performing this check.

---

## 5. Remaining Exact Actions

1. Open or initialize the intended Git repository.
2. Run the `.env` ignore and tracking checks above.
3. Run the current-content and Git-history secret scans.
4. If a real key exists in history, rotate it before history cleanup.
5. If `.env` or a secret is tracked, remove it from the index/history using an approved method.
6. Create and verify the separate clean database without touching the working database.
7. Run lint, build, and the 25-test evaluation.
8. Review the final tracked-file list and submission archive contents.
9. Obtain explicit approval before:
   - Pushing to GitHub
   - Force-pushing rewritten history
   - Creating a public ZIP
   - Replacing the existing working database

Until these Git and secret-history checks are performed in a real repository, the project cannot be declared fully verified for clean public submission.
