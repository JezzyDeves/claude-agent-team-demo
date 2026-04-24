/**
 * GET /keys/[id]?part=public|private
 *
 * Returns the requested PEM as a downloadable text/plain file.
 * This is the ONLY server path that may expose the private key.
 * It is implemented as a +server.ts endpoint (not a form action) because it
 * returns a binary/text file attachment rather than a page redirect.
 *
 * Responses:
 *   200  text/plain  Content-Disposition: attachment; filename="<name>-<part>.pem"
 *   400  { error: string }   — missing or invalid `part` query param
 *   404  { error: string }   — keypair id not found
 */

import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { getKeypair } from '$lib/server/db';
import { z } from 'zod';

const paramsSchema = z.object({
	id: z.string().uuid({ message: 'id must be a valid UUID' })
});

const partSchema = z.enum(['public', 'private'], {
	message: "part must be 'public' or 'private'"
});

/**
 * Sanitize a keypair name for use in a Content-Disposition filename.
 * Replaces any char that is not alphanumeric, hyphen, or underscore with '_'.
 */
function sanitizeName(name: string): string {
	return name.replace(/[^a-z0-9\-_]+/gi, '_');
}

export const GET: RequestHandler = async ({ params, url }) => {
	// Validate the path parameter.
	const paramsParsed = paramsSchema.safeParse(params);
	if (!paramsParsed.success) {
		error(400, { message: 'Invalid keypair id' });
	}

	// Validate ?part=
	const rawPart = url.searchParams.get('part');
	const partParsed = partSchema.safeParse(rawPart);
	if (!partParsed.success) {
		error(400, { message: "Query param 'part' must be 'public' or 'private'" });
	}

	const part = partParsed.data;
	const keypair = getKeypair(paramsParsed.data.id);

	if (keypair === null) {
		error(404, { message: 'Keypair not found' });
	}

	const pem = part === 'public' ? keypair.publicKey : keypair.privateKey;
	const safeName = sanitizeName(keypair.name);
	const filename = `${safeName}-${part}.pem`;

	return new Response(pem, {
		status: 200,
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Content-Disposition': `attachment; filename="${filename}"`,
			// Prevent the browser from caching private key material.
			'Cache-Control': 'no-store'
		}
	});
};
