<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		subtitle,
		icon,
		cta
	}: {
		title: string;
		subtitle: string;
		icon?: Snippet;
		cta?: Snippet;
	} = $props();
</script>

<div
	class="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 px-6 py-16 text-center"
>
	{#if icon}
		<div class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800/60 text-zinc-500">
			{@render icon()}
		</div>
	{/if}
	<h3 class="mb-1 text-sm font-medium text-zinc-300">{title}</h3>
	<p class="mb-5 max-w-xs text-sm text-zinc-500">{subtitle}</p>
	{#if cta}
		{@render cta()}
	{/if}
</div>
