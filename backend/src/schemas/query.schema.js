import { z } from 'zod';

export const querySchema = z.object({
  question: z.string().trim().min(1, 'question must not be empty').max(2_000, 'question too long (max 2,000 chars)'),
});
