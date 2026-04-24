<script lang="ts">
	import type { Contact } from '$lib/types';
	import { enhance } from '$app/forms';
	import CopyButton from './CopyButton.svelte';
	import IconEye from './icons/IconEye.svelte';
	import IconTrash from './icons/IconTrash.svelte';

	let { contact }: { contact: Contact } = $props();

	const formattedDate = $derived(
		new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		}).format(new Date(contact.createdAt))
	);

	let expanded = $state(false);
	let deleting = $state(false);

	function confirmDelete() {
		return confirm(`Delete contact "${contact.name}"? This cannot be undone.`);
	}

	const notesPreview = $derived(
		contact.notes.length > 80 ? contact.notes.slice(0, 80) + '…' : contact.notes
	);
</script>

<div
	class="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition-colors hover:border-zinc-700"
>
	<!-- Header -->
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<h3 class="truncate text-sm font-semibold text-zinc-100">{contact.name}</h3>
			<p class="mt-0.5 text-xs text-zinc-500">
				<a
					href="mailto:{contact.email}"
					class="text-zinc-400 transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded"
				>
					{contact.email}
				</a>
				&middot; {formattedDate}
			</p>
		</div>
	</div>

	<!-- Notes preview -->
	{#if contact.notes}
		<p class="text-xs leading-relaxed text-zinc-500">{notesPreview}</p>
	{/if}

	<!-- Expanded public key view -->
	{#if expanded}
		<div class="rounded-md border border-zinc-800 bg-zinc-950/80 p-3">
			<pre class="overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-400 whitespace-pre-wrap break-all">{contact.publicKey}</pre>
		</div>
	{/if}

	<!-- Actions -->
	<div class="flex flex-wrap items-center gap-2">
		<CopyButton text={contact.publicKey} label="Copy public key" />

		<button
			type="button"
			onclick={() => (expanded = !expanded)}
			class="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
			aria-expanded={expanded}
			aria-label="{expanded ? 'Hide' : 'View'} public key for {contact.name}"
		>
			<IconEye size={12} />
			{expanded ? 'Hide key' : 'View key'}
		</button>

		<div class="ml-auto">
			<form
				method="POST"
				action="?/delete"
				use:enhance={() => {
					deleting = true;
					return async ({ update }) => {
						await update();
						deleting = false;
					};
				}}
			>
				<input type="hidden" name="id" value={contact.id} />
				<button
					type="submit"
					disabled={deleting}
					onclick={(e) => {
						if (!confirmDelete()) e.preventDefault();
					}}
					class="inline-flex items-center gap-1 rounded-md border border-transparent px-2.5 py-1 text-xs font-medium text-zinc-500 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 disabled:pointer-events-none disabled:opacity-40"
					aria-label="Delete contact {contact.name}"
				>
					<IconTrash size={12} />
					{deleting ? 'Deleting…' : 'Delete'}
				</button>
			</form>
		</div>
	</div>
</div>
