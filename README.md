# Snippets

Personal snippet library. **Astro + Starlight** (docs template) · **Svelte** components · **Tailwind v4** · **Keystatic** CMS · **TypeScript**.

> Keystatic has no SvelteKit integration (Astro, Next.js and Remix only), so this is Astro with Svelte islands.
> Every interactive piece of UI here is Svelte.

## Day to day

```sh
pnpm install
pnpm dev                     # http://localhost:4321
```

Add a snippet in whichever way is closest to hand:

- **Editor:** <http://localhost:4321/keystatic> → *Snippets* → *Add*. In dev it writes files straight to disk; commit as usual.
- **CLI:** `pnpm new "Debounce a function" ts,utility` creates the file and prints its path.
- **By hand:** drop an `.mdx` file into `src/content/docs/snippets/`.

A snippet is just this:

```mdx
---
title: Debounce a function
description: What it does and when you'd want it. Phrase it the way you'll search for it.
tags: [typescript, utility]
runnable: true   # optional: adds a Run button to ts/js blocks (default false)
---

```ts
// code
```
```

The **description** is what makes things findable later, by the browse filter, by Pagefind (Ctrl/⌘+K) and by Claude. Spend ten seconds on it.

## Features

- **One page per snippet** at `/snippets/<slug>/`. The home page is a Svelte browser with a text filter and tag chips.
- **Copy button** on every code block (Starlight's Expressive Code).
- **Run button** under `ts`/`js` blocks on snippets marked `runnable: true` (off by default, so it only shows where the code actually does something). It opens an editable sandbox that strips types (Sucrase) and runs the code in a sandboxed iframe with console output. Bare npm imports (`import { z } from 'zod'`) load from esm.sh. Types are *not* checked; "Open in TS Playground" hands the code to the official playground for that. There's also a scratch pad at `/sandbox`.
- **Full-text search** across everything (Pagefind, built at `pnpm build`).

## Editing online (Keystatic GitHub mode)

Locally, Keystatic always uses `local` storage. On the deployed site it switches to `github` storage when `PUBLIC_KEYSTATIC_GITHUB_REPO` is set, and saving in `/keystatic` then commits to the repo, which triggers a redeploy.

1. Push this repo to GitHub.
2. Locally, set `PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo` in `.env`, then run `pnpm build && pnpm preview` and open `/keystatic`. Keystatic walks you through creating a GitHub App and writes the `KEYSTATIC_*` secrets into `.env`. (See `.env.example`.)
3. In Netlify: *Add new site → Import from GitHub* → pick this repo (build settings come from `netlify.toml`). Under *Site configuration → Environment variables*, add the same `PUBLIC_KEYSTATIC_GITHUB_REPO` and `KEYSTATIC_*` values.
4. In the GitHub App's settings, add `https://<your-site>.netlify.app/api/keystatic/github/oauth/callback` as a callback URL.

Content pages are static; only `/keystatic` and `/api/keystatic` run as a Netlify Function (`@astrojs/netlify` adapter).

## Layout

```
src/content/docs/snippets/*.mdx      the snippets (only thing you usually touch)
keystatic.config.ts                  editor fields (keep in sync with src/content.config.ts)
src/content.config.ts                frontmatter schema (Starlight + tags)
src/pages/index.astro                browse page → components/SnippetBrowser.svelte
src/pages/sandbox.astro              scratch sandbox → components/Sandbox.svelte
src/components/CodeRunners.svelte    adds Run buttons to code blocks
src/components/overrides/            Starlight component overrides
src/lib/sandbox.ts                   transpile / iframe / playground helpers
```
