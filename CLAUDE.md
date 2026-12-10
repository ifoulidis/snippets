# Snippets repo

The owner's personal snippet library. Content lives in `src/content/docs/snippets/*.mdx`, one snippet per file. Each file has YAML frontmatter (`title`, `description`, `tags`) and then the code, usually in fenced blocks.

## Finding a snippet the owner half-remembers

They often describe a snippet vaguely ("that thing for retrying fetches", "the prisma generics trick"). Do it this way:

1. Skim every snippet's metadata in one go:
   `grep -H -A6 '^title:' src/content/docs/snippets/*.mdx`
   (or `head -n 12` each file). Titles, descriptions and tags are written to be searchable.
2. Match on *meaning*, not keywords. Think of synonyms, the problem it solves, the libraries involved and likely identifiers, then `grep -ril` for those across the snippet bodies as well.
3. Read the top candidates in full before answering. Give the file path and the URL path `/snippets/<filename-without-ext>/`.
4. If nothing matches, say so, and offer to write it as a new snippet.

## Adding or editing snippets

- New file: `src/content/docs/snippets/<kebab-slug>.mdx`. The slug is the URL. `title` is required.
- Always write a `description` that says what it does and when to use it, including words someone would search for. Add a few lowercase `tags` and reuse existing ones (`grep -h '^  - ' src/content/docs/snippets/*.mdx | sort | uniq -c`).
- Use language-tagged code fences. Set `runnable: true` only when the TS/JS can actually do something in a browser on its own (pure logic, `console.log` output, fetch from a public API). Leave it off for code that needs a framework, Node APIs, a database or app context, like Prisma or SvelteKit hooks. It adds a Run button to the page's `ts`/`js` blocks.
- Keep frontmatter compatible with Keystatic (`keystatic.config.ts`): only `title`, `description`, `tags` and `runnable` at the top level, unless both configs are updated together.

## Commands

`pnpm dev` · `pnpm build` (must pass) · `pnpm check` (types) · `pnpm new "<title>" tag1,tag2`
