/**
 * Zod schemas for form action inputs.
 * Import from here in +page.server.ts files so validation is defined once.
 */

import { z } from 'zod';
import { RSA_BIT_SIZES } from '$lib/types';

// ---------------------------------------------------------------------------
// Shared delete schema — used by both keys and contacts delete actions.
// ---------------------------------------------------------------------------

export const deleteSchema = z.object({
	id: z.string().uuid({ message: 'id must be a valid UUID' })
});

// ---------------------------------------------------------------------------
// Keypair schemas
// ---------------------------------------------------------------------------

export const createKeypairSchema = z.object({
	name: z
		.string()
		.min(1, { message: 'Name is required' })
		.max(80, { message: 'Name must be 80 characters or fewer' })
		.transform((v) => v.trim())
		.refine((v) => v.length >= 1, { message: 'Name cannot be blank' }),

	// FormData always delivers strings; coerce to number then validate against
	// the RSA_BIT_SIZES literal union.
	bits: z
		.string()
		.transform((v, ctx) => {
			const n = Number(v);
			if (!Number.isInteger(n)) {
				ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'bits must be a number' });
				return z.NEVER;
			}
			return n;
		})
		.pipe(
			z
				.number()
				.refine((n): n is (typeof RSA_BIT_SIZES)[number] => (RSA_BIT_SIZES as readonly number[]).includes(n), {
					message: `bits must be one of: ${RSA_BIT_SIZES.join(', ')}`
				})
		)
});

// ---------------------------------------------------------------------------
// Contact schemas
// ---------------------------------------------------------------------------

// Regex requires PEM header/footer markers on the same string.
const PEM_PUBLIC_KEY_RE = /-----BEGIN PUBLIC KEY-----[\s\S]+-----END PUBLIC KEY-----/;

export const createContactSchema = z.object({
	name: z
		.string()
		.min(1, { message: 'Name is required' })
		.max(80, { message: 'Name must be 80 characters or fewer' })
		.transform((v) => v.trim())
		.refine((v) => v.length >= 1, { message: 'Name cannot be blank' }),

	email: z
		.string()
		.min(1, { message: 'Email is required' })
		.email({ message: 'Must be a valid email address' })
		.max(254, { message: 'Email must be 254 characters or fewer' })
		.transform((v) => v.trim()),

	publicKey: z
		.string()
		.min(1, { message: 'Public key is required' })
		.transform((v) => v.trim())
		.refine((v) => PEM_PUBLIC_KEY_RE.test(v), {
			message: 'Public key must be a PEM-encoded SPKI public key (BEGIN/END PUBLIC KEY markers required)'
		}),

	notes: z
		.string()
		.max(500, { message: 'Notes must be 500 characters or fewer' })
		.transform((v) => v.trim())
		.default('')
});

// ---------------------------------------------------------------------------
// Helper: flatten ZodError into Record<string, string> (first error per field)
// ---------------------------------------------------------------------------

export function flattenFieldErrors(error: z.ZodError): Record<string, string> {
	const result: Record<string, string> = {};
	for (const issue of error.issues) {
		const key = issue.path.join('.') || '_form';
		if (!(key in result)) {
			result[key] = issue.message;
		}
	}
	return result;
}
