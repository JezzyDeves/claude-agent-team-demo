<script lang="ts">
	import type { KeypairSummary } from '$lib/types';
	import { enhance } from '$app/forms';
	import CopyButton from './CopyButton.svelte';
	import IconDownload from './icons/IconDownload.svelte';
	import IconTrash from './icons/IconTrash.svelte';

	let { keypair }: { keypair: KeypairSummary } = $props();

	// Show first and last lines of PEM (header/footer) as a preview
	const pemLines = $derived(keypair.publicKey.trim().split('\n'));
	const pemPreview = $derived([pemLines[0], '...', pemLines[pemLines.length - 1]].join('\n'));

	const formattedDate = $derived(
		new Intl.DateTimeFormat('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		}).format(new Date(keypair.createdAt))
	);

	let deleting = $state(false);

	function confirmDelete() {
		return confirm(`Delete keypair "${keypair.name}"? This cannot be undone.`);
	}
</script>

<div
	class="group flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition-colors hover:border-zinc-700"
>
	<!-- Header row -->
	<div class="flex items-start justify-between gap-3">
		<div class="min-w-0">
			<h3 class="truncate text-sm font-semibold text-zinc-100">{keypair.name}</h3>
			<p class="mt-0.5 font-mono text-xs text-zinc-500">
				{keypair.bits}-bit RSA &middot; {formattedDate}
			</p>
		</div>
		<span
			class="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs text-emerald-400"
		>
			{keypair.bits}
		</span>
	</div>

	<!-- PEM preview -->
	<div class="rounded-md border border-zinc-800 bg-zinc-950/80 p-3">
		<pre class="overflow-hidden font-mono text-[11px] leading-relaxed text-zinc-500 whitespace-pre">{pemPreview}</pre>
	</div>

	<!-- Actions -->
	<div class="flex flex-wrap items-center gap-2">
		<CopyButton text={keypair.publicKey} label="Copy public key" />

		<a
			href="/keys/{keypair.id}?part=public"
			download="{keypair.name}-public.pem"
			class="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
		>
			<IconDownload size={12} />
			Public .pem
		</a>

		<a
			href="/keys/{keypair.id}?part=private"
			download="{keypair.name}-private.pem"
			onclick={(e) => {
				if (!confirm(`Download private key for "${keypair.name}"? Keep this file secure.`)) {
					e.preventDefault();
				}
			}}
			class="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
		>
			<IconDownload size={12} />
			Private .pem
		</a>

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
				<input type="hidden" name="id" value={keypair.id} />
				<button
					type="submit"
					disabled={deleting}
					onclick={(e) => {
						if (!confirmDelete()) e.preventDefault();
					}}
					class="inline-flex items-center gap-1 rounded-md border border-transparent px-2.5 py-1 text-xs font-medium text-zinc-500 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 disabled:pointer-events-none disabled:opacity-40"
					aria-label="Delete keypair {keypair.name}"
				>
					<IconTrash size={12} />
					{deleting ? 'Deleting…' : 'Delete'}
				</button>
			</form>
		</div>
	</div>
</div>
