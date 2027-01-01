# Stage 1 plan: technical proof

> **Execution:** Tasks are done by Sonnet sub-agents and reviewed by the manager, who reruns the tests. Tasks run in parallel only when they neither depend on each other nor touch the same files. Mark the steps that are finished.

**Status:** Task 1 is done. Tasks 2 to 10 have not started.

**Goal:** prove that Electron can be a lightweight, read-only client for PostgreSQL, MySQL, and MariaDB that also works over SSH.

**Reference:** `BRIEFING.md`. It is currently still in the owner's Downloads folder; Task 1 puts an English translation of it in `docs/BRIEFING.md`. `docs/ui-design.md` is the design reference for Stages 2 and 3. Stage 1 still uses plain HTML elements.

**Architecture in brief:** `core` holds the connections and all safeguards. `desktop` runs `core` in the Electron main process and opens registered IPC channels. `ui` knows only a TypeScript interface, so aoox can later use it over HTTP.

## 1. Decisions that change or extend the briefing

The owner approved these decisions on 2026-12-31, including the smoothness targets in section 2. The claims about database behaviour come from general knowledge, so the tests named here must prove them.

| No. | Decision | Applies | Proven in |
| --- | --- | --- | --- |
| K1 | Every query uses a short read-only transaction. No transaction stays open for the life of a connection. | Stage 1 | Task 4 |
| K2 | Before a change, the app counts the affected rows exactly, without locking them, and shows that number. After approval it runs the change in a transaction and commits only if the affected row count equals the approved count; otherwise it rolls back. This replaces the 30-second wait inside an open transaction. The count can be slow on large tables. | Stage 3 | Stage 3 tests |
| K3 | Smoothness, startup time, and memory use the numeric targets in section 2. | Stage 1 | Task 10 |
| K4 | A connection over SSH is always treated as production until its label is changed, even if the address is `127.0.0.1`. | Stage 3 | Stage 3 tests |
| K5 | On the first SSH connection, the fingerprint is shown and must be approved. If it changes later, the connection is blocked. | Stage 1 | Task 5 |
| K6 | The project licence is Apache-2.0, matching the `LICENSE` file in the repo. | Now | - |
| K7 | The application is available in English (the default) and Indonesian, and both languages are complete from Stage 1 on. | Stage 1 | Tasks 1, 8, 9 |

### Effect of K1 on incremental reading

A cursor left open while the user scrolls would hold a transaction, so it is not used for browsing tables. Instead:

- A table is read 1,000 rows per request, ordered by primary key, starting after the key of the last row.
- The next page is loaded when the user approaches the last row. Jumping directly to a row that has not been loaded is not supported in Stage 1.
- Each page is its own transaction. If data changes while scrolling, pages can come from different points in time.
- A table without a primary key shows only the first 1,000 rows, with a note saying so.

## 2. Numeric targets

| Measure | Target | How to measure |
| --- | --- | --- |
| Smoothness | At most 5% late frames, and no pause longer than 100 ms | Scroll automatically through 100,000 rows. A frame is late if its interval is more than 1.5 times the screen period. A pause is the interval between two frames. Both conditions must pass. |
| Startup time | Median under 3 seconds | From process creation until the first screen appears, 5 times. The result of the first launch is recorded separately. |
| Memory | Under 400 MB | Total private memory of all Electron processes after 100,000 rows are loaded. |

**Why these smoothness targets:** the earlier proposal said "95% of frames under 16.7 ms". A 60 Hz screen shows a frame about every 16.7 ms, so even a small variation would make that measure fail. The new wording still requires 95% of frames to be on time, and it also works on other screens. The pause limit is needed because a half-second freeze would count as only one late frame.

All measurements use the built application, not development mode. The computer's specification and the screen refresh rate are recorded as well.

## 3. Constraints for all tasks

