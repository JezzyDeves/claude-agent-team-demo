<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { page } from '$app/state';
	import IconKey from '$lib/components/icons/IconKey.svelte';
	import IconUsers from '$lib/components/icons/IconUsers.svelte';

	let { children } = $props();

	const nav = [
		{ href: '/keys', label: 'My Keys', icon: IconKey },
		{ href: '/contacts', label: 'Contacts', icon: IconUsers }
	];

	function isActive(href: string): boolean {
		return page.url.pathname === href || page.url.pathname.startsWith(href + '/');
	}

	let mobileMenuOpen = $state(false);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>KeyRing</title>
</svelte:head>

<div class="flex min-h-screen bg-zinc-950 text-zinc-200">
	<!-- Desktop sidebar -->
	<aside
		class="hidden md:flex w-60 shrink-0 flex-col border-r border-zinc-800/60 bg-zinc-950 px-3 py-6"
	>
		<!-- Logo -->
		<div class="mb-8 flex items-center gap-2.5 px-3">
			<div
				class="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600/20 text-emerald-400 border border-emerald-500/20"
			>
				<IconKey size={14} />
			</div>
			<span class="text-sm font-semibold tracking-wide text-zinc-100">KeyRing</span>
		</div>

		<!-- Nav -->
		<nav class="flex flex-col gap-0.5" aria-label="Main navigation">
			{#each nav as item (item.href)}
				{@const active = isActive(item.href)}
				<a
					href={item.href}
					class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 {active
						? 'bg-zinc-800 text-zinc-50'
						: 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}"
					aria-current={active ? 'page' : undefined}
				>
					<item.icon size={15} />
					{item.label}
				</a>
			{/each}
		</nav>

		<!-- Footer -->
		<div class="mt-auto px-3 pt-6">
			<div class="rounded-md border border-zinc-800/80 bg-zinc-900/40 px-3 py-2.5">
				<p class="text-[11px] leading-relaxed text-zinc-600">
					<span class="font-medium text-zinc-500">local &middot; single user</span>
				</p>
				<p class="mt-0.5 text-[10px] text-zinc-700">
					Keys stored in <code class="font-mono text-zinc-600">data/store.json</code>
				</p>
			</div>
		</div>
	</aside>

	<!-- Mobile top bar -->
	<div class="fixed top-0 right-0 left-0 z-40 flex h-12 items-center justify-between border-b border-zinc-800/60 bg-zinc-950/90 px-4 backdrop-blur-sm md:hidden">
		<div class="flex items-center gap-2">
			<div class="flex h-6 w-6 items-center justify-center rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/20">
				<IconKey size={12} />
			</div>
			<span class="text-sm font-semibold text-zinc-100">KeyRing</span>
		</div>
		<button
			type="button"
			onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
			class="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
			aria-label="Toggle navigation"
			aria-expanded={mobileMenuOpen}
		>
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
				{#if mobileMenuOpen}
					<path d="M18 6 6 18M6 6l12 12" />
				{:else}
					<path d="M4 6h16M4 12h16M4 18h16" />
				{/if}
			</svg>
		</button>
	</div>

	<!-- Mobile dropdown nav -->
	{#if mobileMenuOpen}
		<div class="fixed top-12 right-0 left-0 z-30 border-b border-zinc-800/60 bg-zinc-950/95 px-3 py-2 backdrop-blur-sm md:hidden">
			<nav class="flex flex-col gap-0.5" aria-label="Mobile navigation">
				{#each nav as item (item.href)}
					{@const active = isActive(item.href)}
					<a
						href={item.href}
						onclick={() => (mobileMenuOpen = false)}
						class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium {active
							? 'bg-zinc-800 text-zinc-50'
							: 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}"
						aria-current={active ? 'page' : undefined}
					>
						<item.icon size={15} />
						{item.label}
					</a>
				{/each}
			</nav>
		</div>
	{/if}

	<!-- Main content -->
	<main class="flex-1 min-w-0 overflow-x-hidden pt-12 md:pt-0">
		<div class="mx-auto max-w-4xl px-4 py-8 md:px-8 md:py-10">
			{@render children()}
		</div>
	</main>
</div>
