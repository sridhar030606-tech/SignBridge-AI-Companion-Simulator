import { db } from "../db";
import { GestureSample } from "../../shared/types/GestureSample";

export const DatasetRepository = {
  /**
   * Fetches all recorded coordinate samples.
   */
  async getAll(): Promise<GestureSample[]> {
    const result = db.execute("SELECT * FROM gesture_samples ORDER BY created_at DESC");
    const samples: GestureSample[] = [];
    const len = result.rows?.length || 0;

    for (let i = 0; i < len; i++) {
      const row = result.rows?.item(i);
      if (row) {
        samples.push({
          id: row.id,
          label: row.label,
          landmarks_json: row.landmarks_json,
          created_at: row.created_at,
        });
      }
    }
    return samples;
  },

  /**
   * Commits a new coordinates vector.
   */
  async save(label: string, landmarks: number[]): Promise<GestureSample> {
    const landmarksJson = JSON.stringify(landmarks);
    const result = db.execute(
      "INSERT INTO gesture_samples (label, landmarks_json) VALUES (?, ?)",
      [label, landmarksJson]
    );
    const insertId = result.insertId || 0;

    return {
      id: insertId,
      label,
      landmarks_json: landmarksJson,
      created_at: new Date().toISOString(),
    };
  },

  /**
   * Clears samples table.
   */
  async clearAll(): Promise<void> {
    db.execute("DELETE FROM gesture_samples");
  }
};
