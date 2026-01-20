import { database } from '../database/db';
import bcrypt from 'bcryptjs';
import { promisify } from 'util';

const db = database.getDb();

// Custom wrapper for db.run to get lastID
const dbRun = (sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
      }
    });
  });
};

// Custom wrapper for db.get
const dbGet = (sql: string, params: any[] = []): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// Custom wrapper for db.all
const dbAll = (sql: string, params: any[] = []): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

export interface UserCreate {
  username: string;
  password: string;
}

export class UserModel {
  static async create(userData: UserCreate): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const result = await dbRun(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [userData.username, hashedPassword]
    ) as { lastID: number };

    const user = await this.findById(result.lastID);
    if (!user) {
      throw new Error('Failed to create user');
    }
    return user;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const user = await dbGet('SELECT * FROM users WHERE username = ?', [username]) as User | undefined;
    return user || null;
  }

  static async findById(id: number): Promise<User | null> {
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [id]) as User | undefined;
    return user || null;
  }

  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}
