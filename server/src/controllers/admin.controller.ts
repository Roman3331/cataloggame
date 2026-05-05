import { Context } from 'hono';
import { GameService } from '../services/game.service';
import { UserService } from '../services/user.service';
import { SuggestionService } from '../services/suggestion.service';
import { getDirSize, formatBytes } from '../utils/fileSize';
import { gameSchema } from '../schemas/game.schema';

export class AdminController {
  static async createGame(c: Context) {
    try {
      const body = await c.req.parseBody();
      
      let imagePath = '';
      const imageFile = body.image as File;
      
      if (imageFile && imageFile.size > 0) {
        const fileName = `${Date.now()}-cover-${imageFile.name}`;
        imagePath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, imageFile);
      }

      // Handle screenshots
      let screenshotPaths: string[] = [];
      const screenshotFiles = body['screenshots[]'];
      
      if (screenshotFiles) {
        const filesArray = Array.isArray(screenshotFiles) ? screenshotFiles : [screenshotFiles];
        for (const file of filesArray) {
          if (file instanceof File && file.size > 0) {
            const fileName = `${Date.now()}-screenshot-${file.name}`;
            const path = `/uploads/${fileName}`;
            await Bun.write(`./public/uploads/${fileName}`, file);
            screenshotPaths.push(path);
          }
        }
      }

      let trailerPath = body.trailerUrl as string || '';
      const videoFile = body.video as File;
      if (videoFile && videoFile.size > 0) {
        const fileName = `${Date.now()}-video-${videoFile.name}`;
        trailerPath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, videoFile);
      }

      const gameData = {
        title: body.title as string,
        description: body.description as string,
        genre: body.genre as string,
        platform: JSON.parse(body.platform as string),
        releaseDate: body.releaseDate as string,
        rating: Number(body.rating),
        purchaseUrl: body.purchaseUrl as string || undefined,
        image: imagePath || undefined,
        developer: body.developer as string || undefined,
        publisher: body.publisher as string || undefined,
        systemRequirements: {
          minimum: body.minReq as string || undefined,
          recommended: body.recReq as string || undefined,
        },
        screenshots: screenshotPaths,
        trailerUrl: trailerPath || undefined,
        addedBy: c.get('user')?.id,
      };

      const validatedData = gameSchema.parse(gameData);
      const result = await GameService.create(validatedData);
      return c.json(result, 201);
    } catch (error: any) {
      return c.json({ error: error.message }, 400);
    }
  }

  static async updateGame(c: Context) {
    try {
      const id = c.req.param('id');
      const body = await c.req.parseBody();
      
      const existingGame = await GameService.getById(id);
      if (!existingGame) return c.json({ error: 'Game not found' }, 404);

      let imagePath = existingGame.image;
      const imageFile = body.image as File;
      
      if (imageFile && imageFile.size > 0) {
        const fileName = `${Date.now()}-cover-${imageFile.name}`;
        imagePath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, imageFile);
      }

      // Handle screenshots (keep existing if no new ones, or replace if provided)
      let screenshotPaths = existingGame.screenshots || [];
      const newScreenshots = body['screenshots[]'];
      const keepExisting = body.keepExistingScreenshots === 'true';

      if (newScreenshots) {
        if (!keepExisting) screenshotPaths = [];
        const filesArray = Array.isArray(newScreenshots) ? newScreenshots : [newScreenshots];
        for (const file of filesArray) {
          if (file instanceof File && file.size > 0) {
            const fileName = `${Date.now()}-screenshot-${file.name}`;
            const path = `/uploads/${fileName}`;
            await Bun.write(`./public/uploads/${fileName}`, file);
            screenshotPaths.push(path);
          }
        }
      }

      let trailerPath = body.trailerUrl as string || existingGame.trailerUrl;
      const videoFile = body.video as File;
      if (videoFile && videoFile.size > 0) {
        const fileName = `${Date.now()}-video-${videoFile.name}`;
        trailerPath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, videoFile);
      }

      const updateData = {
        title: body.title as string || existingGame.title,
        description: body.description as string || existingGame.description,
        genre: body.genre as string || existingGame.genre,
        platform: body.platform ? JSON.parse(body.platform as string) : existingGame.platform,
        releaseDate: body.releaseDate as string || existingGame.releaseDate,
        rating: body.rating ? Number(body.rating) : existingGame.rating,
        purchaseUrl: body.purchaseUrl as string || existingGame.purchaseUrl,
        image: imagePath,
        developer: body.developer as string || existingGame.developer,
        publisher: body.publisher as string || existingGame.publisher,
        systemRequirements: {
          minimum: body.minReq as string || existingGame.systemRequirements?.minimum,
          recommended: body.recReq as string || existingGame.systemRequirements?.recommended,
        },
        screenshots: screenshotPaths,
        trailerUrl: trailerPath,
      };

      const result = await GameService.update(id, updateData);
      return c.json(result);
    } catch (error: any) {
      return c.json({ error: error.message }, 400);
    }
  }

  static async deleteGame(c: Context) {
    try {
      const id = c.req.param('id');
      await GameService.delete(id);
      return c.json({ message: 'Game deleted successfully' });
    } catch (error: any) {
      return c.json({ error: error.message }, 400);
    }
  }

  static async getUsers(c: Context) {
    try {
      const users = await UserService.getAll();
      return c.json(users);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async deleteUser(c: Context) {
    try {
      const id = c.req.param('id');
      await UserService.delete(id);
      return c.json({ message: 'User deleted successfully' });
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getDashboardStats(c: Context) {
    try {
      const gamesCount = await GameService.count();
      const usersCount = await UserService.count();
      const suggestionsCount = await SuggestionService.count();
      const uploadsSize = await getDirSize('./public/uploads');
      
      return c.json({
        games: { value: gamesCount, trend: '+5%', up: true },
        users: { value: usersCount, trend: '+12%', up: true },
        suggestions: { value: suggestionsCount, trend: '0%', up: true },
        storage: { value: formatBytes(uploadsSize), trend: '+0.5%', up: true }
      });
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
