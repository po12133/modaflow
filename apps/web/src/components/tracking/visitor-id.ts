const VISITOR_KEY = "mf_visitor";

/** Anonymous id kept in the visitor's browser to count unique visitors; a fresh id when storage is unavailable. */
export function visitorId(): string {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
