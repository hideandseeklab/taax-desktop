# UI design

This is the design reference for Stage 2 (read mode: screens 1 to 3) and Stage 3 (safe edit mode: screens 4a and 4b). The app is an open-source desktop client for PostgreSQL, MySQL and MariaDB.

In section 4, on-screen text shown in backticks is the approved English UI copy. Names, hosts, table names, counts and times inside them are sample data. Where something is not decided, it is listed in [Open questions](#9-open-questions). Do not fill a gap without a decision.

## 1. Purpose and principles

The app should let people work with production data without fear: see the effect first, then change.

- **Effective and efficient.** Few steps for the user and light on the computer. Keep dependencies to a minimum, load the SQL editor only when it is opened, and count rows exactly only when needed.
- **Safety is never reduced for speed.** No shortcut may skip a production safeguard.
- **Friction in proportion to risk.** A one-row grid edit is reviewed in a small panel. A change to a whole table needs a full tab and a typed name.

Safety rules are enforced in the `core` package, not in the UI. The UI shows them and collects the user's decision. These safeguards prevent mistakes; they do not replace database permissions.

Cell values are always rendered as text, never as HTML. Passwords and table contents never appear in error messages or logs.

## 2. Foundations

### Stack

- Tailwind 4 and shadcn/ui, style `radix-mira`, following the look of aoox.
- Lucide icons.
- Inter for the interface and JetBrains Mono for SQL, grid data and other monospace text. Both are bundled with the app.
- Light and dark themes follow the Windows setting.

### Theme tokens

The table includes tokens that shadcn components consume even where a screen does not name them.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.148 0.004 228.8)` |
| `--foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `--card` | `var(--background)` | `var(--background)` |
| `--card-foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.218 0.008 223.9)` |
| `--popover-foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `--primary` | `oklch(0.841 0.238 128.85)` | `oklch(0.768 0.233 130.85)` |
| `--primary-foreground` | `oklch(0.405 0.101 131.063)` | `oklch(0.405 0.101 131.063)` |
| `--secondary` | `oklch(0.955 0.004 214.3)` | `oklch(0.3 0.011 216.9)` |
| `--secondary-foreground` | `oklch(0.218 0.008 223.9)` | `oklch(0.987 0.002 197.1)` |
| `--muted` | `oklch(0.963 0.002 197.1)` | `oklch(0.275 0.011 216.9)` |
| `--muted-foreground` | `oklch(0.56 0.021 213.5)` | `oklch(0.723 0.014 214.4)` |
| `--accent` | `oklch(0.963 0.002 197.1)` | `oklch(0.275 0.011 216.9)` |
| `--accent-foreground` | `oklch(0.218 0.008 223.9)` | `oklch(0.987 0.002 197.1)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--border` | `oklch(0.912 0.005 214.3)` | `oklch(1 0 0 / 15%)` |
| `--input` | `oklch(0.89 0.006 214.3)` | `oklch(1 0 0 / 22%)` |
| `--ring` | `oklch(0.723 0.014 214.4)` | `oklch(0.56 0.021 213.5)` |
| `--sidebar` | `var(--background)` | `var(--background)` |
| `--sidebar-foreground` | `oklch(0.148 0.004 228.8)` | `oklch(0.987 0.002 197.1)` |
| `--sidebar-primary` | `oklch(0.648 0.2 131.684)` | `oklch(0.768 0.233 130.85)` |
| `--sidebar-primary-foreground` | `oklch(0.986 0.031 120.757)` | `oklch(0.274 0.072 132.109)` |
| `--sidebar-accent` | `oklch(0.963 0.002 197.1)` | `oklch(0.275 0.011 216.9)` |
| `--sidebar-accent-foreground` | `oklch(0.218 0.008 223.9)` | `oklch(0.987 0.002 197.1)` |
| `--sidebar-border` | `var(--border)` | `var(--border)` |
| `--sidebar-ring` | `oklch(0.723 0.014 214.4)` | `oklch(0.56 0.021 213.5)` |

The look is flat: cards and the sidebar share the page colour and are separated by borders. Popovers keep their own colour so overlays stay distinct. The primary colour must stay easy to replace, so use it only through its tokens.

**Tokens to add.** aoox has no theme token for amber; it uses Tailwind amber classes. Add tokens for it. The values below come from the approved mockup, and the token names are still to be chosen.

| Use | Light | Dark |
| --- | --- | --- |
| Amber text | `oklch(0.555 0.163 48.998)` | `oklch(0.828 0.189 84.429)` |
| Amber base, used at 40% for borders and 10% for fills | `oklch(0.769 0.188 70.08)` | `oklch(0.769 0.188 70.08)` |

### Colour meaning

- Red is only for production and destructive actions.
- Amber is only for edit mode and staging.
- Colour is never the only signal. Red and amber always come with text.

### Type

| Use | Size | Line height |
| --- | --- | --- |
| Normal text, controls, grid (`text-base`, `text-xs`) | 12 px (0.75rem) | 16 px |
| Section and dialog titles (`text-sm`) | 13 px (0.8125rem) | 1.5 |
| Page titles (`text-lg`) | 18 px | Tailwind default |

Inputs and textareas are 12 px at every window width (line height 1.625). This overrides the shadcn default with a global CSS rule. Letter spacing is -0.03em on page titles (`h1`, `h2`) and -0.015em on section, dialog and alert titles. Monospace text has normal spacing. Numbers in the grid and the edit mode timer use tabular figures.

### Font settings

These settings arrive in Stage 2. Components never name a font directly; they use the theme values, so a setting changes the whole application at once.

| Setting | Used for | Choices | Default |
| --- | --- | --- | --- |
| Interface font | Menus, buttons and labels | Inter or the Windows system font | Inter |
| Data and SQL font | Grid cells and the SQL editor | JetBrains Mono or any font installed on the computer | JetBrains Mono |
| Data and SQL font size | Grid cells and the SQL editor | 11 to 14 px | 12 px |

- The interface font is limited to two choices because letter widths differ between fonts, and a free choice could cut off or misalign controls.
- The list of data fonts shows monospace fonts first, so numbers stay aligned.
- If the chosen font is no longer installed, the application uses the default font.
- The settings show a live sample with characters that are easy to confuse, such as `0 O` and `1 l I`.
- Grid rows stay 28 px high at every size.

### Radius, height and spacing

- Base radius `--radius` is 0.5rem (8 px). `sm` is 0.6 times the base, `md` 0.8, `lg` 1 and `xl` 1.4.
- Buttons, inputs, selects and sidebar rows are 28 px high.
- Grid rows are 28 px high.
- Spacing is in multiples of 4 px.

Layout measurements shared by the screens:

| Element | Size |
| --- | --- |
| Sidebar width | 256 px |
| ConnectionBar height | 48 px |
| Tab row height | 40 px |
| StatusBar height | 32 px |
| Saved connection row | 48 px |
| Toolbar padding | 8 px by 16 px |
| Page padding (form, review), gap between sections | 24 px |
| Form maximum width | 720 px |
| Review tab maximum width | 760 px |
| Dialog width | 448 px |

## 3. Component rules

- `packages/ui/src/components/ui/` holds code generated by shadcn. Never edit it; only formatting may be tidied.
- Our own components live in `packages/ui/src/components/custom/`. Put different behaviour or looks there by wrapping the shadcn component.
- Change colours, corners and fonts through theme values in CSS.
- From outside, set only the position and width of a shadcn component. Do not override its height, colours or inner spacing one by one.
- Update shadcn components by regenerating them with the official CLI.
- `npm run check` records a fingerprint of the files in `ui/` after they are generated and formatted, and fails if their content changes without regeneration.
- If a shadcn bug cannot be solved from `custom/`, do not edit the component. Report it. The project owner then chooses between waiting for the official fix and writing a replacement in `custom/`.
- Buttons and inputs in the same row are all 28 px. Left and right padding match, and so do top and bottom. Icons and text are centred on each other; do optical icon corrections in `custom/`.
- Text sizes, icon sizes and spacing come only from the theme scale.
- The `ui` package calls `core` only through a TypeScript interface.

### New custom components

| Component | Purpose |
| --- | --- |
| `ConnectionBar` | Top bar: environment, connection, mode and the edit mode switch. Built from Badge and Button. |
| `DataGrid` | Table data and query results. Draws only visible rows. |
| `StatusBar` | Footer under the grid: row count and duration. |
| `SqlEditor` | SQL editor with line numbers and highlighting. |
| `ChangeTable` | Current and new values side by side. |
| `ReviewPanel` | Compact review of a single-row change, below the grid. |

## 4. Screens

### Shared: ConnectionBar (screens 2 to 4)

Left: environment Badge `Production` (red), connection name `Shop database`, then `shop@db.internal via SSH` in muted monospace. Right: the mode and its Button.

| Mode | Label | Button |
| --- | --- | --- |
| Read only | `Read only` | `Turn on edit mode` |
| Edit | `Edit mode · 14:32 left` (amber) | `Turn off` |

### Shared: table sidebar (screens 2 to 4)

A Select for the database (`shop`), an Input with placeholder `Search tables`, the schema name (`public`), then the table list. Each row shows the table name in monospace and an estimated row count with a `~` prefix, such as `~100,000`. The selected table has a muted background. This list is the only place an estimate appears.

### Screen 1: Connections

**Purpose:** choose or fill in a connection and set how careful the app must be.

```
+------------------+----------------------------------------+
| Search, New      | Connection name                        |
| saved connection | Database      (2 columns of fields)    |
| saved connection | Connection    (2 columns of fields)    |
| saved connection | Environment   [Local][Staging][Prod]   |
|                  | Delete          Test connection, Connect
+------------------+----------------------------------------+
```

**Regions**

1. **Connection list** (Sidebar, Input, Badge, Button): Input `Search connections`, Button `New`. Each row shows the name, an environment Badge (`Production` red, `Staging` amber, `Local` neutral) and a second line such as `PostgreSQL over SSH`, `PostgreSQL`, `MySQL` or `MariaDB`. The label is visible before the connection is opened.
2. **Title:** the connection name.
3. **`Database`** (Field, Input, Select): `Engine` (PostgreSQL, MySQL, MariaDB), `Database`, `Host`, `Port`, `User`, `Password` (masked).
4. **`Connection`** (Field, Input, Select): `Encryption (TLS)` with the value `On, verify certificate`, `Connect through` with the value `SSH tunnel`, `SSH host`, `SSH user`, `SSH key file` (full width).
5. **`Environment`** (RadioCards), three cards:
   - `Local`: `A test database on this computer.`
   - `Staging`: `Shared, but not used by customers.`
   - `Production`: `Opens read only. Changes are reviewed first.`

   Below them: `Connections to another computer start as Production.`
6. **Actions** (Button): `Delete` (red outline) on the left; `Test connection` and `Connect` (primary) on the right.

**Behaviour**

- A new connection can be filled by pasting a connection URL.
- A saved connection opens with a double-click or Enter.
- Certificate verification is on by default.
- The SSH fields appear only when the SSH tunnel is selected.
- A host other than this computer, and every SSH connection, starts as Production until the user changes the label.

**States**

- **Empty:** with no saved connections, the new connection form is open straight away.
- **Loading:** `Connect` is disabled and a `Cancel` button is available.
- **Error:** the message appears above the action buttons, without the password. The entered values are kept.

**SSH fingerprint dialog** (Dialog, Button)

Shown once, on the first connection to an SSH server.

- Title: `Is this the right server?`
- Text: `This is the first connection to bastion.example.com. Compare this fingerprint with the one from your server administrator.`
- The fingerprint in monospace, for example `SHA256:vT9k3Qm1xLrB7yZpWc0HfUeN5sJdA2gKo8RiXtV4bMw`.
- Buttons: `Cancel`, `Trust and connect` (primary).

If the fingerprint of a known server changes, the connection is **blocked**. There is no button or setting that continues anyway.

### Screen 2: Table browsing

**Purpose:** read data without risk. Mode and environment are always visible at the top.

```
+-----------------------------------------------------------+
| ConnectionBar                                             |
+------------------+----------------------------------------+
| database, search | tabs                                   |
| table list       | filters, Data/Structure, Refresh       |
|                  | DataGrid                               |
|                  | StatusBar                              |
+------------------+----------------------------------------+
```

**Regions**

1. **ConnectionBar**, read-only mode.
2. **Table sidebar.**
3. **Tabs** (Tabs, line variant): `orders`, `Query 1`, and a control that opens a new tab. Table and query tabs can be open together.
4. **Toolbar** (Badge, Button): one chip per filter, such as `created_at ≥ 2026-12-01`, then `Add filter`. On the right, a `Data` and `Structure` switch and `Refresh`. Each filter chip can be removed.
5. **DataGrid:** columns `id` (with a `PK` badge), `customer_email`, `status`, `total`, `note`, `created_at`. Data is monospace. Numbers are right aligned. `NULL` is muted italic so it differs from empty text. Rows are separated by borders. Cells have 8 px horizontal padding, 16 px on the left of the first column, and content is vertically centred in the 28 px row.
6. **StatusBar:** `1,000 matching rows loaded, more below` on the left, the duration (`42 ms`) on the right.

**Behaviour**

- `Ctrl+K` jumps to a table.
- Rows are read in stages; the next rows load when scrolling near the end.
- The StatusBar states how many rows are loaded and never implies that this is all of them.
- A table without a primary or unique key is read-only, and the screen says why. A table without a primary key shows only its first 1,000 rows.

**States**

- **Empty:** a table with no rows and a filter with no matches show different messages. The filter message offers to remove the filter.
- **Loading:** the column headers stay visible.
- **Error:** see [Open questions](#9-open-questions).

### Screen 3: SQL panel

**Purpose:** write, run and stop queries.

```
+-----------------------------------------------------------+
| ConnectionBar                                             |
+------------------+----------------------------------------+
| database, search | tabs                                   |
| table list       | SqlEditor                              |
|                  | Run, Stop, Ctrl+Enter          History |
|                  | DataGrid (results)                     |
|                  | StatusBar                              |
+------------------+----------------------------------------+
```

**Regions**

1. **ConnectionBar**, **table sidebar** and **tabs** (`Query 1` active).
2. **SqlEditor:** line numbers, keywords in bold, at least 144 px high.
3. **Toolbar** (Button, QueryHistoryMenu): `Run` (primary), `Stop` (disabled while idle), the muted hint `Ctrl+Enter`, and `History` on the right.
4. **DataGrid** with the results, the same grid as screen 2, limited to 1,000 rows.
5. **StatusBar:** `4 rows` and `118 ms`.

**Behaviour**

- `Ctrl+Enter` runs the query.
- `Run` and `Stop` never move.
- While a query runs, `Run` is disabled, `Stop` is enabled and the elapsed time is shown: `Running for 6.2 s`.
- In read-only mode a statement that changes data is not run. An Alert explains this:
  - Title: `This connection is read only`
  - Text: `The UPDATE was not run. Turn on edit mode to review its effect first.`
  - Button: `Turn on edit mode`

**States**

- **Empty:** the editor shows a short hint and the result area is empty.
- **Loading:** the running state above.
- **Error:** an explanation in the chosen language appears in the result area, followed by the database's own message. The SQL text stays.
- **Truncated:** the StatusBar says that only the first 1,000 rows are shown.

### Screen 4a: Review a single-row change

**Purpose:** confirm a small grid edit. Friction is light because the effect is small and can be undone.

The review is a compact panel (`ReviewPanel`) **below the grid**, on the table tab. It does not open its own tab. The ConnectionBar shows edit mode.

```
+------------------+----------------------------------------+
| table list       | tabs, filters                          |
|                  | DataGrid                               |
|                  | ReviewPanel                            |
|                  | StatusBar                              |
+------------------+----------------------------------------+
```

**Content**

1. **Title and note:** `Change 1 row in orders` and `Nothing has been changed yet, and no rows are locked while you review.`
2. **`What changes`** (ChangeTable): columns `id`, `column`, `now`, `after`. Sample row: `48210`, `status`, `pending` (muted, struck through), `shipped` (semibold).
3. **`SQL`** (code block, monospace): the statement, with the old value in its condition so another person's change is not overwritten.

   ```sql
   update orders set status = 'shipped'
   where id = 48210 and status = 'pending';
   ```
4. **`Before you apply`** (list):
   - `If someone else has changed this value, nothing is saved and you see the latest one.`
   - `You can undo this change afterwards, unless the row has changed again.`
5. **Decision** (Button): `Change 1 row` (primary). The button names the effect. The mockup also has `Discard` and `Back to editing`.

**States**

- **Empty:** not applicable; the panel appears only when there is a change to review.
- **Loading:** see [Open questions](#9-open-questions).
- **Changed by someone else:** nothing is saved. The value when opened, the latest value and the user's value are shown together.
- **Error:** see [Open questions](#9-open-questions).

### Screen 4b: Review a large or dangerous change

**Purpose:** confirm a large or dangerous change. The layout follows 4a, with more friction. The example is an `UPDATE` without `WHERE` from the SQL editor.

```
+------------------+----------------------------------------+
| table list       | tabs: orders, Query 1, Review change   |
|                  | title, note                            |
|                  | warning                                |
|                  | sample of changes                      |
|                  | SQL                                    |
|                  | Before you apply                       |
|                  | name confirmation                      |
|                  | Discard      Back to editing, Change   |
+------------------+----------------------------------------+
```

**Regions**

1. **ConnectionBar** (edit mode), **table sidebar**, **tabs** with `Review change` active.
2. **Title and note:** `Change every row in orders` and `Nothing has been changed yet, and no rows are locked while you review.`
3. **Warning** (Alert, red border and title): `This UPDATE has no WHERE` and `It changes all 100,000 rows in the table, counted just now.`
4. **`Sample of what changes`** (ChangeTable): a few rows with the columns of 4a, then `3 of 100,000 rows`.
5. **`SQL`:** `update orders set status = 'archived';`
6. **`Before you apply`:**
   - `If the number of rows differs from the number you approved, everything is rolled back.`
   - `Changes from the SQL editor cannot be undone here.`
7. **Confirmation** (Field, Input, 256 px wide): `Type orders to confirm`, with the table name in monospace.
8. **Actions:** `Discard` on the left; `Back to editing` and `Change 100,000 rows` (red) on the right. The last button stays disabled until the typed name matches.

**States**

- **Empty:** not applicable.
- **Loading:** see [Open questions](#9-open-questions).
- **Count mismatch:** everything is rolled back.
- **Changed by someone else:** the save is refused. The value when opened, the latest value and the user's value are shown together.
- **`DROP`, `TRUNCATE`, `ALTER`:** the user types the object name, and no undo is promised.
- **MySQL table without transactions:** warn that changes are permanent immediately, and do not show the rollback guarantee.

## 5. Safety behaviour in the UI

| Situation | Behaviour |
| --- | --- |
| Production connection opened | Read-only by default. Transaction control statements typed by the user are refused. |
| Edit mode turned on | Lasts 15 minutes, then turns off by itself. The remaining time is always visible in the ConnectionBar. |
| `INSERT`, `UPDATE`, `DELETE` | Show the SQL and the number of affected rows, then wait for the user's decision. |
| `UPDATE` or `DELETE` without `WHERE` | The user types the table name. |
| `DROP`, `TRUNCATE`, `ALTER` | The user types the object name. No undo is promised. |
| MySQL table without transactions | Warn that changes are permanent immediately. |
| Table without a primary or unique key | The grid is read-only. |
| Row changed by someone else | Refuse the save or the undo and show the latest value. |
| SSH fingerprint changed | Block the connection. There is no way to continue. |

**Counting affected rows.** The number is counted exactly, without locking rows. The change is committed only if the number of affected rows matches the count the user approved; otherwise it is rolled back. No transaction stays open while the user decides. Never use an estimate here.

**Undo** exists only for grid edits. Do not offer or promise it anywhere else.

## 6. Keyboard

| Key | Action |
| --- | --- |
| `Ctrl+K` | Jump to a table |
| `Ctrl+Enter` | Run the query |
| `Enter` on a saved connection | Open it |

## 7. Languages

The application ships in English (the default) and Indonesian. Both languages are complete from Stage 1 on. The library is `use-intl`.

- No UI text is written directly in a component; all of it comes from translation files. This includes placeholders, errors, empty states and dialog text.
- On first launch the application follows the Windows language: Indonesian if Windows is in Indonesian, otherwise English. The user can switch at any time without a restart, and the choice is kept.
- The language selector shows each language in its own name: `English` and `Bahasa Indonesia`.
- **Not translated:** SQL, database, table and column names, cell values, and the database's own error messages. An error shows an explanation in the chosen language, followed by the original database message.
- **Numbers:** counts and durations in the interface follow the language, for example `100,000` in English and `100.000` in Indonesian. Values inside grid cells are shown exactly as the database returns them.
- Indonesian text is often longer than English. Buttons and labels must fit both without being cut off.
- `npm run check` fails if a text is missing or empty in one of the languages, or if its placeholders differ.

## 8. Checking a screen

Check every screen with screenshots:

- light and dark themes;
- Windows scaling at 100%, 125% and 150%;
- alignment of edges, icons and text;
- equal heights for controls in the same row, and 28 px grid rows;
- English and Indonesian;
- both interface fonts, and the smallest and largest data font size.

## 9. Open questions

**Environments and safety**

1. How do Local and Staging connections behave? The mockup shows Production only.
2. Does turning on edit mode need a confirmation? What happens to a pending review when the 15 minutes end?
3. Where is the line between a single-row change (panel) and a large or dangerous change (tab)? This includes changes to several rows, and single-row changes from the SQL editor.
4. Screens 2 and 3 show `Turn on edit mode`, but edit mode arrives in Stage 3. What does Stage 2 show?
5. How is undo offered, for how long, and with what wording? Can a grid edit on a table without transactions be undone?

**Missing design**

6. SQL syntax colours. The theme has none, so the mockup only bolds keywords.
7. UI copy for empty, loading and error states, a successful `Test connection`, the changed fingerprint block, the read-only table reason, truncated results, a count mismatch, a row changed by someone else, and the MySQL warning.
8. Loading and error states of the review (counting, applying, failure), and the error state of the table grid.
9. `ReviewPanel` layout and height, and whether it keeps `Discard` and `Back to editing`.
10. How a cell is edited, and how rows are added or deleted in the grid.
11. Where a connection URL is pasted, which formats are accepted, and what happens to an invalid one.
12. What `Ctrl+K` opens.
13. Where the connection name is edited. The form has no field for it.
14. Whether `Delete` on a connection asks for confirmation.
15. CSV and SQL export are part of Stage 2, but no screen has a control for them.
16. The content of the `Structure` view, the `History` menu and the `Add filter` control.
17. Which components to use for the `Data` and `Structure` switch and the SQL code block. `RadioCards` and `QueryHistoryMenu` come from aoox and are not in the custom component list: copy them or rebuild them?

**Visual details**

18. The grid header is 40 px in the mockup, while rows are now 28 px. Which header height is right?
19. The mockup badges use 10 px text, which is not on the type scale.
20. `Stop` is red in the mockup while a query runs, but red is reserved for production and destructive actions. Is stopping a query destructive, or should the button be neutral?
21. Names for the amber theme tokens.
22. How dates outside grid cells are formatted in each language, and where the language selector goes in the Stage 2 screens.

**Settings**

23. Where the settings screen opens and how it is laid out. It holds at least the language and font settings.
24. Whether Electron can list the installed Windows fonts without a native module. This has not been tested.

**Gaps in the rules**

25. A table with a unique key but no primary key: the safety rules allow editing it (only tables with neither key are read-only), but the mockup note limits tables without a primary key to the first 1,000 rows and calls them not editable. Which applies?
26. The other options of `Encryption (TLS)` and `Connect through`, and whether SSH supports sign-in other than a key file.
