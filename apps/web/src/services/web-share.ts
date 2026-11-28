export type ShareResult = "shared" | "copied" | "canceled" | "failed";

export async function shareContent(data: { title: string; text?: string; url?: string }): Promise<ShareResult> {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "canceled";
    }
  }
  try {
    await navigator.clipboard.writeText([data.text, data.url].filter(Boolean).join("\n"));
    return "copied";
  } catch {
    return "failed";
  }
}

export function absoluteUrl(path: string): string {
  return new URL(path, window.location.origin).toString();
}
