<script lang="ts">
	let {
		id,
		label,
		name,
		value = $bindable(''),
		placeholder = '',
		required = false,
		rows = 4,
		mono = false,
		error
	}: {
		id: string;
		label: string;
		name: string;
		value?: string;
		placeholder?: string;
		required?: boolean;
		rows?: number;
		mono?: boolean;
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
	<textarea
		{id}
		{name}
		bind:value
		{placeholder}
		{required}
		{rows}
		aria-describedby={error ? `${id}-error` : undefined}
		aria-invalid={error ? 'true' : undefined}
		class="rounded-md border bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 transition-colors resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 {mono
			? 'font-mono text-xs'
			: ''} {error
			? 'border-rose-500/60 focus:ring-rose-500/40'
			: 'border-zinc-700 hover:border-zinc-600 focus:border-emerald-500/60'}"
	></textarea>
	{#if error}
		<p id="{id}-error" class="text-xs text-rose-400" role="alert">{error}</p>
	{/if}
</div>
