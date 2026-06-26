export interface User {
  id: number;
  username: string;
  display_name?: string;
  password_hash: string;
  created_at: string;
  updated_at?: string;
  last_login_at?: string;
}

export interface Session {
  id: number;
  user_id: number;
  session_token: string;
  logged_in_at: string;
  expires_at?: string;
}
