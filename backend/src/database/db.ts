import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(__dirname, '../../data/database.sqlite');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export class Database {
  private db: sqlite3.Database;
  private initialized: Promise<void>;

  constructor() {
    // Create database instance immediately
    this.db = new sqlite3.Database(dbPath);
    
    this.initialized = new Promise((resolve, reject) => {
      // Database is ready immediately after construction
      // Use a small delay to ensure it's fully initialized
      setImmediate(() => {
        console.log('Connected to SQLite database');
        this.initializeTables()
          .then(() => {
            console.log('Database tables initialized');
            resolve();
          })
          .catch(reject);
      });
    });
  }

  private async initializeTables(): Promise<void> {
    const dbRun = promisify(this.db.run.bind(this.db));

    // Users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Calculations table (tree nodes)
    await dbRun(`
      CREATE TABLE IF NOT EXISTS calculations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        parent_id INTEGER,
        starting_number REAL,
        operation TEXT,
        right_operand REAL,
        result REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (parent_id) REFERENCES calculations(id)
      )
    `);

    // Indexes for better performance
    await dbRun(`CREATE INDEX IF NOT EXISTS idx_calculations_parent_id ON calculations(parent_id)`);
    await dbRun(`CREATE INDEX IF NOT EXISTS idx_calculations_user_id ON calculations(user_id)`);
  }

  async waitForInitialization(): Promise<void> {
    return this.initialized;
  }

  getDb(): sqlite3.Database {
    return this.db;
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

export const database = new Database();

// Ensure database is initialized before exporting
database.waitForInitialization().catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
