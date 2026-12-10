// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react'; // required by the Keystatic admin UI only
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	// Pages are prerendered (static). Only Keystatic's /keystatic admin + API
	// routes run on the server, which is why an adapter is needed. Swap `node`
	// for @astrojs/vercel, @astrojs/netlify or @astrojs/cloudflare to match your host.
	adapter: node({ mode: 'standalone' }),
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
