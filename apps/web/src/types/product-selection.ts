export interface Selection {
  active: boolean;
  ids: ReadonlySet<string>;
  toggle: (id: string) => void;
}
