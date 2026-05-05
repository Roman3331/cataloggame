import { Context } from 'hono';
import { SuggestionService } from '../services/suggestion.service';

export class SuggestionController {
  static async submit(c: Context) {
    try {
      const user = c.get('user');
      if (!user) return c.json({ error: 'Unauthorized' }, 401);

      const formData = await c.req.formData();
      const title = formData.get('title') as string;
      const description = formData.get('description') as string;
      const genre = formData.get('genre') as string;
      const platformStr = formData.get('platform') as string;
      const releaseDate = formData.get('releaseDate') as string;
      const developer = formData.get('developer') as string;
      const publisher = formData.get('publisher') as string;
      const minReq = formData.get('minReq') as string;
      const recReq = formData.get('recReq') as string;
      const trailerUrl = formData.get('trailerUrl') as string;
      const image = formData.get('image') as File;
      const screenshotFiles = formData.getAll('screenshots[]');

      const platforms = platformStr ? JSON.parse(platformStr) : [];

      let imageUrl = '';
      if (image && image.size > 0) {
        const fileName = `${Date.now()}-${image.name}`;
        await Bun.write(`public/uploads/${fileName}`, image);
        imageUrl = `/uploads/${fileName}`;
      }

      let screenshotPaths: string[] = [];
      for (const file of screenshotFiles) {
        if (file instanceof File && file.size > 0) {
          const fileName = `${Date.now()}-screenshot-${file.name}`;
          const path = `/uploads/${fileName}`;
          await Bun.write(`public/uploads/${fileName}`, file);
          screenshotPaths.push(path);
        }
      }

      let trailerPath = trailerUrl;
      const videoFile = formData.get('video') as File;
      if (videoFile && videoFile.size > 0) {
        const fileName = `${Date.now()}-video-${videoFile.name}`;
        trailerPath = `/uploads/${fileName}`;
        await Bun.write(`public/uploads/${fileName}`, videoFile);
      }

      const suggestionData = {
        title,
        description,
        genre,
        platform: platforms,
        releaseDate,
        developer,
        publisher,
        systemRequirements: {
          minimum: minReq,
          recommended: recReq
        },
        image: imageUrl,
        screenshots: screenshotPaths,
        trailerUrl: trailerPath,
        rating: 0 // Initial rating for suggestions
      };

      const result = await SuggestionService.createSuggestion(user.id, suggestionData);
      return c.json(result, 201);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async getAll(c: Context) {
    try {
      const suggestions = await SuggestionService.getAllSuggestions();
      return c.json(suggestions, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async approve(c: Context) {
    try {
      const id = c.req.param('id');
      const result = await SuggestionService.approveSuggestion(id);
      return c.json(result, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }

  static async reject(c: Context) {
    try {
      const id = c.req.param('id');
      const result = await SuggestionService.rejectSuggestion(id);
      return c.json(result, 200);
    } catch (error: any) {
      return c.json({ error: error.message }, 500);
    }
  }
}
