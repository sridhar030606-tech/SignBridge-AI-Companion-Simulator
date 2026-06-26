import { db } from "../db";
import { User } from "../../features/auth/types/Auth";

export const UserRepository = {
  async findByUsername(username: string): Promise<User | null> {
    const result = db.execute("SELECT * FROM users WHERE username = ? LIMIT 1", [username]);
    const len = result.rows?.length || 0;
    if (len > 0) {
      const row = result.rows?.item(0);
      return {
        id: row.id,
        username: row.username,
        display_name: row.display_name,
        password_hash: row.password_hash,
        created_at: row.created_at,
        updated_at: row.updated_at,
        last_login_at: row.last_login_at,
      };
    }
    return null;
  },

  async create(username: string, passwordHash: string, displayName?: string): Promise<User> {
    const result = db.execute(
      "INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)",
      [username, passwordHash, displayName || null]
    );
    const insertId = result.insertId || 0;
    return {
      id: insertId,
      username,
      display_name: displayName,
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    };
  },

  async updateLastLogin(id: number): Promise<void> {
    const now = new Date().toISOString();
    db.execute("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?", [now, now, id]);
  }
};
