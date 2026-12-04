export const USER_SELECT = { id: true, name: true, email: true, createdAt: true, emailVerifiedAt: true } as const;

export interface UserRow {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  emailVerifiedAt: Date | null;
}

/** Picks the public fields explicitly: callers may pass a full user row with secrets. */
export function userView({ id, name, email, createdAt, emailVerifiedAt }: UserRow) {
  return { id, name, email, createdAt, emailVerified: emailVerifiedAt !== null };
}
