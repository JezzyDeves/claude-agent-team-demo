// Shared types used on both client and server.
// These live outside $lib/server so Svelte components can import them safely.

/**
 * Supported RSA key sizes. Keep the list narrow so the frontend can render
 * a fixed <select> and the backend can validate with a discriminated union.
 */
export const RSA_BIT_SIZES = [2048, 4096] as const;
export type RsaBitSize = (typeof RSA_BIT_SIZES)[number];

/**
 * An RSA keypair owned by the (single) user of this app.
 * Private keys are stored in the JSON file — this is a local-only app.
 * `publicKey` and `privateKey` are PEM-encoded strings (PKCS#8 / SPKI).
 */
export interface Keypair {
	id: string; // uuid v4
	name: string;
	bits: RsaBitSize;
	publicKey: string; // PEM, "-----BEGIN PUBLIC KEY-----" ... SPKI
	privateKey: string; // PEM, "-----BEGIN PRIVATE KEY-----" ... PKCS#8
	createdAt: string; // ISO-8601
}

/**
 * Summary shape the list endpoint returns.
 * We deliberately omit `privateKey` from the list to avoid shipping all
 * private material to the browser on every list render.
 */
export type KeypairSummary = Omit<Keypair, 'privateKey'>;

/**
 * A contact's public key. Email is free-form and not verified.
 */
export interface Contact {
	id: string; // uuid v4
	name: string;
	email: string;
	publicKey: string; // PEM, "-----BEGIN PUBLIC KEY-----" ...
	notes: string;
	createdAt: string; // ISO-8601
}
