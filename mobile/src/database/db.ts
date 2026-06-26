import { open } from "react-native-op-sqlite";
import { DDL_SCHEMA } from "./schema";

// Open high-speed sqlite connection via op-sqlite
export const db = open({
  name: "signbridge.db",
});

/**
 * Initializes the database tables and configures WAL properties.
 */
export async function initializeDatabase(): Promise<void> {
  try {
    // Run optimizations
    db.execute("PRAGMA journal_mode = WAL;");
    db.execute("PRAGMA synchronous = NORMAL;");

    // Execute schema statements split by semicolon
    const statements = DDL_SCHEMA.split(";").map((s) => s.trim()).filter((s) => s.length > 0);
    for (const statement of statements) {
      db.execute(statement);
    }
    console.log("High-performance op-sqlite DB successfully initialized in WAL mode.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}
