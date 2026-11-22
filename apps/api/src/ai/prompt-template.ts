export function renderUserPrompt(template: string, categories: string[], photos: number): string {
  const photoText = photos === 1 ? 'la fotografía' : `las ${photos} fotografías`;
  return template.replaceAll('{categorias}', categories.length ? categories.join(', ') : '(sin categorías)').replaceAll('{fotos}', photoText);
}
