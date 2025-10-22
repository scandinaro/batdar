import { z } from 'zod';

// Zod schema for prediction validation
export const predictionSchema = z.object({
  predictions: z.array(
    z.object({
      date: z.string(),
      score: z.number().min(0).max(100),
      explanation: z.string(),
      bestTime: z.string(),
    })
  ),
});

export type PredictionsData = z.infer<typeof predictionSchema>;
