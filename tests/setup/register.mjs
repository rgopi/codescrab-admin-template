/**
 * Lets Node's built-in test runner import the app's TypeScript modules:
 * maps the `@/` alias to src/, adds the missing `.ts` extension, and stubs
 * Vite-only `import.meta.glob`, and loads JSON imports. Node strips the TypeScript types itself.
 */
import { registerHooks } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve as resolvePath, dirname } from 'node:path';

const SRC = resolvePath(dirname(fileURLToPath(import.meta.url)), '../../src');
const tryFile = (base) => {
  for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};

registerHooks({
  resolve(specifier, context, next) {
    let base = null;
    if (specifier.startsWith('@/')) base = resolvePath(SRC, specifier.slice(2));
    else if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:'))
      base = resolvePath(dirname(fileURLToPath(context.parentURL)), specifier);
    if (base) {
      const file = tryFile(base);
      if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    // Vite imports JSON without `with { type: 'json' }`; Node needs the format set.
    if (url.startsWith('file:') && url.endsWith('.json')) return { format: 'json', source: readFileSync(fileURLToPath(url), 'utf8'), shortCircuit: true };
    const result = next(url, context);
    if (url.startsWith('file:') && url.includes('/src/') && /\.ts$/.test(url) && result.source) {
      const text = String(result.source);
      if (text.includes('import.meta.glob') || text.includes('import.meta.env')) {
        return {
          ...result,
          source: text
            .replace(/import\.meta\.glob(<[^>]*>)?\([^)]*\)/g, '({})')
            .replace(/import\.meta\.env\.DEV/g, 'false')
            .replace(/import\.meta\.env/g, '({})'),
        };
      }
    }
    return result;
  },
});
