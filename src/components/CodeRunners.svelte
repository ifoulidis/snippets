<script lang="ts">
	// Adds a "Run" button to every TS/JS code block on the page. Clicking it opens
	// an editable sandbox under the block, prefilled with that block's code.
	import { mount, unmount } from 'svelte';
	import Sandbox from './Sandbox.svelte';

	const RUNNABLE = new Set(['ts', 'typescript', 'js', 'javascript', 'mts', 'mjs']);

	$effect(() => {
		const cleanups: (() => void)[] = [];
		for (const block of document.querySelectorAll<HTMLElement>('.sl-markdown-content .expressive-code')) {
			const lang = block.querySelector('pre')?.dataset.language ?? '';
			const copyBtn = block.querySelector<HTMLButtonElement>('.copy button[data-code]');
			if (!RUNNABLE.has(lang) || !copyBtn) continue;
			// Expressive Code stores the raw code with U+007F as the line separator.
			const code = copyBtn.dataset.code!.replace(/\u007f/g, '\n');

			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'run-snippet';
			btn.textContent = '▶ Run';
			block.after(btn);

			let host: HTMLDivElement | null = null;
			let instance: Record<string, unknown> | null = null;
			const close = () => {
				if (instance) unmount(instance);
				host?.remove();
				host = instance = null;
				btn.textContent = '▶ Run';
			};
			btn.addEventListener('click', () => {
				if (host) return close();
				host = document.createElement('div');
				btn.after(host);
				instance = mount(Sandbox, { target: host, props: { code, autorun: true } });
				btn.textContent = '✕ Close sandbox';
			});
			cleanups.push(() => {
				close();
				btn.remove();
			});
		}
		return () => cleanups.forEach((c) => c());
	});
</script>
