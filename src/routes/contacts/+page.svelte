<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';
	import type { ActionData } from './$types';
	import Modal from '$lib/components/Modal.svelte';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import ContactCard from '$lib/components/ContactCard.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import IconUsers from '$lib/components/icons/IconUsers.svelte';
	import IconPlus from '$lib/components/icons/IconPlus.svelte';

	let { data, form }: PageProps & { form: ActionData } = $props();

	let modalOpen = $state(false);
	let submitting = $state(false);

	// Form field state
	type FailResult = { success: false; fieldErrors: Record<string, string>; values: Record<string, string> };
	type SuccessResult = { success: true; createdId?: string };
	type FormResult = FailResult | SuccessResult | null;

	const typedForm = $derived(form as FormResult);

	const fieldErrors = $derived(
		typedForm && !typedForm.success
			? (typedForm as FailResult).fieldErrors
			: ({} as Record<string, string>)
	);

	// Form field state — populated/reset via $effect reacting to form result
	let nameValue = $state('');
	let emailValue = $state('');
	let publicKeyValue = $state('');
	let notesValue = $state('');

	// Close on success
	$effect(() => {
		if (typedForm?.success) {
			modalOpen = false;
			nameValue = '';
			emailValue = '';
			publicKeyValue = '';
			notesValue = '';
		}
	});

	// Reopen and restore on create failure only.
	// Delete 404s return { success: false, message } with no `values` — guard
	// against that shape so the create modal doesn't pop open spuriously.
	$effect(() => {
		if (typedForm && !typedForm.success && 'values' in typedForm) {
			modalOpen = true;
			const f = typedForm as FailResult;
			if (f.values?.name !== undefined) nameValue = f.values.name;
			if (f.values?.email !== undefined) emailValue = f.values.email;
			if (f.values?.publicKey !== undefined) publicKeyValue = f.values.publicKey;
			if (f.values?.notes !== undefined) notesValue = f.values.notes;
		}
	});
</script>

<!-- Page header -->
<header class="mb-8 flex items-start justify-between gap-4">
	<div>
		<h1 class="text-xl font-semibold text-zinc-50">Contacts</h1>
		<p class="mt-1 text-sm text-zinc-400">
			Public keys belonging to other people. Used for encryption and signature verification.
		</p>
	</div>
	<Button variant="primary" onclick={() => (modalOpen = true)}>
		<IconPlus size={14} />
		Add contact
	</Button>
</header>

<!-- Contact list or empty state -->
{#if data.contacts.length === 0}
	<EmptyState
		title="No contacts yet"
		subtitle="Add someone's public key to encrypt messages for them or verify their signatures."
	>
		{#snippet icon()}
			<IconUsers size={22} />
		{/snippet}
		{#snippet cta()}
			<Button variant="primary" onclick={() => (modalOpen = true)}>
				<IconPlus size={14} />
				Add first contact
			</Button>
		{/snippet}
	</EmptyState>
{:else}
	<div class="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
		{#each data.contacts as contact (contact.id)}
			<ContactCard {contact} />
		{/each}
	</div>
{/if}

<!-- New contact modal -->
<Modal bind:open={modalOpen} title="Add contact">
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
			id="contact-name"
			name="name"
			label="Name"
			placeholder="Alice Smith"
			required
			bind:value={nameValue}
			error={fieldErrors['name']}
		/>

		<Input
			id="contact-email"
			name="email"
			label="Email"
			type="email"
			placeholder="alice@example.com"
			required
			autocomplete="email"
			bind:value={emailValue}
			error={fieldErrors['email']}
		/>

		<Textarea
			id="contact-publickey"
			name="publicKey"
			label="Public key (PEM)"
			placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
			required
			rows={5}
			mono
			bind:value={publicKeyValue}
			error={fieldErrors['publicKey']}
		/>

		<Textarea
			id="contact-notes"
			name="notes"
			label="Notes"
			placeholder="Optional notes about this contact"
			rows={2}
			bind:value={notesValue}
			error={fieldErrors['notes']}
		/>

		{#if typedForm && !typedForm.success && 'values' in typedForm}
			{@const fe = (typedForm as FailResult).fieldErrors}
			{#if fe['_form'] || !fe}
				<p class="rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400" role="alert">
					{fe['_form'] ?? 'Something went wrong. Please try again.'}
				</p>
			{/if}
		{/if}

		<div class="flex justify-end gap-2 pt-1">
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
					Saving…
				{:else}
					Add contact
				{/if}
			</Button>
		</div>
	</form>
</Modal>
