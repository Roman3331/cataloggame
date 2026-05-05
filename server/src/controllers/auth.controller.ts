import { Context } from 'hono';
import { AuthService } from '../services/auth.service';
import { registerSchema, loginSchema } from '../schemas/auth.schema';

export class AuthController {
  static async register(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = registerSchema.parse(body);
      
      const result = await AuthService.register(validatedData);
      return c.json({ message: 'User registered successfully', user: result }, 201);
    } catch (error: any) {
      return c.json({ error: error.message || 'Registration failed' }, 400);
    }
  }

  static async login(c: Context) {
    try {
      const body = await c.req.json();
      const validatedData = loginSchema.parse(body);
      
      const result = await AuthService.login(validatedData);
      return c.json(result, 200);
    } catch (error: any) {
      return c.json({ error: error.message || 'Login failed' }, 401);
    }
  }
}
