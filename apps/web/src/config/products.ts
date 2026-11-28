export const MAX_PHOTOS = 3;

export const COLOR_SUGGESTIONS = [
  "Negro",
  "Blanco",
  "Rojo",
  "Azul",
  "Azul marino",
  "Celeste",
  "Verde",
  "Amarillo",
  "Rosado",
  "Fucsia",
  "Morado",
  "Beige",
  "Café",
  "Gris",
  "Naranja",
  "Multicolor",
];

export const TYPE_SUGGESTIONS = [
  "Blusa",
  "Camisa",
  "Polera",
  "Pantalón",
  "Jean",
  "Vestido",
  "Falda",
  "Short",
  "Chaqueta",
  "Saco",
  "Chompa",
  "Conjunto",
  "Accesorio",
];

export const INVENTORY_VIEWS = ["cards", "list"] as const;
export type InventoryView = (typeof INVENTORY_VIEWS)[number];
export const INVENTORY_VIEW_COOKIE = "mf_inventory_view";
