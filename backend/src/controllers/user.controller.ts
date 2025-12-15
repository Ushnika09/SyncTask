import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { User } from '../models/User.model';

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().select('name email');
    res.json({ users });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};