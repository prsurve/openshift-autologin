// Tests for share-link encoding/decoding and escapeHtml robustness.
const { webcrypto } = require('crypto');
const { TextEncoder: NodeTextEncoder, TextDecoder: NodeTextDecoder } = require('util');
// jsdom exposes `crypto` as a getter without `.subtle`; override it with Node's
// WebCrypto so the AES-GCM/PBKDF2 code paths can run under the jsdom env. Also
// use Node's TextEncoder/Decoder so the typed arrays share Node's realm (Node's
// WebCrypto rejects cross-realm BufferSources from jsdom's TextEncoder).
const def = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
if (!global.crypto || !global.crypto.subtle) def('crypto', webcrypto);
def('TextEncoder', NodeTextEncoder);
def('TextDecoder', NodeTextDecoder);

const { buildShareLink, decodeSharePayload, escapeHtml } = require('../../popup.js');

function stripScheme(link) {
  const prefix = 'osac://import/';
  return link.startsWith(prefix) ? link.slice(prefix.length) : link;
}

describe('escapeHtml robustness', () => {
  test('does not throw on null/undefined and returns empty string', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
  });
  test('coerces non-strings', () => {
    expect(escapeHtml(123)).toBe('123');
    expect(escapeHtml(true)).toBe('true');
  });
  test('escapes HTML metacharacters', () => {
    expect(escapeHtml('<a href="x">&')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;');
  });
});

describe('share link (plain, passwords excluded)', () => {
  const data = { version: '1', clusters: [{ name: 'c1', url: 'https://c1', user: 'u' }] };

  test('round-trips without a passphrase', async () => {
    const link = await buildShareLink(data, false, null);
    expect(link.startsWith('osac://import/')).toBe(true);
    expect(link).not.toContain('enc:');
    const json = await decodeSharePayload(stripScheme(link));
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe('share link (encrypted, passwords included)', () => {
  const data = { version: '1', clusters: [{ name: 'c1', url: 'https://c1', user: 'u', password: 's3cr3t' }] };

  test('encrypted payload is opaque and not plainly decodable', async () => {
    const link = await buildShareLink(data, true, 'hunter2');
    const payload = stripScheme(link);
    expect(payload.startsWith('enc:')).toBe(true);
    expect(payload).not.toContain('s3cr3t');
    // Legacy plain-base64 decode must NOT recover the secret.
    let leaked = '';
    try { leaked = Buffer.from(payload.slice(4), 'base64').toString('utf8'); } catch { /* ignore */ }
    expect(leaked).not.toContain('s3cr3t');
  });

  test('round-trips with the correct passphrase', async () => {
    const link = await buildShareLink(data, true, 'hunter2');
    global.prompt = () => 'hunter2';
    const json = await decodeSharePayload(stripScheme(link));
    expect(JSON.parse(json)).toEqual(data);
  });

  test('fails with the wrong passphrase', async () => {
    const link = await buildShareLink(data, true, 'hunter2');
    global.prompt = () => 'wrong';
    await expect(decodeSharePayload(stripScheme(link))).rejects.toThrow();
  });
});
