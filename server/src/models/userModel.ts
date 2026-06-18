import db from '../database/connection';
import { User } from '../types';

export const userModel = {
  findById(id: string): User | undefined {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as User | undefined;
  },

  findByUsername(username: string): User | undefined {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as unknown as User | undefined;
  },

  create(user: Omit<User, 'created_at'>): void {
    db.prepare(
      'INSERT INTO users (id, username, password, avatar, role) VALUES (?, ?, ?, ?, ?)'
    ).run(user.id, user.username, user.password, user.avatar, user.role);
  },

  updateAvatar(id: string, avatar: string): void {
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatar, id);
  },
};
