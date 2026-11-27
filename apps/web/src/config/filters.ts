export const PRODUCT_FILTER_KEYS = ["search", "categoryId", "color", "size", "availability", "sort", "page"] as const;

export const INVENTORY_FILTER_KEYS = ["search", "categoryId", "availability", "page"] as const;

export const SALES_FILTER_KEYS = ["period", "from", "to", "status", "paymentMethod", "number", "page"] as const;

export const SALES_FILTER_MAX_LENGTH = 20;
