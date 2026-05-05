import { z } from 'zod';

export const commentSchema = z.object({
  gameId: z.string().min(1, 'Game ID is required'),
  content: z.string().min(1, 'Comment content cannot be empty').max(1000, 'Comment is too long'),
  userId: z.string().optional(), // Will be populated from token
  username: z.string().optional(), // Will be populated from user object
  userAvatar: z.string().optional(),
  createdAt: z.date().optional(),
});

export type CommentInput = z.infer<typeof commentSchema>;
