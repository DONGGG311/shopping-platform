import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { userModel } from '../models/userModel';
import { PublicUser } from '../types';
import { JWT_SECRET } from '../middleware/auth';

export const authService = {
  async register(username: string, password: string): Promise<{ user: PublicUser; token: string }> {
    const existing = userModel.findByUsername(username);
    if (existing) {
      throw new Error('用户名已存在');
    }

    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 10);

    userModel.create({
      id,
      username,
      password: hashedPassword,
      avatar: null,
      role: 'user',
    });

    const user = userModel.findById(id)!;
    const publicUser: PublicUser = {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      role: user.role as 'user' | 'admin',
      created_at: user.created_at,
    };

    const token = jwt.sign(publicUser, JWT_SECRET, { expiresIn: '7d' });

    return { user: publicUser, token };
  },

  async login(username: string, password: string): Promise<{ user: PublicUser; token: string }> {
    const user = userModel.findByUsername(username);
    if (!user) {
      throw new Error('用户名或密码错误');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new Error('用户名或密码错误');
    }

    const publicUser: PublicUser = {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      role: user.role as 'user' | 'admin',
      created_at: user.created_at,
    };

    const token = jwt.sign(publicUser, JWT_SECRET, { expiresIn: '7d' });

    return { user: publicUser, token };
  },
};
