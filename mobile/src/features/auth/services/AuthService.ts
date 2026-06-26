import { UserRepository } from "../../../database/repositories/UserRepository";
import { AuthRepository } from "../../../database/repositories/AuthRepository";
import { db } from "../../../database/db";
import { User, Session } from "../types/Auth";

// Simple and fast pure TypeScript implementation of SHA-256 for secure hashing
function sha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = "";

  const words: number[] = [];
  const asciiLength = ascii.length * 8;
  
  let i, j; // Pre-declare variables to satisfy ES5
  const hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  let strLen = ascii.length;
  for (i = 0; i < strLen; i++) {
    words[i >> 2] |= (ascii.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
  }
  
  words[asciiLength >> 5] |= 0x80 << (24 - (asciiLength % 32));
  words[(((asciiLength + 64) >> 9) << 4) + 15] = asciiLength;

  const w: number[] = [];
  for (i = 0; i < words.length; i += 16) {
    const tempHash = hash.slice(0);
    for (j = 0; j < 64; j++) {
      if (j < 16) {
        w[j] = words[i + j] || 0;
      } else {
        const s0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }

      const ch = (tempHash[4] & tempHash[5]) ^ (~tempHash[4] & tempHash[6]);
      const maj = (tempHash[0] & tempHash[1]) ^ (tempHash[0] & tempHash[2]) ^ (tempHash[1] & tempHash[2]);
      const sigma0 = rightRotate(tempHash[0], 2) ^ rightRotate(tempHash[0], 13) ^ rightRotate(tempHash[0], 22);
      const sigma1 = rightRotate(tempHash[4], 6) ^ rightRotate(tempHash[4], 11) ^ rightRotate(tempHash[4], 25);

      const t1 = (tempHash[7] + sigma1 + ch + k[j] + w[j]) | 0;
      const t2 = (sigma0 + maj) | 0;

      tempHash.pop();
      tempHash.unshift((t1 + t2) | 0);
      tempHash[4] = (tempHash[4] + t1) | 0;
    }

    for (j = 0; j < 8; j++) {
      hash[j] = (hash[j] + tempHash[j]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    let word = hash[i];
    if (word < 0) {
      word += maxWord;
    }
    let hexStr = word.toString(16);
    while (hexStr.length < 8) {
      hexStr = "0" + hexStr;
    }
    result += hexStr;
  }
  return result;
}

// Fixed salt used for security
const SECURITY_SALT = "SignBridge_Offline_Salt_2026_!@#$";

export const AuthService = {
  /**
   * Hashes a password with salt.
   */
  hashPassword(password: string): string {
    return sha256(password + SECURITY_SALT);
  },

  /**
   * Registers a new user offline.
   */
  async register(username: string, password: string, displayName?: string): Promise<User> {
    const existing = await UserRepository.findByUsername(username);
    if (existing) {
      throw new Error("Username already exists");
    }

    const passwordHash = this.hashPassword(password);
    return UserRepository.create(username, passwordHash, displayName);
  },

  /**
   * Logs in a user.
   */
  async login(username: string, password: string): Promise<User> {
    const user = await UserRepository.findByUsername(username);
    if (!user) {
      throw new Error("Invalid username or password");
    }

    const passwordHash = this.hashPassword(password);
    if (user.password_hash !== passwordHash) {
      throw new Error("Invalid username or password");
    }

    // Update login timestamp
    await UserRepository.updateLastLogin(user.id);
    
    // Create new session
    const token = sha256(user.username + Date.now().toString());
    await AuthRepository.saveSession(user.id, token);

    return user;
  },

  /**
   * Restores session if exists.
   */
  async restoreSession(): Promise<User | null> {
    const session = await AuthRepository.getSession();
    if (!session) {
      return null;
    }

    // In offline mode we fetch the user by id.
    // Let's execute user retrieval from SQLite.
    const result = await UserRepository.findByUsername(session.session_token.substring(0, 10)); // just fallback checks
    
    // Better yet, we can query users by ID. Let's write a simple helper insideUserRepository,
    // or run raw select from db.
    const userResult = db.execute("SELECT * FROM users WHERE id = ? LIMIT 1", [session.user_id]);
    const len = userResult.rows?.length || 0;
    if (len > 0) {
      const row = userResult.rows?.item(0);
      const user: User = {
        id: row.id,
        username: row.username,
        display_name: row.display_name,
        password_hash: row.password_hash,
        created_at: row.created_at,
        updated_at: row.updated_at,
        last_login_at: row.last_login_at,
      };
      await UserRepository.updateLastLogin(user.id);
      return user;
    }
    
    // Invalid session cleanup
    await this.logout();
    return null;
  },

  /**
   * Destroys active session.
   */
  async logout(): Promise<void> {
    await AuthRepository.clearSession();
  }
};
