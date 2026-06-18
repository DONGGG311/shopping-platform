import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'shopping.db');

/**
 * sql.js 兼容包装层，提供类似 better-sqlite3 的 API
 */
class DatabaseWrapper {
  private db: SqlJsDatabase | null = null;

  async initialize(): Promise<void> {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    const SQL = await initSqlJs();

    // 加载已有数据库或创建新库
    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      this.db = new SQL.Database(buffer);
    } else {
      this.db = new SQL.Database();
    }

    // 启用外键约束
    this.db.run('PRAGMA foreign_keys = ON');

    console.log('[DB] SQLite 数据库已连接');
  }

  /**
   * 持久化数据库到磁盘
   */
  save(): void {
    const data = this.getDb().export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }

  /**
   * 创建 prepared statement，返回兼容 better-sqlite3 的对象
   */
  prepare(sql: string) {
    const db = this.getDb();
    const stmt = db.prepare(sql);

    const bindParams = (params: unknown[]): void => {
      if (params.length > 0) {
        stmt.bind(params as any[]);
      }
    };

    const rowToObject = (columns: string[], row: any[]): Record<string, unknown> => {
      const obj: Record<string, unknown> = {};
      columns.forEach((col, i) => {
        obj[col] = row[i];
      });
      return obj;
    };

    return {
      get(...params: unknown[]): Record<string, unknown> | undefined {
        stmt.reset();
        bindParams(params);
        if (stmt.step()) {
          const row = stmt.get();
          const columns = stmt.getColumnNames();
          stmt.reset(); // 释放语句以便下次使用
          return rowToObject(columns, row);
        }
        stmt.reset();
        return undefined;
      },

      all(...params: unknown[]): Record<string, unknown>[] {
        stmt.reset();
        bindParams(params);
        const results: Record<string, unknown>[] = [];
        const columns = stmt.getColumnNames();
        while (stmt.step()) {
          const row = stmt.get();
          results.push(rowToObject(columns, row));
        }
        stmt.reset();
        return results;
      },

      run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint } {
        stmt.reset();
        bindParams(params);
        stmt.step();
        stmt.reset();
        const changes = db.getRowsModified();
        // 获取 lastInsertRowid
        const lastIdResult = db.exec('SELECT last_insert_rowid() as id');
        let lastInsertRowid: number | bigint = 0;
        if (lastIdResult.length > 0 && lastIdResult[0].values.length > 0) {
          lastInsertRowid = lastIdResult[0].values[0][0] as number;
        }
        return { changes, lastInsertRowid };
      },
    };
  }

  /**
   * 执行原始 SQL（支持多条语句，用于建表等）
   */
  exec(sql: string): void {
    this.getDb().exec(sql);
    this.save();
  }

  /**
   * 事务包装器 - 返回可执行函数，匹配 better-sqlite3 API
   */
  transaction<T>(fn: () => T): () => T {
    const self = this;
    return () => {
      const db = self.getDb();
      db.run('BEGIN');
      try {
        const result = fn();
        db.run('COMMIT');
        self.save();
        return result;
      } catch (e) {
        db.run('ROLLBACK');
        throw e;
      }
    };
  }

  /**
   * 获取数据库实例（确保已初始化）
   */
  private getDb(): SqlJsDatabase {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }
}

const db = new DatabaseWrapper();
export default db;
