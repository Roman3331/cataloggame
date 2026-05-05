import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getDb } from '../utils/db';
import { RegisterInput, LoginInput } from '../schemas/auth.schema';

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

export class AuthService {
  private static get collection() {
    return getDb().collection('users');
  }

  static async register(input: RegisterInput) {
    const existingUser = await this.collection.findOne({ email: input.email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const result = await this.collection.insertOne({
      username: input.username,
      email: input.email,
      password: hashedPassword,
      role: 'user', // Default role
      createdAt: new Date(),
    });

    return { id: result.insertedId, username: input.username, email: input.email, role: 'user' };
  }

  static async login(input: LoginInput) {
    const user = await this.collection.findOne({ email: input.email });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }
}
