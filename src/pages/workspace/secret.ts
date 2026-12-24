/** Random text from the secure generator of the browser. For the demo only: real secrets are made on your server. */
export function randomSecret(length = 32): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let out = '';
  while (out.length < length) for (const b of crypto.getRandomValues(new Uint8Array(length))) if (b < 228 && out.length < length) out += alphabet[b % 57];
  return out;
}

/** HMAC SHA-256 as hex, the usual way to sign a webhook. Undefined on pages without https, where browsers switch it off. */
export async function sign(secret: string, body: string): Promise<string | undefined> {
  if (!crypto.subtle) return undefined;
  const e = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', e.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, e.encode(body)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
