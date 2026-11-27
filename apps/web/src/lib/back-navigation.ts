const HOME = "/dashboard";

const ROUTES_WITHOUT_PAGE = new Set(["/dashboard/suscripcion/pago"]);

const PARENT_OVERRIDES: Record<string, string> = {
  "/dashboard/ventas/nueva": HOME,
  "/dashboard/inventario": "/dashboard/productos",
};

export function parentPath(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === HOME || !path.startsWith(`${HOME}/`)) return null;
  if (PARENT_OVERRIDES[path]) return PARENT_OVERRIDES[path];
  let parent = path.slice(0, path.lastIndexOf("/"));
  while (ROUTES_WITHOUT_PAGE.has(parent)) parent = parent.slice(0, parent.lastIndexOf("/"));
  return parent.length >= HOME.length ? parent : HOME;
}

export function nextHistory(stack: readonly string[], pathname: string): string[] {
  if (stack[stack.length - 1] === pathname) return [...stack];
  if (stack[stack.length - 2] === pathname) return stack.slice(0, -1);
  return [...stack, pathname];
}
