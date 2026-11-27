export const text = (f: FormData, k: string) => String(f.get(k) ?? "");