- The target is native Windows. All commands are run from PowerShell.
- Only this project's Docker databases are used. Ports are opened only on `127.0.0.1`.
- `core` does not import Electron, React, `ui`, `desktop`, or aoox code. `ui` imports only types from `core`.
- The application name exists only in `APP_NAME` in `packages/desktop/src/app-info.ts`. Package names are neutral: `@local/core`, `@local/ui`, `@local/desktop`.
- Passwords, table contents, and SQL text never appear in logs, error messages, or commits.
- No dependency may be GPL, LGPL, or AGPL.
- `core` tests use real PostgreSQL, MySQL, and MariaDB.
- The Stage 1 interface is simple and uses plain HTML elements. The final design is not part of this stage.
- Everything in the repository is in English: code, comments, test names, docs, commit messages, and default UI text. The only exception is translation files.
- UI text is not hard-coded in components. It lives in `packages/ui/src/locales/en.json` and `id.json`. A task that adds UI text adds it in both languages.
- `core` reports errors as codes, and `ui` turns each code into text in the chosen language. SQL, database names, cell values, and the database's own error messages are never translated.
- Our own React components go in `packages/ui/src/components/custom/`. `packages/ui/src/components/ui/` is reserved for generated shadcn/ui code from Stage 2 on.
- Work happens directly on `main`.
- **Sub-agents never commit or push. The manager commits or pushes only when the project owner asks for it plainly and explicitly.** General approval of a plan or a task is not permission to commit. Commit and push need separate permission. Without permission to commit, each task stops after its test results have been shown.

## 4. Versions and licences

Checked on npm and Docker Hub on 2026-12-31. Versions are pinned exactly.

| Need | Choice | Licence | Notes |
| --- | --- | --- | --- |
| Application | `electron` 45.8.3 | MIT | Ships Node 24.24.0. It has no postinstall script: the binary is downloaded on first use, or with `npx install-electron` |
| Build | `electron-vite` 6.0.0, `vite` 8.4.6, `@vitejs/plugin-react` 6.4.0 | MIT | |
| Language | `typescript` 6.0.3 | Apache-2.0 | Not 7.1.2, because `typescript-eslint` 8.79.0 requires a version below 6.1.0 |
| Interface | `react` and `react-dom` 19.3.1, `@tanstack/react-virtual` 3.15.6 | MIT | |
| Translations | `use-intl` 4.16.2 | MIT | The core of `next-intl`, which aoox uses, without a dependency on Next.js |
| PostgreSQL | `pg` 8.23.1, `pg-cursor` 2.22.1 | MIT | The cursor is used only to limit query results, then closed immediately |
| MySQL/MariaDB | `mysql2` 3.27.0 | MIT | `mariadb` is not used because it is LGPL |
| SSH | `ssh2` 2.0.0, `@types/ssh2` 1.15.6 | MIT | Released 18 December 2026. If it causes problems, go down to 1.17.0 |
| IPC validation | `zod` 4.6.7 | MIT | |
| Tests | `vitest` 5.1.2, `playwright` 1.66.1 | MIT, Apache-2.0 | Playwright drives Electron, without downloading a browser |
| Code checks | `eslint` 10.17.0, `@eslint/js` 10.0.1, `typescript-eslint` 8.79.0 | MIT | Also enforces the import boundaries between packages |
| Type definitions | `@types/node` 24.19.5, `@types/pg` 8.23.1, `@types/pg-cursor` 2.7.2, `@types/react` 19.3.4, `@types/react-dom` 19.3.0 | MIT | |

Docker images: `postgres:18.7`, `mysql:8.4.13`, `mariadb:11.8.10`, and `alpine:3.25.1` for our own SSH server.

**Native modules:** `ssh2` tries to build an additional module during installation, but its script still exits successfully if the build fails. `cpu-features` is also optional. Tasks 1 and 5 prove that the application runs without either. If one turns out to be required, work stops and the question is raised.

## 5. File layout

```text
package.json, package-lock.json, tsconfig.base.json, eslint.config.js, .gitignore
docker/compose.yaml, docker/ssh/Dockerfile
scripts/          db-up.mjs, seed.mjs, check-licenses.mjs, check-locales.mjs,
                  measure.mjs
packages/core/    src/types.ts        shared types
                  src/errors.ts       errors without secret data
                  src/session.ts      openSession and the operation queue
                  src/drivers/        postgres.ts, mysql.ts
                  src/ssh.ts          tunnel and fingerprint
                  src/paging.ts       page queries and name escaping
                  test/
packages/ui/      src/App.tsx, api.ts, i18n.ts
                  src/components/custom/  ConnectForm.tsx, TableList.tsx, DataGrid.tsx,
                                          SqlPanel.tsx, HostKeyDialog.tsx, LanguageSelect.tsx
                  src/components/ui/      generated shadcn/ui code, from Stage 2 on
                  src/locales/            en.json, id.json: UI text
packages/desktop/ src/app-info.ts, main.ts, preload.ts, ipc.ts, known-hosts.ts
                  test/, e2e/
```

