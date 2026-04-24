<script lang="ts">
	import IconCopy from './icons/IconCopy.svelte';
	import IconCheck from './icons/IconCheck.svelte';

	let {
		text,
		label = 'Copy',
		size = 'sm'
	}: {
		text: string;
		label?: string;
		size?: 'sm' | 'md';
	} = $props();

	let copied = $state(false);
	let timeout: ReturnType<typeof setTimeout> | null = null;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			if (timeout) clearTimeout(timeout);
			timeout = setTimeout(() => {
				copied = false;
			}, 1500);
		} catch {
			// clipboard API unavailable (non-secure context); silently ignore
		}
	}

	const sizeClasses = $derived(size === 'sm' ? 'px-2.5 py-1 text-xs gap-1' : 'px-3.5 py-1.5 text-sm gap-1.5');
</script>

<button
	type="button"
	onclick={copy}
	class="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-800 font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 {sizeClasses}"
	aria-label="{copied ? 'Copied' : label}"
>
	{#if copied}
		<IconCheck size={12} />
		<span>Copied!</span>
	{:else}
		<IconCopy size={12} />
		<span>{label}</span>
	{/if}
</button>
