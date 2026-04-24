/**
 * Action return shapes (for the frontend engineer):
 *
 * load   → { contacts: Contact[] }
 *
 * ?/create
 *   success → { success: true, createdId: string }
 *   400     → { success: false, fieldErrors: { name?: string; email?: string; publicKey?: string; notes?: string }, values: { name: string; email: string; publicKey: string; notes: string } }
 *
 * ?/delete
 *   success → { success: true }
 *   400     → { success: false, fieldErrors: { id?: string }, values: { id: string } }
 *   404     → { success: false, message: 'Not found' }
 */

import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listContacts, createContact, deleteContact, DbError } from '$lib/server/db';
import { createContactSchema, deleteSchema, flattenFieldErrors } from '$lib/server/schemas';

export const load: PageServerLoad = async () => {
	return {
		contacts: listContacts()
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();
		const raw = {
			name: formData.get('name') ?? '',
			email: formData.get('email') ?? '',
			publicKey: formData.get('publicKey') ?? '',
			notes: formData.get('notes') ?? ''
		};

		const parsed = createContactSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, {
				success: false as const,
				fieldErrors: flattenFieldErrors(parsed.error),
				values: {
					name: String(raw.name),
					email: String(raw.email),
					publicKey: String(raw.publicKey),
					notes: String(raw.notes)
				}
			});
		}

		try {
			const created = createContact({
				name: parsed.data.name,
				email: parsed.data.email,
				publicKey: parsed.data.publicKey,
				notes: parsed.data.notes
			});
			return { success: true as const, createdId: created.id };
		} catch (err) {
			if (err instanceof DbError) {
				if (err.code === 'invalid-input') {
					return fail(400, {
						success: false as const,
						fieldErrors: { _form: err.message },
						values: {
							name: String(raw.name),
							email: String(raw.email),
							publicKey: String(raw.publicKey),
							notes: String(raw.notes)
						}
					});
				}
				// 'store-corrupt' → bubble to SvelteKit's generic 500 handler
			}
			throw err;
		}
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const raw = { id: formData.get('id') ?? '' };

		const parsed = deleteSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, {
				success: false as const,
				fieldErrors: flattenFieldErrors(parsed.error),
				values: { id: String(raw.id) }
			});
		}

		try {
			deleteContact(parsed.data.id);
			return { success: true as const };
		} catch (err) {
			if (err instanceof DbError) {
				if (err.code === 'not-found') {
					return fail(404, { success: false as const, message: 'Not found' });
				}
			}
			throw err;
		}
	}
};
