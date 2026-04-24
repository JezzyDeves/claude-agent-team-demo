<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	onMount(() => {
		void goto('/keys', { replaceState: true });
	});
</script>

<div class="text-sm text-zinc-400">
	Redirecting to <a class="text-zinc-200 underline" href="/keys">My Keys</a>...
</div>
