# Agent Notes for Mission Control

This file is for automated coding agents working in this repo. Follow it closely.

## Project Overview

- Framework: TanStack Start + TanStack Router (file-based routes in `src/routes`).
- UI: shadcn/ui components (New York style) + Tailwind CSS v4.
- Build tool: Vite (ESM, `type: module`).
- Language: TypeScript everywhere.
- Path alias: `@/*` -> `src/*`.

## Commands

### Install

```bash
pnpm install
```

### Dev Server

```bash
pnpm dev
```

### Build + Preview

```bash
pnpm build
pnpm preview
```

### Lint + Format

```bash
pnpm lint
pnpm format
pnpm check
```

### Tests (Vitest)

```bash
pnpm test
```

Run a single test file:

```bash
pnpm test -- src/path/to/test-file.test.ts
```

Run a single test by name:

```bash
pnpm test -- -t "test name"
```

Notes:

- The `test` script runs `vitest run` (non-watch).
- Use `--` to pass args through `pnpm`.

## Routing

- Routes are files in `src/routes`.
- Root layout lives in `src/routes/__root.tsx`.
- Route tree is generated in `src/routeTree.gen.ts`.
- Use `Link` from `@tanstack/react-router` for navigation.
- Use `useRouterState` for active route/pathname checks.

## Code Style and Conventions

### Formatting (Prettier)

- `semi: false`
- `singleQuote: true`
- `trailingComma: all`

### Imports

- Keep value imports before type-only imports.
- Use `import type { ... }` for types; do not inline `type` in value imports.
- Keep module ordering consistent; lint enforces `import/order`.
- Prefer `node:` protocol for Node built-ins (e.g. `node:url`).
- Use `@/` alias for app-local imports.

### Types

- Use TypeScript everywhere (no JS for app code).
- Prefer `Array<T>` over `T[]` (lint rule).
- Type props and exported functions.
- Use `type` aliases for structured props or config objects.

### Naming

- Components: `PascalCase` (e.g., `AppSidebar`).
- Hooks: `useX` (e.g., `useSidebar`).
- Files: `kebab-case` for routes, `kebab-case` or `camelCase` for utils.
- Constants: `SCREAMING_SNAKE_CASE` when global/static.

### React + UI

- Prefer shadcn/ui components over custom primitives.
- Keep UI consistent with existing shadcn patterns (New York style).
- Keep layout structure: sidebar + inset main area.
- Use `SidebarProvider`, `SidebarInset`, and `SidebarTrigger` from `@/components/ui/sidebar`.

### Error Handling

- Avoid throwing in UI paths unless critical.
- Guard browser-only APIs with `typeof window !== 'undefined'`.
- Prefer safe access and short-circuiting over optional chains that lint flags as unnecessary.
- Wrap localStorage or DOM access in `try/catch` when needed (see `src/lib/theme.ts`).

### Theme

- Use `src/lib/theme.ts` for theme storage/apply logic.
- `ThemeInit` in `src/components/theme-init.tsx` applies stored theme on load.
- Theme values are strictly `'system' | 'light' | 'dark'`.

## Linting Rules Observed in This Repo

- Type-aware linting is enabled; config files are ignored for linting.
- `@typescript-eslint/array-type`: use `Array<T>`.
- `import/consistent-type-specifier-style`: use top-level `import type`.
- `import/order`: value imports before type-only; ordered by module groups.
- `node/prefer-node-protocol`: use `node:` for Node built-ins.

## shadcn/ui Usage

- Components live in `src/components/ui`.
- Use `pnpm shadcn add <component>` to add new components.
- Components include CSS variables and Tailwind tokens defined in `src/styles.css`.

## Files to Know

- `src/routes/__root.tsx`: Document shell and global wrappers.
- `src/routes/index.tsx`: Home route.
- `src/routes/settings.tsx`: Settings route with theme selector.
- `src/components/app-sidebar.tsx`: Sidebar composition.
- `src/lib/theme.ts`: Theme persistence.
- `src/styles.css`: Tailwind + CSS variables.

## Repo Notes

- This repo is ESM (`"type": "module"`).
- The app uses Vite and TanStack Start; do not add Next.js or CRA patterns.
- Avoid adding non-ASCII text unless the file already includes it.

## No Additional Rules Found

- No `.cursor/rules/` or `.cursorrules` present.
- No `.github/copilot-instructions.md` present.
