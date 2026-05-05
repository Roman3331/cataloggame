import { z } from 'zod';

export const ratingSchema = z.object({
  gameId: z.string().min(1, 'Game ID is required'),
  value: z.number().min(1).max(5),
  userId: z.string().optional(),
});

export type RatingInput = z.infer<typeof ratingSchema>;
