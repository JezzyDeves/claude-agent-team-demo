# KeyRing

A small SvelteKit web app for managing RSA keypairs and contacts' public keys.
Single-user, local only — there is **no authentication**. Do not expose it to
the public internet.

## Stack

- SvelteKit 2 (Svelte 5, runes)
- TypeScript (strict)
- TailwindCSS v4 (Vite plugin)
- Bun 1.x (package manager + runtime)
- Storage: a plain JSON file at `data/store.json`
- Crypto: Node's built-in `crypto.generateKeyPairSync` (server-side only)

## Run

```bash
bun install
bun run dev
```

Then open http://localhost:5173.

## Build

```bash
bun run build
bun run preview
```

## Data

All state lives in `data/store.json`. Delete that file to reset the app.
The file is created automatically on first access.

## Project layout

```
src/
  app.css                      Tailwind v4 entry
  lib/
    types.ts                   Shared types (Keypair, Contact, RsaBitSize)
    server/
      db.ts                    JSON-file-backed store, RSA generation
  routes/
    +layout.svelte             Dark shell + sidebar
    +page.svelte               Redirects to /keys
    keys/
      +page.server.ts          load + create/delete form actions
      +page.svelte
    contacts/
      +page.server.ts          load + create/delete form actions
      +page.svelte
data/
  store.json                   Created on first use
```
