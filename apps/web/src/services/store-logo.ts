/** Uploads the store logo through the web BFF route (the API optimizes it to WebP). */
export async function uploadStoreLogo(logo: Blob): Promise<boolean> {
  const form = new FormData();
  form.append("file", logo, "logo.jpg");
  try {
    const res = await fetch("/api/catalog/media/logo", { method: "POST", body: form });
    return res.ok;
  } catch {
    return false;
  }
}
