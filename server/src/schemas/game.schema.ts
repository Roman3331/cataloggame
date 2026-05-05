import { z } from 'zod';

export const gameSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  genre: z.string(),
  platform: z.array(z.string()),
  releaseDate: z.string(),
  rating: z.number().min(0).max(10),
  image: z.string().optional(),
  purchaseUrl: z.string().url('Invalid purchase URL').optional(),
  developer: z.string().optional(),
  publisher: z.string().optional(),
  systemRequirements: z.object({
    minimum: z.string().optional(),
    recommended: z.string().optional(),
  }).optional(),
  screenshots: z.array(z.string()).optional(),
  trailerUrl: z.string().optional(),
  addedBy: z.string().optional(),
});

export type GameInput = z.infer<typeof gameSchema>;
