import { describe, expect, it } from 'vitest';
import { GARMENT_USER_PROMPT } from './garment-prompt.js';
import { renderUserPrompt } from './prompt-template.js';

describe('garment user prompt', () => {
  it('fills categories and photo count in the default template', () => {
    expect(renderUserPrompt(GARMENT_USER_PROMPT, ['Blusas', 'Poleras'], 3)).toBe('Categorías de la tienda: Blusas, Poleras.\nAnaliza las 3 fotografías de la prenda y completa la ficha.');
    expect(renderUserPrompt(GARMENT_USER_PROMPT, [], 1)).toBe('Categorías de la tienda: (sin categorías).\nAnaliza la fotografía de la prenda y completa la ficha.');
  });

  it('accepts a custom template with repeated or missing placeholders', () => {
    expect(renderUserPrompt('{fotos} · {fotos} · {categorias}', ['Vestidos'], 2)).toBe('las 2 fotografías · las 2 fotografías · Vestidos');
    expect(renderUserPrompt('Describe la prenda.', ['Vestidos'], 2)).toBe('Describe la prenda.');
  });
});
