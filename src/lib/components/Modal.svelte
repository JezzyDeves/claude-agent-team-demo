<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconX from './icons/IconX.svelte';

	let {
		open = $bindable(false),
		title,
		children
	}: {
		open?: boolean;
		title: string;
		children?: Snippet;
	} = $props();

	function close() {
		open = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') close();
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) close();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
		onclick={handleBackdropClick}
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-labelledby="modal-title"
	>
		<div
			class="relative w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/50"
		>
			<div class="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
				<h2 id="modal-title" class="text-sm font-semibold text-zinc-100">{title}</h2>
				<button
					type="button"
					onclick={close}
					class="rounded-md p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
					aria-label="Close modal"
				>
					<IconX size={16} />
				</button>
			</div>
			<div class="px-6 py-5">
				{@render children?.()}
			</div>
		</div>
	</div>
{/if}
