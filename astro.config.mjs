// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react'; // required by the Keystatic admin UI only
import keystatic from '@keystatic/astro';
import netlify from '@astrojs/netlify';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	// Pages are prerendered (static). Only Keystatic's /keystatic admin + API
	// routes run on the server (as a Netlify Function), which is why an adapter is needed.
	adapter: netlify(),
	integrations: [
		starlight({
			title: 'Snippets',
			description: 'Personal snippet library.',
			customCss: ['./src/styles/global.css'],
			lastUpdated: true,
			// Code blocks styled like Docusaurus' defaults (Prism github / dracula).
			expressiveCode: {
				themes: ['dracula', 'github-light'],
				styleOverrides: {
					borderRadius: '0.4rem',
					borderWidth: '0px',
					codePaddingBlock: '1rem',
					uiFontFamily: 'var(--sl-font)',
					// Docusaurus-style grey panel in light mode (github-light is pure white).
					codeBackground: ({ theme }) => (theme.type === 'dark' ? '#282a36' : '#f6f8fa'),
					frames: {
						frameBoxShadowCssValue: '0 1px 2px 0 rgba(0, 0, 0, 0.1)',
						editorActiveTabIndicatorTopColor: 'transparent',
					},
				},
			},
			pagination: false,
			components: {
				MarkdownContent: './src/components/overrides/MarkdownContent.astro',
			},
			sidebar: [
				{ label: 'Browse', link: '/' },
				{ label: 'Sandbox', link: '/sandbox/' },
				{ label: 'All snippets', items: [{ autogenerate: { directory: 'snippets' } }] },
			],
		}),
		svelte(),
		react(),
		keystatic(),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
