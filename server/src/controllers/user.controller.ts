import { Context } from 'hono';
import { UserService } from '../services/user.service';
import { GameService } from '../services/game.service';
import { SuggestionService } from '../services/suggestion.service';

export class UserController {
  static async getProfile(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const profile = await UserService.getProfile(user.id);
      if (!profile) return c.json({ error: 'User not found' }, 404);

      return c.json(profile, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async updateProfile(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const body = await c.req.json();
      
      // Basic validation
      const allowedUpdates = ['username', 'bio', 'location'];
      const updates: any = {};
      
      for (const key of allowedUpdates) {
        if (body[key] !== undefined) {
          updates[key] = body[key];
        }
      }

      const updatedUser = await UserService.updateProfile(user.id, updates);
      return c.json(updatedUser, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async updateAvatar(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const formData = await c.req.formData();
      const avatar = formData.get('avatar') as File;

      if (!avatar) {
        return c.json({ error: 'No avatar provided' }, 400);
      }

      const fileName = `${Date.now()}-${avatar.name}`;
      const filePath = `public/uploads/avatars/${fileName}`;
      await Bun.write(filePath, avatar);

      const avatarUrl = `/uploads/avatars/${fileName}`;
      const updatedUser = await UserService.updateProfile(user.id, { avatar: avatarUrl });

      return c.json(updatedUser, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getMyGames(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const games = await GameService.getAll({ addedBy: user.id });
      return c.json(games, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getMySuggestions(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const suggestions = await SuggestionService.getSuggestionsByUser(user.id);
      return c.json(suggestions, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async toggleWishlist(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);
      
      const gameId = c.req.param('gameId');
      const result = await UserService.toggleWishlist(user.id, gameId);
      return c.json(result, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getWishlist(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);
      
      const profile = await UserService.getProfile(user.id) as any;
      const wishlistIds = profile?.wishlist || [];
      
      const games = await GameService.getByIds(wishlistIds);
      return c.json(games, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
