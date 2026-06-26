import { db } from "../db";
import { Translation } from "../../shared/types/Translation";

export const HistoryRepository = {
  /**
   * Fetches all logs ordered by creation date descending.
   */
  async getAll(): Promise<Translation[]> {
    const result = db.execute("SELECT * FROM translation_history ORDER BY created_at DESC");
    const history: Translation[] = [];
    const len = result.rows?.length || 0;
    
    for (let i = 0; i < len; i++) {
      const row = result.rows?.item(i);
      if (row) {
        history.push({
          id: row.id,
          translation: row.translation,
          confidence: row.confidence,
          created_at: row.created_at,
        });
      }
    }
    return history;
  },

  /**
   * Records a translation result in SQLite.
   */
  async save(translation: string, confidence: number): Promise<Translation> {
    const result = db.execute(
      "INSERT INTO translation_history (translation, confidence) VALUES (?, ?)",
      [translation, confidence]
    );
    const insertId = result.insertId || 0;
    
    return {
      id: insertId,
      translation,
      confidence,
      created_at: new Date().toISOString(),
    };
  },

  /**
   * Removes a translation log by ID.
   */
  async delete(id: number): Promise<void> {
    db.execute("DELETE FROM translation_history WHERE id = ?", [id]);
  },

  /**
   * Wipes history table completely.
   */
  async clearAll(): Promise<void> {
    db.execute("DELETE FROM translation_history");
  }
};
