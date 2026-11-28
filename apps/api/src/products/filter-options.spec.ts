import { distinctValues, filterOptions, sortSizes } from './filter-options.js';

describe('filter options', () => {
  it('dedupes values ignoring case and accents', () => {
    expect(distinctValues(['Azul', 'azul ', null, 'Café', 'cafe', ''])).toEqual(['Azul', 'Café']);
  });

  it('orders letter sizes, then numbers, then the rest', () => {
    expect(sortSizes(['40', 'L', 'Única', 'S', '36', 'XL'])).toEqual(['S', 'L', 'XL', '36', '40', 'Única']);
  });

  it('collects colors from products and variants, sizes and brands', () => {
    const options = filterOptions([
      { color: 'Rojo', brand: 'Zara', variants: [{ size: 'M', color: 'Negro' }] },
      { color: null, brand: 'zara', variants: [{ size: 'S', color: null }] },
    ]);
    expect(options).toEqual({ colors: ['Negro', 'Rojo'], sizes: ['S', 'M'], brands: ['Zara'] });
  });
});
