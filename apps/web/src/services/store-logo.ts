export async function uploadStoreMedia(kind: "logo" | "cover", image: Blob): Promise<boolean> {
  const form = new FormData();
  form.append("file", image, `${kind}.jpg`);
  try {
    const res = await fetch(`/api/catalog/media/${kind}`, { method: "POST", body: form });
    return res.ok;
  } catch {
    return false;
  }
}

export const uploadStoreLogo = (logo: Blob) => uploadStoreMedia("logo", logo);
