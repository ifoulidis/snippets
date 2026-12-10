import { config, collection, fields } from '@keystatic/core';

// Local mode while developing (writes straight to files on disk).
// When deployed with PUBLIC_KEYSTATIC_GITHUB_REPO=owner/repo set, the admin UI
// commits to GitHub instead. See README → "Editing online".
const repo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}` | undefined;

export default config({
	storage: import.meta.env.DEV || !repo ? { kind: 'local' } : { kind: 'github', repo },
	ui: { brand: { name: 'Snippets' } },
	collections: {
		snippets: collection({
			label: 'Snippets',
			slugField: 'title',
			path: 'src/content/docs/snippets/*',
			format: { contentField: 'content' },
			entryLayout: 'content',
			columns: ['title', 'description'],
			schema: {
				title: fields.slug({ name: { label: 'Title' } }),
				description: fields.text({
					label: 'Description',
					description: 'What it does / when you would reach for it. Write it the way you would search for it later.',
					multiline: true,
				}),
				tags: fields.array(fields.text({ label: 'Tag' }), {
					label: 'Tags',
					itemLabel: (props) => props.value,
				}),
				runnable: fields.checkbox({
					label: 'Runnable',
					description: 'Show a Run button under the TS/JS code blocks. Only tick this if the code does something on its own in a browser.',
					defaultValue: false,
				}),
				content: fields.mdx({ label: 'Snippet' }),
			},
		}),
	},
});
