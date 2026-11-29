# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a CommonJS Node.js/Express application with a static browser UI. `server.js` wires Express and mounts `routes/`; route handlers call reusable business logic in `lib/`. `config.js` holds shop, GST, inventory, and coupon settings. The UI is in `public/` (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` is the local JSON store for products, customers, orders, settlements, and audit entries. `docs/architecture.svg` diagrams the main modules and order flow. There is currently no test directory.

## Build, Test, and Development Commands

- `npm start` — start the local server at the configured port (default `3000`).
- `npm test` — currently a placeholder that exits with “Error: no test specified”; it does not run tests.

Dependencies are declared in `package.json` and pinned by `package-lock.json`. Do not edit the lockfile manually; use the project’s package manager when dependency changes are approved.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: CommonJS `require`/`module.exports`, two-space indentation, semicolons, single-quoted strings, and `var` declarations. Use lowercase descriptive filenames such as `routes/orders.js`; name exported functions by their purpose (for example, `computeTotals`). Keep HTTP parsing and responses in `routes/`, and put reusable calculations or state changes in `lib/`. Keep the browser code in `public/`. No formatter or linter is configured.

## Testing Guidelines

No test framework or test files are present. For changes to order, stock, tax, coupon, or Khata behavior, add focused tests when introducing a test setup and cover both successful and rejected cases. Until then, document manual verification steps in the pull request; do not treat `npm test` as validation.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive subjects (for example, `support hsn gst slabs and coupon maxDiscount caps`); follow that pattern and describe the behavior changed. Pull requests should explain the user-visible effect, list verification performed, note any `data/db.json` or configuration impact, and include screenshots for UI changes. Call out risks to stock, ledger, and invoice calculations.

## Security & Data Handling

Avoid committing real credentials or customer data. Treat `config.js` and `data/db.json` as sensitive: configuration includes an admin key, while the JSON file contains business and customer records. Preserve existing data when making local changes.
