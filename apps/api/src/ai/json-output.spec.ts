import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { extractJsonObject, jsonInstruction } from './json-output.js';

describe('json output for Claude-compatible providers', () => {
  it('extracts the JSON object from plain, fenced or surrounded text', () => {
    expect(extractJsonObject('{"ok":true}')).toEqual({ ok: true });
    expect(extractJsonObject('```json\n{"ok": true, "n": {"a": 1}}\n```')).toEqual({ ok: true, n: { a: 1 } });
    expect(extractJsonObject('Aquí está: {"ok":false} listo')).toEqual({ ok: false });
  });

  it('returns null when there is no valid object', () => {
    expect(extractJsonObject('ok=true')).toBeNull();
    expect(extractJsonObject('{ok: true}')).toBeNull();
    expect(extractJsonObject('')).toBeNull();
  });

  it('describes the expected shape with the JSON Schema of the zod schema', () => {
    const text = jsonInstruction(z.object({ ok: z.boolean() }));
    expect(text).toContain('"ok":{"type":"boolean"}');
    expect(text).toContain('JSON');
  });
});