## 6. The `core` interface

All tasks use these names. Every value can be converted to JSON, so the interface suits both IPC and HTTP.

```ts
type Engine = 'postgres' | 'mysql' | 'mariadb'
type Cell = string | null // numbers and dates stay text so their precision is intact
interface SshConfig { host: string; port: number; user: string; password?: string; privateKey?: string; passphrase?: string }
interface ConnectionConfig { engine: Engine; host: string; port: number; user: string; password: string; database: string; tls: 'verify' | 'off'; ssh?: SshConfig }
interface TableRef { schema: string; name: string }
interface Page { columns: string[]; rows: Cell[][]; next: string[] | null; hasPrimaryKey: boolean }
interface QueryResult { columns: string[]; rows: Cell[][]; truncated: boolean; status: 'done' | 'cancelled' }
type VerifyHost = (host: string, port: number, fingerprint: string) => Promise<boolean>

function openSession(config: ConnectionConfig, verifyHost: VerifyHost): Promise<Session>
interface Session {
  listTables(): Promise<TableRef[]>
  readPage(table: TableRef, after: string[] | null, limit: number): Promise<Page>
  runQuery(sql: string, maxRows: number): Promise<QueryResult>
  cancel(): Promise<void>
  close(): Promise<void>
}
```

An error is always a `CoreError` with a `code`: `AUTH`, `NETWORK`, `TLS`, `HOST_KEY`, `READ_ONLY`, `QUERY`, or `CLOSED`.

## 7. Risks the tests must cover

| Condition | Expected behaviour | Task |
| --- | --- | --- |
| `BIGINT` primary key larger than 2^53 | No row is skipped or repeated | 7 |
| Table name containing spaces, quotes, or backticks | The table is read and the name does not become an SQL command | 7 |
| Connection drops during use | A clear error appears and the application does not close | 3 |
| Stop button pressed just as a query finishes | The next query is not stopped as well | 6 |
| Cell containing HTML or 1 MB of text | Shown as truncated text and the grid stays smooth | 9 |

## 8. Tasks

The order follows the dependencies. Each task starts with a failing test, then the code, then a passing test. The result is then shown. Work happens directly on `main`.

General check at the end of every task: `npm run check`. This command runs the type, lint, licence, and translation checks together.

### Task 1: project skeleton and application window

**Files:** files in the repo root, `scripts/check-licenses.mjs`, `scripts/check-locales.mjs`, the skeleton of the three packages, `packages/ui/src/i18n.ts`, `packages/ui/src/locales/en.json`, `packages/ui/src/locales/id.json`, `packages/ui/src/components/custom/LanguageSelect.tsx`, `packages/desktop/e2e/window.test.ts`, `packages/desktop/e2e/language.test.ts`, `docs/BRIEFING.md`.

The ticked items are completed and verified, the first five on 2026-12-31, the licence checker on 2027-01-02, and the rest on 2027-01-01.

