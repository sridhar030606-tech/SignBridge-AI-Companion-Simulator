let mockUsers: any[] = [];
let mockSessions: any[] = [];
let mockNextUserId = 1;
let mockNextSessionId = 1;

jest.mock("react-native-op-sqlite", () => ({
  open: jest.fn().mockReturnValue({
    execute: jest.fn((sql: string, params: any[] = []) => {
      const lower = sql.toLowerCase();
      if (lower.includes("select * from users where username = ?")) {
        const u = mockUsers.find(x => x.username === params[0]);
        return {
          rows: u ? { length: 1, item: () => u } : { length: 0, item: () => null }
        };
      }
      if (lower.includes("insert into users")) {
        const u = {
          id: mockNextUserId++,
          username: params[0],
          password_hash: params[1],
          display_name: params[2],
          created_at: new Date().toISOString()
        };
        mockUsers.push(u);
        return { insertId: u.id };
      }
      if (lower.includes("select * from session")) {
        const s = mockSessions[mockSessions.length - 1];
        return {
          rows: s ? { length: 1, item: () => s } : { length: 0, item: () => null }
        };
      }
      if (lower.includes("insert into session")) {
        const s = {
          id: mockNextSessionId++,
          user_id: params[0],
          session_token: params[1],
          logged_in_at: new Date().toISOString()
        };
        mockSessions.push(s);
        return { insertId: s.id };
      }
      if (lower.includes("delete from session")) {
        mockSessions = [];
        return { rowsAffected: 1 };
      }
      if (lower.includes("select * from users where id = ?")) {
        const u = mockUsers.find(x => x.id === params[0]);
        return {
          rows: u ? { length: 1, item: () => u } : { length: 0, item: () => null }
        };
      }
      return { rows: { length: 0, item: () => null } };
    })
  })
}), { virtual: true });

import { AuthService } from "../src/features/auth/services/AuthService";
import { useAuthStore } from "../src/store/authStore";

describe("Offline Authentication System Tests", () => {
  beforeEach(() => {
    mockUsers = [];
    mockSessions = [];
    mockNextUserId = 1;
    mockNextSessionId = 1;
    useAuthStore.getState().logout();
  });

  test("Successful user registration", async () => {
    const user = await AuthService.register("johndoe", "securepass123", "John Doe");
    expect(user.id).toBe(1);
    expect(user.username).toBe("johndoe");
    expect(user.display_name).toBe("John Doe");
    expect(user.password_hash).not.toBe("securepass123"); // Hashed
  });

  test("Duplicate username registration error", async () => {
    await AuthService.register("johndoe", "pass1");
    await expect(AuthService.register("johndoe", "pass2")).rejects.toThrow("Username already exists");
  });

  test("Successful login with correct credentials", async () => {
    await AuthService.register("johndoe", "mypass");
    const user = await AuthService.login("johndoe", "mypass");
    expect(user.username).toBe("johndoe");
    expect(mockSessions.length).toBe(1);
  });

  test("Failed login with incorrect password", async () => {
    await AuthService.register("johndoe", "mypass");
    await expect(AuthService.login("johndoe", "wrongpass")).rejects.toThrow("Invalid username or password");
  });

  test("Failed login with unknown username", async () => {
    await expect(AuthService.login("unknown", "pass")).rejects.toThrow("Invalid username or password");
  });

  test("Session creation, restoration, and logout lifecycle", async () => {
    await AuthService.register("johndoe", "mypass");
    const user = await AuthService.login("johndoe", "mypass");
    
    // Simulate App Restart: restore session from database mock
    const restoredUser = await AuthService.restoreSession();
    expect(restoredUser).not.toBeNull();
    expect(restoredUser?.username).toBe("johndoe");

    // Logout
    await AuthService.logout();
    const afterLogout = await AuthService.restoreSession();
    expect(afterLogout).toBeNull();
  });
});
