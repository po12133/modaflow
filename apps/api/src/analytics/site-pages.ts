/** ModaFlow's own public pages whose visits the team measures. */
export const SITE_PAGES = ['/', '/terminos', '/seguridad', '/contacto', '/registro'] as const;
export type SitePage = (typeof SITE_PAGES)[number];

export const SIGNUP_PAGE: SitePage = '/registro';

export function sitePageOf(path: string): SitePage | null {
  const clean = path.split(/[?#]/)[0]!.replace(/\/+$/, '') || '/';
  return (SITE_PAGES as readonly string[]).includes(clean) ? (clean as SitePage) : null;
}
