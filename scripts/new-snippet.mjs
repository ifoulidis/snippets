#!/usr/bin/env node
// Usage: pnpm new "Debounce a function" [tag1,tag2]
// Creates src/content/docs/snippets/<slug>.mdx and prints the path.
import { existsSync, writeFileSync } from 'node:fs';

const [title, tags = ''] = process.argv.slice(2);
if (!title) {
	console.error('Usage: pnpm new "<title>" [comma,separated,tags]');
	process.exit(1);
}
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const path = `src/content/docs/snippets/${slug}.mdx`;
if (existsSync(path)) {
	console.error(`Already exists: ${path}`);
	process.exit(1);
}
const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
writeFileSync(
	path,
	`---
title: ${JSON.stringify(title)}
description: ""
tags:${tagList.length ? '\n' + tagList.map((t) => `  - ${t}`).join('\n') : ' []'}
---

\`\`\`ts

\`\`\`
`,
);
console.log(path);
