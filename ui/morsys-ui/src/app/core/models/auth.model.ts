export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userName: string;
  role: string;
  expiresAt: string;
}

export interface AuthState {
  isLoggedIn: boolean;
  userName: string | null;
  role: string | null;
}
