import 'reflect-metadata';
import { emptyToUndefined, toBoolean, toOptionalBoolean } from './integration-env.js';

const implicit = (raw: string, converted: unknown) => ({ value: converted, key: 'FLAG', obj: { FLAG: raw } });

describe('env transforms with implicit conversion', () => {
  it('reads "false" as false even after Boolean("false") became true', () => {
    expect(toBoolean(implicit('false', true))).toBe(false);
    expect(toBoolean(implicit(' TRUE ', true))).toBe(true);
  });

  it('treats an empty optional boolean as missing', () => {
    expect(toOptionalBoolean(implicit('', false))).toBeUndefined();
    expect(toOptionalBoolean(implicit('false', true))).toBe(false);
  });

  it('treats an empty number as missing instead of 0', () => {
    expect(emptyToUndefined(implicit('', 0))).toBeUndefined();
    expect(emptyToUndefined(implicit('587', 587))).toBe(587);
  });

  it('keeps working without the source object', () => {
    expect(toBoolean({ value: 'true' })).toBe(true);
    expect(toBoolean({ value: false })).toBe(false);
  });
});
