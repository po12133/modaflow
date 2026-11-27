const HOME = "/dashboard";

const ROUTES_WITHOUT_PAGE = new Set(["/dashboard/suscripcion/pago"]);

const PARENT_OVERRIDES: Record<string, string> = {
  "/dashboard/ventas/nueva": HOME,
  "/dashboard/inventario": "/dashboard/productos",
};

const pathOf = (url: string) => url.split("?")[0];

export function parentPath(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === HOME || !path.startsWith(`${HOME}/`)) return null;
  if (PARENT_OVERRIDES[path]) return PARENT_OVERRIDES[path];
  let parent = path.slice(0, path.lastIndexOf("/"));
  while (ROUTES_WITHOUT_PAGE.has(parent)) parent = parent.slice(0, parent.lastIndexOf("/"));
  return parent.length >= HOME.length ? parent : HOME;
}

export function nextHistory(stack: readonly string[], url: string): string[] {
  const last = stack[stack.length - 1];
  if (last !== undefined && pathOf(last) === pathOf(url)) return [...stack.slice(0, -1), url];
  const seen = stack.lastIndexOf(url);
  return seen >= 0 ? stack.slice(0, seen + 1) : [...stack, url];
}

export function previousPage(stack: readonly string[], pathname: string): string | null {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (pathOf(stack[i]) !== pathname) return stack[i];
  }
  return null;
}
