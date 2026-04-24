<script lang="ts">
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
	type Size = 'sm' | 'md';

	let {
		variant = 'secondary',
		size = 'md',
		type = 'button',
		disabled = false,
		class: cls = '',
		onclick,
		children
	}: {
		variant?: Variant;
		size?: Size;
		type?: 'button' | 'submit' | 'reset';
		disabled?: boolean;
		class?: string;
		onclick?: (e: MouseEvent) => void;
		children?: Snippet;
	} = $props();

	const base =
		'inline-flex items-center gap-1.5 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 disabled:pointer-events-none disabled:opacity-40 cursor-pointer';

	const sizes: Record<Size, string> = {
		sm: 'px-2.5 py-1 text-xs',
		md: 'px-3.5 py-1.5 text-sm'
	};

	const variants: Record<Variant, string> = {
		primary: 'bg-emerald-600 text-white hover:bg-emerald-500 border border-emerald-500/30',
		secondary:
			'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600',
		ghost: 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 border border-transparent',
		danger: 'bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 border border-rose-500/30 hover:text-rose-300'
	};

	const classes = $derived(`${base} ${sizes[size]} ${variants[variant]} ${cls}`);
</script>

<button {type} {disabled} class={classes} {onclick}>
	{@render children?.()}
</button>
