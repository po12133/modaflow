export interface MenuScope {
  menuPath: string;
  inMenu: (pathname: string) => boolean;
}

export function nextMenuOrigin(origin: string | null, pathname: string, previous: string | null, scope: MenuScope): string | null {
  if (pathname === scope.menuPath) return origin ?? previous ?? "/dashboard";
  return scope.inMenu(pathname) ? origin : null;
}

export function showsBackButton(pathname: string, parent: string | null, rootsWithoutBack: readonly string[]): boolean {
  return parent !== null && !rootsWithoutBack.includes(pathname);
}
