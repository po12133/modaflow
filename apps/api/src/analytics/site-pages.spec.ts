import { sitePageOf } from './site-pages.js';

describe('sitePageOf', () => {
  it('accepts the measured pages, ignoring query strings and trailing slashes', () => {
    expect(sitePageOf('/')).toBe('/');
    expect(sitePageOf('/terminos/')).toBe('/terminos');
    expect(sitePageOf('/contacto?x=1#form')).toBe('/contacto');
    expect(sitePageOf('/registro')).toBe('/registro');
  });

  it('rejects any other path', () => {
    expect(sitePageOf('/dashboard')).toBeNull();
    expect(sitePageOf('/mi-tienda')).toBeNull();
  });
});
