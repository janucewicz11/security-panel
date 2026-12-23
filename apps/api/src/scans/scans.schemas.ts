import { z } from 'zod';

export const createScanSchema = z.object({
  targetId: z
    .string({ error: 'Cel jest wymagany' })
    .trim()
    .min(1, 'Cel jest wymagany'),
});
