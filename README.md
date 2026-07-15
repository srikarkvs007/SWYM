# SWYM — Luxe Storefront Wishlist App

> **Save What You Mean.** A sleek, browser-based storefront that lets you browse products, curate multiple wishlists, and merge them together — all without a backend.

🔗 **Live Demo:** [srikarkvs007.github.io/SWYM](https://srikarkvs007.github.io/SWYM)

---

## Overview

SWYM is a front-end-only wishlist management application built with **React 19**, **TypeScript**, and **Vite**. It simulates a luxury e-commerce storefront with full wishlist CRUD and a unique **wishlist merge** feature — great for demoing collaborative or multi-list shopping flows.

All data persists in the browser's **localStorage**, so selections survive page refreshes without any server or database.

---

## Features

| Feature | Description |
|---|---|
| 🛍️ **Product Storefront** | Browse a curated catalog of workspace essentials, filterable by category |
| ❤️ **Wishlist Management** | Create, rename, and delete multiple named wishlists |
| ➕ **Add to Wishlist** | Add any product to your active wishlist with quantity tracking |
| 🔀 **Merge Wishlists** | Combine two wishlists into a new merged list (duplicate items are aggregated) |
| 💾 **Persistent State** | All wishlists stored in `localStorage` — survive page reloads |
| ⚡ **Demo Data Seeder** | One-click button to populate two sample wishlists for testing |
| 🔔 **Toast Notifications** | Lightweight in-app feedback for actions like merging or seeding |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript 6](https://www.typescriptlang.org/) |
| **Bundler** | [Vite 8](https://vitejs.dev/) |
| **Styling** | Vanilla CSS (custom design system in `src/index.css`) |
| **Linter** | [Oxlint](https://oxc.rs/docs/guide/usage/linter) |
| **Deployment** | [GitHub Pages](https://pages.github.com/) via `gh-pages` |

---

## Project Structure

```
SWYM/
├── public/                     # Static assets
├── src/
│   ├── components/
│   │   ├── MergePanel.tsx      # UI for merging two wishlists
│   │   ├── ProductGrid.tsx     # Storefront product listing & add-to-wishlist
│   │   └── WishlistViewer.tsx  # View, edit, and manage wishlists
│   ├── hooks/
│   │   └── useWishlists.ts     # Core state logic (CRUD + merge + localStorage)
│   ├── utils/                  # Shared utility helpers
│   ├── App.tsx                 # Root component — tabs, header, layout
│   ├── mockData.ts             # Demo product & wishlist seed data
│   ├── types.ts                # Shared TypeScript interfaces
│   ├── index.css               # Global design system & component styles
│   └── main.tsx                # App entry point
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

### 1. Clone the repository

```bash
git clone https://github.com/srikarkvs007/SWYM.git
cd SWYM
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:5173** (or the next available port).

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server with HMR |
| `npm run build` | Type-check and build the production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint to check for code issues |
| `npm run deploy` | Build and deploy to GitHub Pages |

---

## Deployment

This app is configured for **GitHub Pages** deployment. The `homepage` field in `package.json` is set to the target URL.

To deploy a new version:

```bash
npm run deploy
```

This runs `npm run build` automatically (via the `predeploy` hook), then publishes the `dist/` folder to the `gh-pages` branch.

---

## Key Concepts

### Wishlist Merge

The merge feature (`MergePanel`) combines two selected wishlists into a new one:
- Items unique to either list are carried over as-is.
- Items present in **both** lists have their quantities **summed**.
- The original lists remain intact — the merge creates a new list.

### State & Persistence

All wishlist state is managed in the `useWishlists` custom hook and synced to `localStorage` on every change. This means the app works fully offline and survives browser refreshes.

---

## Development Notes

### Linting

Oxlint is used instead of ESLint for performance. The config lives in [`.oxlintrc.json`](.oxlintrc.json).

To enable stricter type-aware lint rules, install `oxlint-tsgolint` and update `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of available rules.

### React Compiler

The React Compiler is intentionally **not enabled** in this project due to its current impact on dev server and build performance. To opt in, follow the [React Compiler installation guide](https://react.dev/learn/react-compiler/installation).

---

## License

This project is private. All rights reserved.
