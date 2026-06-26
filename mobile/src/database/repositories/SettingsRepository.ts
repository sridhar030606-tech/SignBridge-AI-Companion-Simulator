import { db } from "../db";
import { Settings } from "../../shared/types/Settings";

export const SettingsRepository = {
  /**
   * Fetches the calibration parameters, initializes default if none exists.
   */
  async get(): Promise<Settings> {
    const result = db.execute("SELECT * FROM settings LIMIT 1");
    if (result.rows && result.rows.length > 0) {
      const row = result.rows.item(0);
      return {
        id: row.id,
        theme: row.theme as "light" | "dark",
        high_contrast: row.high_contrast === 1,
        confidence_threshold: row.confidence_threshold,
      };
    }

    // Default configuration fallback
    const defaultSettings: Settings = {
      theme: "light",
      high_contrast: false,
      confidence_threshold: 0.85,
    };

    const insertResult = db.execute(
      "INSERT INTO settings (theme, high_contrast, confidence_threshold) VALUES (?, ?, ?)",
      [defaultSettings.theme, defaultSettings.high_contrast ? 1 : 0, defaultSettings.confidence_threshold]
    );
    defaultSettings.id = insertResult.insertId;
    return defaultSettings;
  },

  /**
   * Updates settings row in database.
   */
  async update(settings: Settings): Promise<void> {
    db.execute(
      "UPDATE settings SET theme = ?, high_contrast = ?, confidence_threshold = ? WHERE id = ?",
      [settings.theme, settings.high_contrast ? 1 : 0, settings.confidence_threshold, settings.id]
    );
  }
};
