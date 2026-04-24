/**
 * Action return shapes (for the frontend engineer):
 *
 * load   → { keypairs: KeypairSummary[] }   // privateKey is NOT present
 *
 * ?/create
 *   success → { success: true, createdId: string }
 *   400     → { success: false, fieldErrors: { name?: string; bits?: string }, values: { name: string; bits: string } }
 *
 * ?/delete
 *   success → { success: true }
 *   400     → { success: false, fieldErrors: { id?: string }, values: { id: string } }
 *   404     → { success: false, message: 'Not found' }
 */

import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listKeypairs, createKeypair, deleteKeypair, DbError } from '$lib/server/db';
import { createKeypairSchema, deleteSchema, flattenFieldErrors } from '$lib/server/schemas';

export const load: PageServerLoad = async () => {
	// listKeypairs() strips privateKey at the db layer — safe to return as-is.
	return {
		keypairs: listKeypairs()
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();
		const raw = {
			name: formData.get('name') ?? '',
			bits: formData.get('bits') ?? ''
		};

		const parsed = createKeypairSchema.safeParse(raw);
		if (!parsed.success) {
			return fail(400, {
				success: false as const,
				fieldErrors: flattenFieldErrors(parsed.error),
				values: { name: String(raw.name), bits: String(raw.bits) }
			});
		}

		try {
			const created = createKeypair({ name: parsed.data.name, bits: parsed.data.bits });
			return { success: true as const, createdId: created.id };
		} catch (err) {
			if (err instanceof DbError) {
				if (err.code === 'invalid-input') {
					return fail(400, {
						success: false as const,
						fieldErrors: { _form: err.message },
						values: { name: String(raw.name), bits: String(raw.bits) }
					});
				}
				// 'store-corrupt' → let it bubble to SvelteKit's generic 500 handler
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
			deleteKeypair(parsed.data.id);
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