- [x] Set up npm workspaces with the packages `@local/core`, `@local/ui`, and `@local/desktop`.
- [x] Install all dependencies at the pinned versions.
- [x] Add `.gitignore`.
- [x] Download the Electron binary.
- [x] Confirm that `pg`, `mysql2`, and `ssh2` load inside Electron's Node 24.24.0. The optional native build of `ssh2` failed on this machine for lack of C++ build tools, and `ssh2` still loads. A real SSH connection is still unproven until Task 5.
- [x] Put an English translation of the owner's briefing in `docs/BRIEFING.md`. The original is still in the owner's Downloads folder.
- [x] Add the scripts `start`, `check`, `test`, and `test:e2e`.
- [x] Add the TypeScript and ESLint configuration.
- [x] Remove the `npm init` boilerplate from the four `package.json` files, such as `"main": "index.js"` and the placeholder test script.
- [x] Write the window test: the title equals `APP_NAME`, and `window.require` and `window.process` do not exist in the page. The built application loads its page over the `app://` scheme, not `file://`, and a request for a file outside the built interface folder is refused.
- [x] Create the window with `contextIsolation: true`, `sandbox: true`, and `nodeIntegration: false`. The preload is built as CommonJS because a sandboxed preload does not support ESM. Navigation and new windows are refused, and the Content Security Policy allows only application files.
- [x] Serve the built interface over a custom `app://` scheme, as the Electron security guide recommends instead of `file://`. Register it as a standard, secure scheme, because `localStorage` is disabled for non-standard schemes and the language choice is stored there. Do not let it bypass the Content Security Policy.
- [x] Write the licence checker from `package-lock.json`. `ssh2`, `cpu-features`, and `buildcheck` use the old licence format, so they are recorded as MIT exceptions.
- [x] Install `use-intl` 4.16.2 in `@local/ui`, and create `en.json` and `id.json`.
- [x] Write the language test: a system language of Indonesian opens the application in Indonesian, any other language opens it in English, switching the language changes the text without a restart, and the choice is kept after a restart.
- [x] Add a plain language selector with `English` and `Bahasa Indonesia`. The choice is stored in the renderer's `localStorage`, and the `lang` attribute of the page follows it.
- [x] Write the translation checker. It fails if a key exists in only one language, a text is empty, or the placeholders of a text differ between the languages.

**Check:**
- `npm ci` succeeds, then `npm start` opens the window.
- `npm run test:e2e` passes.
- An `electron` import deliberately added to `core` makes `npm run check` fail. The import is then removed.
- A key deliberately removed from `id.json` makes `npm run check` fail. The key is then restored.
- After `npm ci --ignore-scripts` followed by `npx install-electron`, `ssh2` can still be loaded. This imitates a computer without C++ build tools.

**Commit message:** `Set up the project skeleton and Electron window`

### Task 2: test databases

**Files:** `docker/compose.yaml`, `docker/ssh/Dockerfile`, `scripts/db-up.mjs`, `scripts/seed.mjs`.

- [ ] Create four services on `127.0.0.1`: PostgreSQL 55432, MySQL 53306, MariaDB 53307, and SSH 52222.
- [ ] Create an SSH server that allows TCP forwarding, with password and key login.
- [ ] `npm run db:up` creates random passwords and test SSH keys in `.env` and `.local/` if they do not exist yet. `.gitignore` already covers both.
- [ ] Fill every database with `events_100k` (100,000 rows, 10 columns), a table with a composite key, a table with large `BIGINT` keys, an oddly named table, a table without a primary key, and a table containing HTML and 1 MB of text.

**Check:**
- From an empty state, `npm run db:up` finishes and reports 100,000 rows in all three databases.
- Running it again does not duplicate the data.
- `git status --short` does not show `.env` or `.local/`.

**Commit message:** `Add Docker test databases`

### Task 3: direct connections

**Files:** `types.ts`, `errors.ts`, `session.ts`, `drivers/postgres.ts`, `drivers/mysql.ts`, `test/connect.test.ts`.

**Produces:** `openSession`, `listTables`, and `close`. Operations within one session run one at a time.

- [ ] Test on all three databases: `listTables` includes `events_100k`.
- [ ] Test a wrong password: the code is `AUTH`, and the password does not appear in the message, `cause`, or `stack`.
- [ ] Test `tls: 'verify'` against the test server: it is refused with code `TLS`, without silently falling back to a plain connection.
- [ ] Test a connection dropped by the server: the next operation fails with `CLOSED`, and the process stays alive.

**Check:** `npm test -- connect` passes for all three databases.

**Limit:** a successful TLS connection with a custom CA is not tested in Stage 1.

**Commit message:** `Connect core to PostgreSQL, MySQL, and MariaDB`

### Task 4: read-only mode

**Files:** both drivers, `session.ts`, `test/read-only.test.ts`.

**Produces:** `runQuery`.

The order is: start a read-only transaction, run one user command, then end the transaction. In PostgreSQL, a `SELECT 1` runs before the user's command so that the transaction mode can no longer be changed. Several commands in one text are rejected by the database protocol, not by searching for words. The result is limited to `maxRows`, and the rest is not loaded into memory.

