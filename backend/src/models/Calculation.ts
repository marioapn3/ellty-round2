import { database } from '../database/db';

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

export type Operation = '+' | '-' | '*' | '/';

export interface Calculation {
  id: number;
  user_id: number;
  parent_id: number | null;
  starting_number: number | null;
  operation: Operation | null;
  right_operand: number | null;
  result: number;
  created_at: string;
}

export interface CalculationCreate {
  user_id: number;
  parent_id?: number | null;
  starting_number?: number;
  operation?: Operation;
  right_operand?: number;
}

export interface CalculationWithUser extends Calculation {
  username: string;
  parent_result?: number | null;
  children?: CalculationWithUser[];
}

export class CalculationModel {
  static calculateResult(leftOperand: number, operation: Operation, rightOperand: number): number {
    switch (operation) {
      case '+':
        return leftOperand + rightOperand;
      case '-':
        return leftOperand - rightOperand;
      case '*':
        return leftOperand * rightOperand;
      case '/':
        if (rightOperand === 0) {
          throw new Error('Division by zero is not allowed');
        }
        return leftOperand / rightOperand;
      default:
        throw new Error('Invalid operation');
    }
  }

  static async create(calcData: CalculationCreate): Promise<Calculation> {
    let result: number;

    if (calcData.starting_number !== undefined) {
      // Starting number
      result = calcData.starting_number;
    } else if (calcData.parent_id && calcData.operation && calcData.right_operand !== undefined) {
      // Operation on parent
      const parent = await this.findById(calcData.parent_id);
      if (!parent) {
        throw new Error('Parent calculation not found');
      }
      result = this.calculateResult(parent.result, calcData.operation, calcData.right_operand);
    } else {
      throw new Error('Invalid calculation data');
    }

    const dbResult = await dbRun(
      `INSERT INTO calculations (user_id, parent_id, starting_number, operation, right_operand, result)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        calcData.user_id,
        calcData.parent_id || null,
        calcData.starting_number || null,
        calcData.operation || null,
        calcData.right_operand || null,
        result
      ]
    ) as { lastID: number };

    const calculation = await this.findById(dbResult.lastID);
    if (!calculation) {
      throw new Error('Failed to create calculation');
    }
    return calculation;
  }

  static async findById(id: number): Promise<Calculation | null> {
    const calc = await dbGet('SELECT * FROM calculations WHERE id = ?', [id]) as Calculation | undefined;
    return calc || null;
  }

  static async findAll(): Promise<CalculationWithUser[]> {
    const calculations = await dbAll(`
      SELECT 
        c.*, 
        u.username,
        p.result as parent_result
      FROM calculations c
      JOIN users u ON c.user_id = u.id
      LEFT JOIN calculations p ON c.parent_id = p.id
      ORDER BY c.created_at ASC
    `) as (Calculation & { username: string; parent_result: number | null })[];

    return this.buildTree(calculations);
  }

  static buildTree(calculations: (Calculation & { username: string; parent_result: number | null })[]): CalculationWithUser[] {
    const calcMap = new Map<number, CalculationWithUser>();
    const roots: CalculationWithUser[] = [];

    // Create map of all calculations
    calculations.forEach(calc => {
      calcMap.set(calc.id, { ...calc, children: [] });
    });

    // Build tree structure
    calculations.forEach(calc => {
      const calcWithUser = calcMap.get(calc.id)!;
      if (calc.parent_id === null) {
        roots.push(calcWithUser);
      } else {
        const parent = calcMap.get(calc.parent_id);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(calcWithUser);
        }
      }
    });

    return roots;
  }
}
