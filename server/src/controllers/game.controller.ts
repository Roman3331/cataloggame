import { Context } from 'hono';
import { GameService } from '../services/game.service';
import { UserService } from '../services/user.service';
import { SuggestionService } from '../services/suggestion.service';

export class GameController {
  static async getAll(c: Context) {
    try {
      const search = c.req.query('q');
      const genre = c.req.query('genre');
      const platform = c.req.query('platform');
      const minRating = c.req.query('minRating');
      
      const games = await GameService.getAll({
        search,
        genre,
        platform,
        minRating: minRating ? parseFloat(minRating) : undefined
      });
      return c.json(games, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getById(c: Context) {
    try {
      const id = c.req.param('id');
      const game = await GameService.getById(id);
      
      if (!game) {
        return c.json({ error: 'Game not found' }, 404);
      }
      
      return c.json(game, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
  
  static async update(c: Context) {
    try {
      const id = c.req.param('id');
      const user = c.get('user');
      
      const game = await GameService.getById(id);
      if (!game) return c.json({ error: 'Game not found' }, 404);
      
      // Check if user is admin OR the one who added the game
      const isAdmin = user.role === 'admin';
      const isOwner = game.addedBy === user.id;
      
      if (!isAdmin && !isOwner) {
        return c.json({ error: 'Forbidden: You can only edit games you added' }, 403);
      }
      
      const body = await c.req.parseBody();
      
      let imagePath = game.image;
      const imageFile = body.image as File;
      
      if (imageFile && imageFile.size > 0) {
        const fileName = `${Date.now()}-cover-${imageFile.name}`;
        imagePath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, imageFile);
      }

      let screenshotPaths = game.screenshots || [];
      const newScreenshots = body['screenshots[]'];
      
      if (newScreenshots) {
        // For simplicity, we append new screenshots. 
        // In a more advanced version, we might want to replace them.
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

      let trailerPath = body.trailerUrl as string || game.trailerUrl;
      const videoFile = body.video as File;
      if (videoFile && videoFile.size > 0) {
        const fileName = `${Date.now()}-video-${videoFile.name}`;
        trailerPath = `/uploads/${fileName}`;
        await Bun.write(`./public/uploads/${fileName}`, videoFile);
      }
      
      const updateData: any = {
        title: body.title as string || game.title,
        description: body.description as string || game.description,
        genre: body.genre as string || game.genre,
        releaseDate: body.releaseDate as string || game.releaseDate,
        developer: body.developer as string || game.developer,
        publisher: body.publisher as string || game.publisher,
        image: imagePath,
        screenshots: screenshotPaths,
        trailerUrl: trailerPath,
      };

      if (body.platform) {
        updateData.platform = JSON.parse(body.platform as string);
      }
      
      const result = await GameService.update(id, updateData);
      return c.json(result);
    } catch (error: any) {
      return c.json({ error: error.message }, 400);
    }
  }

  static async getStats(c: Context) {
    try {
      const gamesCount = await GameService.count();
      const usersCount = await UserService.count();
      const suggestionsCount = await SuggestionService.count();
      
      return c.json({
        games: gamesCount,
        users: usersCount,
        suggestions: suggestionsCount
      });
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
