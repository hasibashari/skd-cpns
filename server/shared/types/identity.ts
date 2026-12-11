export interface AuthUserDTO {
  id: number;
  name: string;
  email: string;
}

export interface CallerIdentity {
  mode: 'USER' | 'GUEST';
  user: AuthUserDTO | null;
  guestTokenHash: string | null;
}

export interface SessionOwner {
  userId: number | null;
  guestTokenHash: string | null;
}

export function identityToOwner(identity?: CallerIdentity): SessionOwner {
  return {
    userId: identity?.user?.id ?? null,
    guestTokenHash: identity?.guestTokenHash ?? null,
  };
}
