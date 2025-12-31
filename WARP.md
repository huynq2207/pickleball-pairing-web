# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Tooling and Commands

This is a React + TypeScript single-page application built with Vite.

- Install dependencies (npm is implied by `package-lock.json`):
  - `npm install`
- Run the development server (hot reload via Vite):
  - `npm run dev`
- Create a production build (type-check + bundle):
  - `npm run build`
  - This runs `tsc -b` against the root `tsconfig.json`, then `vite build` using `vite.config.ts`.
- Preview the production build locally:
  - `npm run preview`
- Lint the project (ESLint flat config in `eslint.config.js`):
  - `npm run lint`
  - To lint a single file, you can also run `npx eslint src/App.tsx` or any other path.

### Tests

There is currently **no test runner configured**:
- There are no Jest/Vitest configs and no `test`-related scripts in `package.json`.
- If you add a test setup later, prefer wiring it through `package.json` scripts (for example, `npm test` and `npm test -- --runTestsByPath <file>` or the Vitest equivalent) so future agents can rely on those commands.

## Project Structure and Architecture

High-level layout (only non-obvious parts):

- **Entry HTML**: `index.html`
  - Provides the root DOM element (`<div id="root">`) that the React app mounts into.
- **Client entrypoint**: `src/main.tsx`
  - Imports global styles from `src/index.css`.
  - Creates the React root (`createRoot`) and renders the app inside React `StrictMode`.
  - This is the correct place to wire global providers (routing, state management, query clients, etc.).
- **Root UI composition**: `src/App.tsx`
  - Currently contains the default Vite + React counter example.
  - As the app grows, this should evolve into the main top-level layout and routing shell; keep it focused on composition and high-level UI structure rather than low-level logic.
- **Styling and assets**:
  - `src/index.css` holds global styles applied from the app entrypoint.
  - `src/App.css` styles the root app component.
  - `src/assets/` contains static assets (for example, logo SVGs) imported directly into components.

## Build and Tooling Configuration

- **Vite configuration**: `vite.config.ts`
  - Uses `@vitejs/plugin-react` as the only plugin.
  - If you need aliases, dev server proxies, or build-time optimizations, extend this `defineConfig` call.
- **TypeScript configuration**:
  - Root `tsconfig.json` is a project reference configuration pointing at:
    - `tsconfig.app.json` – app/browser config (strict mode, React JSX, bundler module resolution, `noEmit` build mode, DOM libs, etc.).
    - `tsconfig.node.json` – Node/tooling config (used by Vite and other Node-based tooling).
  - The `build` script uses `tsc -b` with this referenced setup, so keep new TypeScript entrypoints covered by the appropriate `tsconfig.*.json`.
- **ESLint configuration**: `eslint.config.js`
  - Flat-config setup composed from:
    - `@eslint/js` recommended rules.
    - `typescript-eslint` recommended rules.
    - `eslint-plugin-react-hooks` recommended rules.
    - `eslint-plugin-react-refresh` Vite-specific rules.
  - Ignores `dist` globally via `globalIgnores(['dist'])`.
  - All TypeScript/React linting behavior should be adjusted here rather than via legacy `.eslintrc` files.

## Notes for Future Agents

- This repository currently matches the standard Vite React + TypeScript template with minimal customization.
- When adding significant new features (routing, state management, API layer, etc.), prefer organizing code under `src/` into feature- or domain-oriented modules so that future agents can quickly locate related components and logic.
- If you introduce project-level rules for AI/code assistants (for example, additional MD files similar to this one), surface any important behavioral constraints here as well so they are easy to discover.