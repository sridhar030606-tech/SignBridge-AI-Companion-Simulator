import { db } from "../db";
import { ModelMetadata } from "../../shared/types/ModelMetadata";

export const MetadataRepository = {
  /**
   * Fetches the active TFLite model configuration parameters.
   */
  async getLatest(): Promise<ModelMetadata | null> {
    const result = db.execute("SELECT * FROM model_metadata ORDER BY created_at DESC LIMIT 1");
    if (result.rows && result.rows.length > 0) {
      const row = result.rows.item(0);
      return {
        id: row.id,
        version: row.version,
        accuracy: row.accuracy,
        created_at: row.created_at,
      };
    }
    return null;
  },

  /**
   * Logs a new version configuration details.
   */
  async save(version: string, accuracy: number): Promise<ModelMetadata> {
    const result = db.execute(
      "INSERT INTO model_metadata (version, accuracy) VALUES (?, ?)",
      [version, accuracy]
    );
    const insertId = result.insertId || 0;

    return {
      id: insertId,
      version,
      accuracy,
      created_at: new Date().toISOString(),
    };
  }
};
