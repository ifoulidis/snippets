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
