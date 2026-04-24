<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';
	import type { ActionData } from './$types';
	import { RSA_BIT_SIZES } from '$lib/types';
	import Modal from '$lib/components/Modal.svelte';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import KeyCard from '$lib/components/KeyCard.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import IconKey from '$lib/components/icons/IconKey.svelte';
	import IconPlus from '$lib/components/icons/IconPlus.svelte';

	let { data, form }: PageProps & { form: ActionData } = $props();

	let modalOpen = $state(false);
	let submitting = $state(false);

	// Form field state — populated/reset via $effect reacting to form result
	let nameValue = $state('');
	let bitsValue = $state('2048');

	// Extract field errors safely
	type FailResult = { success: false; fieldErrors: Record<string, string>; values: Record<string, string> };
	type SuccessResult = { success: true; createdId?: string };
	type FormResult = FailResult | SuccessResult | null;

	const typedForm = $derived(form as FormResult);

	const fieldErrors = $derived(
		typedForm && !typedForm.success
			? (typedForm as FailResult).fieldErrors
			: ({} as Record<string, string>)
	);

	const bitOptions = RSA_BIT_SIZES.map((b) => ({ value: String(b), label: `${b}-bit` }));

	// Close modal and reset on success
	$effect(() => {
		if (typedForm?.success) {
			modalOpen = false;
			nameValue = '';
			bitsValue = '2048';
		}
	});

	// Reopen modal and restore values on create failure only.
	// Delete 404s return { success: false, message } with no `values` — guard
	// against that shape so the create modal doesn't pop open spuriously.
	$effect(() => {
		if (typedForm && !typedForm.success && 'values' in typedForm) {
			modalOpen = true;
			const f = typedForm as FailResult;
			if (f.values?.name !== undefined) nameValue = f.values.name;
			if (f.values?.bits !== undefined) bitsValue = f.values.bits;
		}
	});
</script>

<!-- Page header -->
<header class="mb-8 flex items-start justify-between gap-4">
	<div>
		<h1 class="text-xl font-semibold text-zinc-50">My Keys</h1>
		<p class="mt-1 text-sm text-zinc-400">
			RSA keypairs generated on this machine. Private keys never leave the server.
		</p>
	</div>
	<Button variant="primary" onclick={() => (modalOpen = true)}>
		<IconPlus size={14} />
		New keypair
	</Button>
</header>

<!-- Key list or empty state -->
{#if data.keypairs.length === 0}
	<EmptyState
		title="No keypairs yet"
		subtitle="Generate an RSA keypair to get started. Private keys are stored locally and never transmitted."
	>
		{#snippet icon()}
			<IconKey size={22} />
		{/snippet}
		{#snippet cta()}
			<Button variant="primary" onclick={() => (modalOpen = true)}>
				<IconPlus size={14} />
				Generate first keypair
			</Button>
		{/snippet}
	</EmptyState>
{:else}
	<div class="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
		{#each data.keypairs as kp (kp.id)}
			<KeyCard keypair={kp} />
		{/each}
	</div>
{/if}

<!-- New keypair modal -->
<Modal bind:open={modalOpen} title="New keypair">
	<form
		method="POST"
		action="?/create"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
		class="flex flex-col gap-4"
		novalidate
	>
		<Input
			id="key-name"
			name="name"
			label="Name"
			placeholder="e.g. Personal, Work, GitHub"
			required
			bind:value={nameValue}
			error={fieldErrors['name']}
		/>

		<Select
			id="key-bits"
			name="bits"
			label="Key size"
			required
			bind:value={bitsValue}
			options={bitOptions}
			error={fieldErrors['bits']}
		/>

		{#if typedForm && !typedForm.success && 'values' in typedForm}
			{@const fe = (typedForm as FailResult).fieldErrors}
			{#if fe['_form'] || !fe}
				<p class="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400" role="alert">
					{fe['_form'] ?? 'Something went wrong. Please try again.'}
				</p>
			{/if}
		{/if}

		<div class="flex items-center justify-between gap-3 pt-1">
			<p class="text-xs text-zinc-600">
				{bitsValue === '4096' ? '4096-bit keys may take a few seconds to generate.' : ''}
			</p>
			<div class="flex gap-2">
				<Button
					variant="ghost"
					size="sm"
					type="button"
					onclick={() => (modalOpen = false)}
					disabled={submitting}
				>
					Cancel
				</Button>
				<Button variant="primary" size="sm" type="submit" disabled={submitting}>
					{#if submitting}
						<svg class="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
							<path d="M21 12a9 9 0 1 1-6.219-8.56" />
						</svg>
						Generating…
					{:else}
						Generate
					{/if}
				</Button>
			</div>
		</div>
	</form>
</Modal>
