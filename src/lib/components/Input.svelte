<script lang="ts">
	let {
		id,
		label,
		name,
		type = 'text',
		value = $bindable(''),
		placeholder = '',
		required = false,
		autocomplete,
		error
	}: {
		id: string;
		label: string;
		name: string;
		type?: string;
		value?: string;
		placeholder?: string;
		required?: boolean;
		autocomplete?: import('svelte/elements').HTMLInputAttributes['autocomplete'];
		error?: string;
	} = $props();
</script>

<div class="flex flex-col gap-1.5">
	<label for={id} class="text-xs font-medium text-zinc-300">
		{label}
		{#if required}
			<span class="text-rose-400" aria-hidden="true">*</span>
		{/if}
	</label>
	<input
		{id}
		{name}
		{type}
		bind:value
		{placeholder}
		{required}
		{autocomplete}
		aria-describedby={error ? `${id}-error` : undefined}
		aria-invalid={error ? 'true' : undefined}
		class="rounded-md border bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50 {error
			? 'border-rose-500/60 focus:ring-rose-500/40'
			: 'border-zinc-700 hover:border-zinc-600 focus:border-emerald-500/60'}"
	/>
	{#if error}
		<p id="{id}-error" class="text-xs text-rose-400" role="alert">{error}</p>
	{/if}
</div>
