# Briefing: open-source desktop database client

> English translation of the owner's original briefing. Later decisions are in `stage-1-plan.md`, which takes precedence where the two differ.

Name: **taax**. The original briefing used the working name DryRow, and the owner chose taax on 2027-01-02. Keep the application name in a single constant and do not spread it through the code, so that it is easy to change.

This document is the project reference. The project owner has approved its design. If any part conflicts with technical findings, explain the problem and ask; do not change the design silently.

## Your task now

Work on **Stage 1 (technical proof) only**.

1. Read this document to the end.
2. Write a plan in `docs/rencana-tahap-1.md`: small tasks, their order, the files touched, and how to check each task.
3. **Stop and wait for approval before writing code.**
4. Once approved, do one task per commit.

## Product goal

A lightweight database client that makes users unafraid to touch production data. HeidiSQL is the reference for simplicity. What sets it apart is the safeguards: see the impact first, then change.

- Main users: developers and small teams who manage their own databases.
- Model: open source, with no revenue target.
- The application's core will later be reused as the data browser in aoox (https://aoox.dev), a self-hosted PaaS with a NestJS backend and a Next.js dashboard.

## Settled decisions

- An **Electron** desktop application, starting with **Windows**. Linux and macOS will follow.
- **TypeScript** throughout the code, **React** for the interface.
- Databases in the first version: **PostgreSQL** and **MySQL/MariaDB**. Do not add other databases.
- Connections: direct, TLS, and SSH tunnel.
- Credentials and table contents are never sent to a project server. There is no telemetry.

Tauri and a cloud website have been considered and were not chosen. Do not propose them again, unless Electron proves unable to meet the Stage 1 criteria.

## Code structure

One repository with three packages:

| Package | Contents | Constraints |
| --- | --- | --- |
| `core` | Drivers, SSH tunnel, metadata, SQL checker, transactions, history | Must not import Electron, React, or aoox code |
| `ui` | React components: grid, SQL editor, safeguard dialogs | Calls the core only through a TypeScript interface |
| `desktop` | Electron window, IPC, credential storage | Connects `ui` and `core` |

The safety rules live in `core`, not in `ui`, so that they apply equally on desktop and in aoox.

## Stages

1. **Technical proof** (now)
2. **Read mode:** table browsing, filters, SQL editor, CSV and SQL export
3. **Safe edit mode:** all the safety rules below
4. **Public Windows release:** installer, documentation, licence, contribution guide
5. **aoox module**

### Stage 1 completion criteria

- [ ] The Electron application opens on Windows with one command.
- [ ] It can connect to test PostgreSQL, MySQL, and MariaDB databases.
- [ ] It can connect to a database through an SSH tunnel.
- [ ] A table with 100,000 rows can be scrolled without stuttering; data is read incrementally and only the visible rows are drawn.
- [ ] A running query can be stopped.
- [ ] Connections are opened in read-only mode, and there is a test proving that writes are rejected.
- [ ] Measurements of memory, application startup time, and grid smoothness are recorded in `docs/hasil-tahap-1.md`.

Not needed yet in Stage 1: data editing, change history, autocomplete, export, password storage, the final interface, and the installer.

## Safety rules (Stage 3, used as the architecture reference from the start)

Every connection is labelled local, staging, or production. Any host other than the user's own computer is treated as production until the user changes its label.

| Situation | Behaviour |
| --- | --- |
| A production connection is opened | Read-only transaction; transaction control statements from the user are refused |
| Edit mode is turned on | Turns off by itself after 15 minutes |
| `INSERT`, `UPDATE`, or `DELETE` | Run in a transaction, show the SQL and the number of rows, then wait for a decision |
| No decision within 30 seconds | Automatic rollback |
| `UPDATE` or `DELETE` without `WHERE` | The user types the table name |
| `DROP`, `TRUNCATE`, or `ALTER` | The user types the object name; do not promise an undo |
| MySQL table without transaction support | Warn that changes are permanent immediately |
| Table without a primary key or unique key | The grid is read-only |
| Row already changed by someone else | Refuse the save or the undo, then show the latest value |

Undo applies only to grid edits. These safeguards prevent mistakes; they do not replace database access permissions.

## Security rules

- The application window uses `contextIsolation` and `sandbox`, without `nodeIntegration`.
- IPC accepts only registered commands, and every input is validated in the main process.
- Cell contents are always displayed as text, never as HTML.
- Values are sent through query parameters. Table and column names are escaped according to the database.
- The SSH server fingerprint is checked; a changed fingerprint blocks the connection.
- TLS certificate verification is on by default.
- Passwords and table contents must not end up in logs, error messages, or commits.

## Working rules

- **Use only the test databases** that this project creates through Docker. Do not connect to any other database, including ones found in configuration files on the computer.
- Tests for `core` are run against real PostgreSQL, MySQL, and MariaDB, not mocks.
- Development runs on native Windows, not WSL. Make sure all scripts run in PowerShell.
- Check the latest stable version and the licence of every dependency. Avoid GPL-licensed dependencies until the project licence is decided.
- Do not copy HeidiSQL code, which is licensed under GPLv2. Imitating feature ideas is allowed.
- Do not push, create a release, or open the repository to the public without permission.
- Do not declare a task finished before its tests have been run and the results have been shown.

## Ask the project owner

Stop and ask if:

- the Stage 1 criteria cannot be achieved with Electron;
- a native module is needed that makes installation on Windows difficult;
- a feature outside the current stage appears to be mandatory.

Decisions still open: the licence (proposed: Apache-2.0) and additional flagship features. Neither blocks Stage 1.
