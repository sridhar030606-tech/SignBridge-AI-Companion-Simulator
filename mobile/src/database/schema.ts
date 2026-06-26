export const DDL_SCHEMA = `
// Translation History Table
CREATE TABLE IF NOT EXISTS translation_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  translation TEXT NOT NULL,
  confidence REAL NOT NULL CHECK(confidence >= 0.0 AND confidence <= 1.0),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

// Custom Gesture Samples Table
CREATE TABLE IF NOT EXISTS gesture_samples (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  landmarks_json TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

// Calibration Settings Table
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  theme TEXT NOT NULL CHECK(theme IN ('light', 'dark')),
  high_contrast INTEGER NOT NULL CHECK(high_contrast IN (0, 1)),
  confidence_threshold REAL NOT NULL
);

// Model Metadata Table
CREATE TABLE IF NOT EXISTS model_metadata (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT NOT NULL,
  accuracy REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    last_login_at DATETIME
);

-- Session Table
CREATE TABLE IF NOT EXISTS session (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    session_token TEXT,
    logged_in_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

// Performance Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_history_created ON translation_history(created_at);
CREATE INDEX IF NOT EXISTS idx_samples_label ON gesture_samples(label);
`;

