<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { buildSrcdoc, playgroundUrl, rewriteImports, transpile } from '../lib/sandbox';

	type Line = { level: string; text: string };

	let { code: initial = '', autorun = false, rows = 0 }: { code?: string; autorun?: boolean; rows?: number } =
		$props();

	// svelte-ignore state_referenced_locally
	let code = $state(initial);
	let lines = $state<Line[]>([]);
	let status = $state<'idle' | 'running' | 'done'>('idle');
	let frameHost: HTMLDivElement;
	let frame: HTMLIFrameElement | null = null;
	let runId = '';

	const textRows = $derived(rows || Math.min(Math.max(code.split('\n').length + 1, 6), 30));

	function onMessage(e: MessageEvent) {
		if (!frame || e.source !== frame.contentWindow || e.data?.__sandbox !== runId) return;
		if (e.data.level === 'done') status = 'done';
		else if (e.data.level === 'fatal') {
			// Uncaught error: the module stopped, so the run is over.
			lines.push({ level: 'error', text: e.data.text });
			status = 'done';
		} else lines.push({ level: e.data.level, text: e.data.text });
	}

	function stop() {
		frame?.remove();
		frame = null;
		if (status === 'running') status = 'idle';
	}

	async function run() {
		stop();
		lines = [];
		status = 'running';
		let js: string;
		try {
			js = rewriteImports(await transpile(code));
		} catch (err) {
			lines = [{ level: 'error', text: `Compile error: ${(err as Error).message}` }];
			status = 'idle';
			return;
		}
		runId = Math.random().toString(36).slice(2);
		frame = document.createElement('iframe');
		frame.sandbox.add('allow-scripts'); // no same-origin: code can't touch this page
		frame.style.display = 'none';
		frame.srcdoc = buildSrcdoc(js, runId);
		frameHost.append(frame);
	}

	function onKeydown(e: KeyboardEvent) {
		const ta = e.currentTarget as HTMLTextAreaElement;
		if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			run();
		} else if (e.key === 'Tab' && !e.shiftKey) {
			e.preventDefault();
			const { selectionStart: s, selectionEnd: end } = ta;
			code = code.slice(0, s) + '  ' + code.slice(end);
			requestAnimationFrame(() => ta.setSelectionRange(s + 2, s + 2));
		}
	}

	onMount(() => {
		window.addEventListener('message', onMessage);
		if (autorun) run();
		return () => window.removeEventListener('message', onMessage);
	});
	onDestroy(stop);

	const levelClass: Record<string, string> = {
		error: 'text-red-400',
		warn: 'text-amber-400',
	};
</script>

<div class="not-content sandbox my-4 overflow-hidden rounded-md border border-(--sl-color-gray-5)">
	<textarea
		bind:value={code}
		onkeydown={onKeydown}
		rows={textRows}
		spellcheck="false"
		aria-label="TypeScript code"
		class="block w-full resize-y border-0 bg-(--sl-color-gray-7,var(--sl-color-black)) p-3 font-mono text-sm leading-relaxed text-(--sl-color-white) focus:outline-none"
	></textarea>
	<div class="flex flex-wrap items-center gap-2 border-t border-(--sl-color-gray-5) px-3 py-2 text-sm">
		<button
			type="button"
			onclick={run}
			class="cursor-pointer rounded bg-(--sl-color-accent) px-3 py-1 font-semibold text-(--sl-color-black)"
		>
			▶ Run
		</button>
		{#if status === 'running'}
			<button type="button" onclick={stop} class="cursor-pointer rounded border border-(--sl-color-gray-5) px-3 py-1">
				Stop
			</button>
		{/if}
		<button
			type="button"
			onclick={() => (lines = [])}
			class="cursor-pointer rounded border border-(--sl-color-gray-5) px-3 py-1 text-(--sl-color-gray-2)"
		>
			Clear
		</button>
		<a href={playgroundUrl(code)} target="_blank" rel="noopener" class="ml-auto text-(--sl-color-gray-2)">
			Open in TS Playground ↗
		</a>
		<span class="w-full text-xs text-(--sl-color-gray-3)">
			Types are stripped, not checked. Use the Playground for type errors. Ctrl/⌘+Enter runs. npm imports load from esm.sh.
		</span>
	</div>
	<div bind:this={frameHost} hidden></div>
	{#if lines.length || status !== 'idle'}
		<pre
			class="m-0 max-h-80 overflow-auto border-t border-(--sl-color-gray-5) p-3 font-mono text-sm whitespace-pre-wrap">{#each lines as l, i (i)}<div
					class={levelClass[l.level] ?? 'text-(--sl-color-gray-2)'}>{l.text}</div>{/each}{#if status === 'running'}<div
					class="text-(--sl-color-gray-3)">running…</div>{:else if status === 'done' && !lines.length}<div
					class="text-(--sl-color-gray-3)">(no output)</div>{/if}</pre>
	{/if}
</div>
