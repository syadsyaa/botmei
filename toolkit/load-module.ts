import { fileURLToPath } from "node:url";

// Resolve local BotMei modules explicitly, without modifying built-in prototypes.
const root = new URL('../', import.meta.url);
let revision = 0;

export function loadBotModule(path: string, reload = false): Promise<unknown> {
    const url = new URL(path, root);
    if (!url.href.startsWith(root.href) || !url.pathname.endsWith('.js')) {
        throw new Error('Expected a JavaScript module inside the BotMei checkout');
    }
    if (reload) url.searchParams.set('botmeiReload', String(++revision));
    // Bun 1.4.4 canonicalizes file URLs and drops the cache-busting query.
    const specifier = process.versions.bun ? fileURLToPath(url) + url.search : url.href;
    return import(specifier);
}
