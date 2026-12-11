export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface AuthState {
  mode: 'GUEST' | 'USER';
  user: AuthUser | null;
}
