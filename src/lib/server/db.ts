/**
 * Tiny JSON-file-backed store. Single-user local app — no concurrency,
 * no transactions, no migrations. If this ever grows up, swap the two
 * read/write helpers for a real DB client; the callers are narrow.
 *
 * SECURITY: This module is server-only (enforced by `$lib/server/*` naming).
 * Never import it from a component or a non-server load/action.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { generateKeyPairSync, randomUUID } from 'node:crypto';

import type { Contact, Keypair, KeypairSummary, RsaBitSize } from '$lib/types';

// ---------- file layout ---------------------------------------------------

const STORE_PATH = resolve(process.cwd(), 'data', 'store.json');

interface StoreShape {
	keypairs: Keypair[];
	contacts: Contact[];
}

const EMPTY_STORE: StoreShape = { keypairs: [], contacts: [] };

function readStore(): StoreShape {
	if (!existsSync(STORE_PATH)) {
		mkdirSync(dirname(STORE_PATH), { recursive: true });
		writeFileSync(STORE_PATH, JSON.stringify(EMPTY_STORE, null, 2), 'utf8');
		return structuredClone(EMPTY_STORE);
	}
	const raw = readFileSync(STORE_PATH, 'utf8');
	try {
		const parsed = JSON.parse(raw) as Partial<StoreShape>;
		return {
			keypairs: Array.isArray(parsed.keypairs) ? parsed.keypairs : [],
			contacts: Array.isArray(parsed.contacts) ? parsed.contacts : []
		};
	} catch {
		// Corrupt file — fail loud. The caller will turn this into a 500.
		throw new DbError('store-corrupt', 'data/store.json is not valid JSON');
	}
}

function writeStore(store: StoreShape): void {
	mkdirSync(dirname(STORE_PATH), { recursive: true });
	writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

// ---------- error shape ---------------------------------------------------

/**
 * All db errors are thrown as `DbError`. Callers (form actions) should catch
 * and map `code` to user-facing messages / HTTP status codes.
 *
 *   'not-found'      -> 404
 *   'invalid-input'  -> 400
 *   'store-corrupt'  -> 500
 */
export type DbErrorCode = 'not-found' | 'invalid-input' | 'store-corrupt';

export class DbError extends Error {
	readonly code: DbErrorCode;
	constructor(code: DbErrorCode, message: string) {
		super(message);
		this.code = code;
		this.name = 'DbError';
	}
}

// ---------- keypairs ------------------------------------------------------

export function listKeypairs(): KeypairSummary[] {
	const { keypairs } = readStore();
	// Strip privateKey before returning. Callers that need the private key
	// must call getKeypair(id) explicitly.
	return keypairs.map(({ privateKey: _omit, ...rest }) => rest);
}

export function getKeypair(id: string): Keypair | null {
	const { keypairs } = readStore();
	return keypairs.find((k) => k.id === id) ?? null;
}

export interface CreateKeypairInput {
	name: string;
	bits: RsaBitSize;
}

export function createKeypair(input: CreateKeypairInput): Keypair {
	const name = input.name.trim();
	if (name.length === 0 || name.length > 120) {
		throw new DbError('invalid-input', 'name must be 1..120 chars');
	}
	if (input.bits !== 2048 && input.bits !== 4096) {
		throw new DbError('invalid-input', 'bits must be 2048 or 4096');
	}

	// Node's generateKeyPairSync is CPU-bound; 4096 can take ~1-2s.
	// That's acceptable for a single-user local app; if this ever moves to
	// a server with real users, switch to the async version + queue.
	const { publicKey, privateKey } = generateKeyPairSync('rsa', {
		modulusLength: input.bits,
		publicKeyEncoding: { type: 'spki', format: 'pem' },
		privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
	});

	const record: Keypair = {
		id: randomUUID(),
		name,
		bits: input.bits,
		publicKey,
		privateKey,
		createdAt: new Date().toISOString()
	};

	const store = readStore();
	store.keypairs.push(record);
	writeStore(store);
	return record;
}

export function deleteKeypair(id: string): void {
	const store = readStore();
	const before = store.keypairs.length;
	store.keypairs = store.keypairs.filter((k) => k.id !== id);
	if (store.keypairs.length === before) {
		throw new DbError('not-found', `keypair ${id} not found`);
	}
	writeStore(store);
}

// ---------- contacts ------------------------------------------------------

export function listContacts(): Contact[] {
	return readStore().contacts;
}

export function getContact(id: string): Contact | null {
	return readStore().contacts.find((c) => c.id === id) ?? null;
}

export interface CreateContactInput {
	name: string;
	email: string;
	publicKey: string;
	notes: string;
}

export function createContact(input: CreateContactInput): Contact {
	const name = input.name.trim();
	const email = input.email.trim();
	const publicKey = input.publicKey.trim();
	const notes = input.notes.trim();

	if (name.length === 0 || name.length > 120) {
		throw new DbError('invalid-input', 'name must be 1..120 chars');
	}
	if (email.length > 254) {
		throw new DbError('invalid-input', 'email too long');
	}
	if (!publicKey.includes('BEGIN PUBLIC KEY') || !publicKey.includes('END PUBLIC KEY')) {
		throw new DbError('invalid-input', 'publicKey must be a PEM-encoded SPKI public key');
	}
	if (notes.length > 4000) {
		throw new DbError('invalid-input', 'notes too long (max 4000 chars)');
	}

	const record: Contact = {
		id: randomUUID(),
		name,
		email,
		publicKey,
		notes,
		createdAt: new Date().toISOString()
	};

	const store = readStore();
	store.contacts.push(record);
	writeStore(store);
	return record;
}

export function deleteContact(id: string): void {
	const store = readStore();
	const before = store.contacts.length;
	store.contacts = store.contacts.filter((c) => c.id !== id);
	if (store.contacts.length === before) {
		throw new DbError('not-found', `contact ${id} not found`);
	}
	writeStore(store);
}
