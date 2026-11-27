export interface Photo {
  /** Local key (stable while uploading); equals the image id once uploaded. */
  key: string;
  id?: string;
  preview: string;
  status: "uploading" | "ready" | "error";
  error?: string;
  /** Already saved with the product (edit mode): removal happens on save. */
  saved?: boolean;
}
