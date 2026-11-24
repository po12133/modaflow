export const USER_SELECT = { id: true, name: true, email: true, createdAt: true, emailVerifiedAt: true } as const;

export interface UserRow {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  emailVerifiedAt: Date | null;
}

export function userView({ emailVerifiedAt, ...user }: UserRow) {
  return { ...user, emailVerified: emailVerifiedAt !== null };
}