- [ ] Test that `INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`, and `DROP TABLE` are rejected.
- [ ] Test escape attempts: `SET TRANSACTION READ WRITE`, the equivalent `SET SESSION`, `START TRANSACTION READ WRITE`, and `COMMIT; UPDATE ...`. After each one, `UPDATE` is still rejected.
- [ ] Test escape attempts through a `DO` block in PostgreSQL and a stored procedure containing `COMMIT` in MySQL and MariaDB.
- [ ] Every write test checks the table contents over a separate connection, not only the error message.
- [ ] K1 test: after a session reads `events_100k` and then sits idle, another connection can run `ALTER TABLE` on that table within 1 second.
- [ ] Test `maxRows = 1000` on `events_100k`: the result is 1,000 rows and `truncated` is `true`.

**Check:** `npm test -- read-only` passes for all three databases.

**If an attempt gets through:** record it, report it, and ask. Do not delete the test. Writes to temporary tables and functions that act outside the transaction are also recorded, because read-only mode does not replace a database account that really is read-only.

**Commit message:** `Run queries in read-only transactions`

### Task 5: SSH tunnel and fingerprint

**Files:** `ssh.ts`, both drivers, `test/ssh.test.ts`, the root `package.json`.

**Produces:** support for `config.ssh` in `openSession`. The SSH stream is handed directly to the driver, without opening a local port that other programs could use.

- [ ] Test all three databases over SSH using Docker internal addresses, for example `postgres:5432`. Windows does not know that address, so a successful connection must have gone through the tunnel.
- [ ] Test login with a password and with a key.
- [ ] Test that `verifyHost` receives the same `SHA256:...` fingerprint as the output of `ssh-keygen` on the server.
- [ ] Test a `verifyHost` that returns `false`: the code is `HOST_KEY`, and the password is never sent.
- [ ] Test that `close` closes both the database connection and SSH.
- [ ] Add the script `test:electron`, which runs the SSH tests in Electron's bundled Node.

**Check:**
- `npm test -- ssh` passes in Node.
- The same tests pass in Electron's bundled Node through `npm run test:electron`. This is needed because Electron's cryptography library is different.
- Both still pass after installing with `--ignore-scripts`.

**Commit message:** `Add connections over an SSH tunnel`

### Task 6: stopping queries

**Files:** both drivers, `session.ts`, `test/cancel.test.ts`.

**Produces:** `cancel`. The stop command is sent over a second connection using the same path, including TLS and SSH: `pg_cancel_backend` for PostgreSQL and `KILL QUERY` for MySQL and MariaDB.

- [ ] Test a query that sleeps for 30 seconds and a computationally heavy query: `cancel` returns status `cancelled` within 2 seconds. `core` determines the status, because a sleep query can end without an error.
- [ ] Check over a separate connection that the query is no longer running on the server.
- [ ] Test that the session can still run `SELECT 1` after a stop.
- [ ] Test 50 calls of `cancel` made just as a short query finishes: the next query always succeeds. A new query waits until the previous stop has fully completed.
- [ ] Test stopping over SSH.

**Check:** `npm test -- cancel` passes for all three databases.

**Commit message:** `Add query cancellation`

### Task 7: reading tables incrementally

**Files:** `paging.ts`, both drivers, `test/paging.test.ts`.

**Produces:** `readPage`. Key values are sent as parameters, and names are escaped according to the database. A composite key uses the form `a > ? OR (a = ? AND b > ?)`.

- [ ] Test reading all of `events_100k` in pages of 1,000 rows: exactly 100,000 unique rows in order.
- [ ] Similar tests for a composite key and for `BIGINT` above 2^53.
- [ ] Test table names containing spaces, quotes, and backticks.
- [ ] Test a table without a primary key: at most 1,000 rows, `next` is `null`, and `hasPrimaryKey` is `false`.
- [ ] Test `NULL` values, decimals, dates with microseconds, and binary data. Binary data is shown as hexadecimal.

**Check:** `npm test -- paging` passes for all three databases.

**Commit message:** `Read tables incrementally`

### Task 8: IPC and connection screen

