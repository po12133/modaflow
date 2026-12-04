import { describe, expect, it } from 'vitest';
import { contentTypeOf, packDemo, retargetOwner, unpackDemo } from './demo-package.js';

const account = {
  tenant: { id: '11111111-1111-4111-8111-111111111111', name: 'Demo' },
  owner: { id: '22222222-2222-4222-8222-222222222222', name: 'Demo', email: 'demo@example.com', password_hash: 'hash' },
};
const header = { format: 1 as const, exportedAt: '2026-12-04T00:00:00.000Z', account, snapshot: { products: [{ id: 'p1' }] } };

describe('demo package', () => {
  it('round-trips the header and the files', () => {
    const files = [
      { path: 'images/a/main.webp', body: Buffer.from('aaa') },
      { path: 'images/a/thumb.webp', body: Buffer.from('b') },
    ];
    const out = unpackDemo(packDemo(header, files));
    expect(out.header.account).toEqual(account);
    expect(out.header.snapshot).toEqual(header.snapshot);
    expect(out.files.map((f) => [f.path, f.body.toString()])).toEqual([
      ['images/a/main.webp', 'aaa'],
      ['images/a/thumb.webp', 'b'],
    ]);
  });

  it('rejects other files, truncated packages and unsafe paths', () => {
    expect(() => unpackDemo(Buffer.from('not a package'))).toThrow();
    const ok = packDemo(header, [{ path: 'x.webp', body: Buffer.from('1234') }]);
    expect(() => unpackDemo(ok.subarray(0, ok.length - 1))).toThrow();
    expect(() => unpackDemo(packDemo(header, [{ path: '../x.webp', body: Buffer.from('1') }]))).toThrow();
  });

  it('moves the owner references to another user id', () => {
    const snap = { products: [{ created_by_id: account.owner.id, name: 'x' }] };
    expect(retargetOwner(snap, account.owner.id, 'new-id')).toEqual({ products: [{ created_by_id: 'new-id', name: 'x' }] });
  });

  it('infers the stored content type', () => {
    expect(contentTypeOf('images/a/main.webp')).toBe('image/webp');
    expect(contentTypeOf('logo/x.PNG')).toBe('image/png');
    expect(contentTypeOf('noext')).toBe('application/octet-stream');
  });
});
