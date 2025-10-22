import { streamObject } from 'ai';
import { getModel } from '@/app/lib/bedrock';
import { getWeatherForecast, formatWeatherForLLM, calculateBatViewingTime } from '@/app/lib/weather';
import { createBulkPredictionPrompt } from '@/app/lib/prompts';
import { predictionSchema } from '@/app/lib/schemas';

export async function POST() {
  try {
    // Fetch weather data
    const weatherData = await getWeatherForecast();

    // Group periods by day with actual date objects
    const dailyPeriods: { [key: string]: { periods: typeof weatherData.periods; dateObj: Date } } = {};

    weatherData.periods.slice(0, 14).forEach((period) => {
      const dateObj = new Date(period.startTime);
      const date = dateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: 'America/Chicago', // Force Austin/Central timezone
      });

      if (!dailyPeriods[date]) {
        dailyPeriods[date] = { periods: [], dateObj };
      }
      dailyPeriods[date].periods.push(period);
    });

    // Prepare all daily forecasts for single LLM call with viewing times
    const dailyForecasts = Object.entries(dailyPeriods)
      .slice(0, 7)
      .map(([date, { periods, dateObj }]) => ({
        date,
        weather: formatWeatherForLLM(periods),
        bestTime: calculateBatViewingTime(dateObj),
      }));

    // Generate predictions with streaming
    const prompt = createBulkPredictionPrompt(dailyForecasts);

    const result = streamObject({
      model: getModel(),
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
