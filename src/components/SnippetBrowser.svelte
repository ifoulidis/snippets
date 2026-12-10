<script lang="ts">
	export type SnippetSummary = {
		href: string;
		title: string;
		description: string;
		tags: string[];
		updated: string | null;
	};

	let { snippets }: { snippets: SnippetSummary[] } = $props();

	let query = $state('');
	let activeTags = $state<string[]>([]);

	const allTags = $derived(
		[...new Set(snippets.flatMap((s) => s.tags))].sort((a, b) => a.localeCompare(b)),
	);

	const results = $derived.by(() => {
		const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
		return snippets.filter((s) => {
			if (!activeTags.every((t) => s.tags.includes(t))) return false;
			const hay = `${s.title} ${s.description} ${s.tags.join(' ')}`.toLowerCase();
			return terms.every((t) => hay.includes(t));
		});
	});

	function toggle(tag: string) {
		activeTags = activeTags.includes(tag) ? activeTags.filter((t) => t !== tag) : [...activeTags, tag];
	}
</script>

<div class="not-content flex flex-col gap-4">
	<input
		type="search"
		bind:value={query}
		placeholder="Filter by title, description or tag…"
		class="w-full rounded-md border border-(--sl-color-gray-5) bg-transparent px-3 py-2 text-base text-(--sl-color-white) placeholder:text-(--sl-color-gray-3) focus:border-(--sl-color-accent) focus:outline-none"
	/>

	{#if allTags.length}
		<div class="flex flex-wrap gap-2">
			{#each allTags as tag (tag)}
				<button
					type="button"
					onclick={() => toggle(tag)}
					class={[
						'cursor-pointer rounded-full border px-2.5 py-0.5 text-xs transition-colors',
						activeTags.includes(tag)
							? 'border-(--sl-color-accent) bg-(--sl-color-accent) text-(--sl-color-black)'
							: 'border-(--sl-color-gray-5) text-(--sl-color-gray-2) hover:border-(--sl-color-accent)',
					]}
				>
					{tag}
				</button>
			{/each}
		</div>
	{/if}

	<p class="text-sm text-(--sl-color-gray-3)">
		{results.length} of {snippets.length} snippets · <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> searches full text
	</p>

	<ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
		{#each results as s (s.href)}
			<li>
				<a
					href={s.href}
					class="flex h-full flex-col gap-1 rounded-lg border border-(--sl-color-gray-5) p-4 no-underline transition-colors hover:border-(--sl-color-accent)"
				>
					<span class="font-semibold text-(--sl-color-white)">{s.title}</span>
					{#if s.description}<span class="text-sm text-(--sl-color-gray-2)">{s.description}</span>{/if}
					{#if s.tags.length}
						<span class="mt-auto flex flex-wrap gap-1 pt-2">
							{#each s.tags as tag (tag)}
								<span class="rounded bg-(--sl-color-gray-6) px-1.5 py-0.5 text-xs text-(--sl-color-gray-2)">{tag}</span>
							{/each}
						</span>
					{/if}
				</a>
			</li>
		{:else}
			<li class="text-(--sl-color-gray-3)">Nothing matches.</li>
		{/each}
	</ul>
</div>
