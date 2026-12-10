import LZString from 'lz-string';

/** Strip TypeScript types in the browser. Sucrase is loaded lazily on first run. */
export async function transpile(code: string): Promise<string> {
	const { transform } = await import('sucrase');
	return transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
}

/** Bare npm imports (`from 'zod'`) are rewritten to esm.sh so they just work. */
export function rewriteImports(js: string): string {
	return js.replace(
		/(\bfrom\s*|\bimport\s*\(?\s*)(['"])((?!\.|\/|https?:|node:)[^'"]+)\2/g,
		(_, kw, q, spec) => `${kw}${q}https://esm.sh/${spec}${q}`,
	);
}

export function playgroundUrl(code: string): string {
	return `https://www.typescriptlang.org/play?#code/${LZString.compressToEncodedURIComponent(code)}`;
}

/** HTML for a sandboxed iframe that runs `js` as a module and forwards console output. */
export function buildSrcdoc(js: string, id: string): string {
	const safe = js.replace(/<\/script/gi, '<\\/script');
	return `<!doctype html><meta charset="utf-8"><script>
const ID = ${JSON.stringify(id)};
const fmt = (v) => {
  if (typeof v === 'string') return v;
  if (v instanceof Error) return v.stack || String(v);
  if (typeof v === 'function') return v.toString().slice(0, 200);
  if (v === undefined) return 'undefined';
  try {
    const seen = new WeakSet();
    return JSON.stringify(v, (k, x) => {
      if (typeof x === 'bigint') return x + 'n';
      if (x instanceof Map) return Object.fromEntries(x);
      if (x instanceof Set) return [...x];
      if (typeof x === 'object' && x !== null) { if (seen.has(x)) return '[Circular]'; seen.add(x); }
      return x;
    }, 2);
  } catch { return String(v); }
};
const send = (level, args) => parent.postMessage({ __sandbox: ID, level, text: args.map(fmt).join(' ') }, '*');
for (const l of ['log', 'info', 'warn', 'error', 'debug']) console[l] = (...a) => send(l, a);
addEventListener('error', (e) => send('fatal', [e.error ?? e.message]));
addEventListener('unhandledrejection', (e) => send('error', [e.reason]));
<\/script><script type="module" onerror="send('error', ['Failed to load an import (offline, or the package/URL does not exist).']); parent.postMessage({ __sandbox: ID, level: 'done' }, '*')">
${safe}
;parent.postMessage({ __sandbox: ID, level: 'done' }, '*');
<\/script>`;
}
