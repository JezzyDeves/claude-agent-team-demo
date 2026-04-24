<script lang="ts">
	let {
		id,
		label,
		name,
		value = $bindable(''),
		required = false,
		error,
		options
	}: {
		id: string;
		label: string;
		name: string;
		value?: string;
		required?: boolean;
		error?: string;
		options: { value: string; label: string }[];
	} = $props();
</script>

<div class="flex flex-col gap-1.5">
	<label for={id} class="text-xs font-medium text-zinc-300">
		{label}
		{#if required}
			<span class="text-rose-400" aria-hidden="true">*</span>
		{/if}
	</label>
	<select
		{id}
		{name}
		bind:value
		{required}
		aria-describedby={error ? `${id}-error` : undefined}
		aria-invalid={error ? 'true' : undefined}
		class="rounded-md border bg-zinc-900 px-3 py-2 text-sm text-zinc-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50 {error
			? 'border-rose-500/60 focus:ring-rose-500/40'
			: 'border-zinc-700 hover:border-zinc-600 focus:border-emerald-500/60'}"
	>
		{#each options as opt (opt.value)}
			<option value={opt.value}>{opt.label}</option>
		{/each}
	</select>
	{#if error}
		<p id="{id}-error" class="text-xs text-rose-400" role="alert">{error}</p>
	{/if}
</div>
