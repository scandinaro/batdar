import { streamObject } from 'ai';
import { z } from 'zod';
import { model } from '@/app/lib/bedrock';
import { getWeatherForecast, formatWeatherForLLM } from '@/app/lib/weather';
import { createBulkPredictionPrompt } from '@/app/lib/prompts';

// Zod schema for prediction validation
const predictionSchema = z.object({
  predictions: z.array(
    z.object({
      date: z.string(),
      score: z.number().min(0).max(100),
      explanation: z.string(),
      bestTime: z.string(),
    })
  ),
});

export async function GET() {
  try {
    // Fetch weather data
    const weatherData = await getWeatherForecast();

    // Group periods by day
    const dailyPeriods: { [key: string]: typeof weatherData.periods } = {};

    weatherData.periods.slice(0, 14).forEach((period) => {
      const date = new Date(period.startTime).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      if (!dailyPeriods[date]) {
        dailyPeriods[date] = [];
      }
      dailyPeriods[date].push(period);
    });

    // Prepare all daily forecasts for single LLM call
    const dailyForecasts = Object.entries(dailyPeriods)
      .slice(0, 7)
      .map(([date, periods]) => ({
        date,
        weather: formatWeatherForLLM(periods),
      }));

    // Generate predictions with streaming
    const prompt = createBulkPredictionPrompt(dailyForecasts);

    const result = streamObject({
      model,
      schema: predictionSchema,
      prompt,
      temperature: 0.3,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Error in predictions API:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to generate predictions',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
