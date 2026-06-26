import { db } from "../db";
import { Session } from "../../features/auth/types/Auth";

export const AuthRepository = {
  async getSession(): Promise<Session | null> {
    const result = db.execute("SELECT * FROM session ORDER BY logged_in_at DESC LIMIT 1");
    const len = result.rows?.length || 0;
    if (len > 0) {
      const row = result.rows?.item(0);
      return {
        id: row.id,
        user_id: row.user_id,
        session_token: row.session_token,
        logged_in_at: row.logged_in_at,
        expires_at: row.expires_at,
      };
    }
    return null;
  },

  async saveSession(userId: number, sessionToken: string): Promise<void> {
    // Clean old sessions first
    db.execute("DELETE FROM session");
    
    // Insert new session
    db.execute(
      "INSERT INTO session (user_id, session_token) VALUES (?, ?)",
      [userId, sessionToken]
    );
  },

  async clearSession(): Promise<void> {
    db.execute("DELETE FROM session");
  }
};
