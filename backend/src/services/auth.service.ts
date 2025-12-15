import { User, IUser } from '../models/User.model';
import { RegisterDTO, LoginDTO } from '../dtos/auth.dto';
import { signToken } from '../utils/jwt';

export class AuthService {
  async register(data: RegisterDTO): Promise<{ user: any; token: string }> {
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const user = await User.create(data);

    const token = signToken({ id: user._id.toString() });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      token
    };
  }

  async login(data: LoginDTO): Promise<{ user: any; token: string }> {
    const user = await User.findOne({ email: data.email });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(data.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = signToken({ id: user._id.toString() });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      },
      token
    };
  }

  async getProfile(userId: string): Promise<any> {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email
    };
  }
}