**Files:** `main.ts`, `preload.ts`, `ipc.ts`, `known-hosts.ts`, `api.ts`, `App.tsx`, `components/custom/ConnectForm.tsx`, `components/custom/TableList.tsx`, `components/custom/HostKeyDialog.tsx`, `locales/en.json`, `locales/id.json`, `packages/desktop/test/ipc.test.ts`, `packages/desktop/e2e/connect.test.ts`.

**Produces:** `window.api` with `connect`, `listTables`, `readPage`, `runQuery`, `cancel`, `disconnect`, and fingerprint approval. A session is referred to by a random ID.

- [ ] IPC tests: malformed input, an unknown session ID, a `limit` above 1,000, and a sender other than the main window are all rejected.
- [ ] Give every `CoreError` code a clear message in both languages.
- [ ] Build the connection form with an SSH section. The password exists only in memory and is not saved.
- [ ] Store approved fingerprints in the application data folder. If one changes, the connection is blocked and both fingerprints are shown, with no "continue anyway" button.
- [ ] e2e test: connect to all three databases and over SSH, then the table list appears.
- [ ] e2e test: replacing the test SSH server's key causes the next connection to be blocked.

**Check:** `npm test -- ipc` and `npm run test:e2e -- connect` pass.

**Commit message:** `Add the connection screen and IPC`

### Task 9: grid and SQL panel

**Files:** `components/custom/DataGrid.tsx`, `components/custom/SqlPanel.tsx`, `App.tsx`, `locales/en.json`, `locales/id.json`, `packages/desktop/e2e/grid.test.ts`, `packages/desktop/e2e/query.test.ts`.

- [ ] Build a grid that draws only the visible rows and loads the next page when nearing the end. Rows are 28 px high. Each cell shows at most 300 characters.
- [ ] e2e test: after 100,000 rows are loaded, the number of row elements on the page stays below 100, and the last row is correct.
- [ ] e2e test: a cell containing `<img src=x onerror=...>` is shown as text and does not create an image element.
- [ ] Build the SQL panel with a plain text box and Run and Stop buttons. Results are limited to 1,000 rows, with a note if they are truncated.
- [ ] e2e test: a 30-second query can be stopped, and the window stays responsive while the query runs.
- [ ] e2e test: `UPDATE` shows a message that the connection is read-only.

**Check:** `npm run test:e2e -- grid query` passes.

**Commit message:** `Show data in a grid and SQL panel`

### Task 10: measurements and report

**Files:** `scripts/measure.mjs`, `docs/stage-1-results.md`.

- [ ] Create `npm run measure`, which builds the application and then measures startup time, smoothness, and memory as described in section 2. The measurements run one after another so that they do not disturb each other.
- [ ] Run it 3 times on PostgreSQL and once each on MySQL and MariaDB.
- [ ] Run all tests from a clean installation.
- [ ] Write the report: results compared with the targets, the computer's specification, evidence for every criterion, and the limits of read-only mode that were found.

**Check:** every number in the report matches the script output.

**If a target fails:** find the cause and try a reasonable fix, and measure again. If work in `core` blocks the main process, move `core` to an Electron utility process. Only `desktop` changes: `ui` keeps the same interface, and `core` already has no Electron imports. If it still fails, stop and ask. A target must not be lowered silently.

**Commit message:** `Record the Stage 1 technical proof results`

## 9. Relation to the completion criteria

| Briefing criterion | Tasks |
| --- | --- |
| Electron opens with one command | 1 |
| Connects to PostgreSQL, MySQL, and MariaDB | 2, 3, 8 |
| Connects through an SSH tunnel | 5, 8 |
| A table with 100,000 rows scrolls smoothly | 7, 9, 10 |
| A query can be stopped | 6, 9 |
| Read-only, with rejection tests | 4, 9 |
| Measurement results are recorded | 10 |

## 10. Carried over to Stage 4

These are not part of Stage 1. They are recorded here so that they are not forgotten.

- Set the Electron fuses when the Windows installer is built. Turn off features the application does not use, such as `runAsNode`, `nodeOptions`, and `nodeCliInspect`, and check the result in the packaged application. Before that, check which fuses the end-to-end tests depend on.

## 11. Needed before starting

1. Approval of this plan. The smoothness targets are already approved.
2. Docker Desktop running before Task 2.
3. The behaviour of Local and Staging connections is still undecided. It is only needed before Stage 3.
