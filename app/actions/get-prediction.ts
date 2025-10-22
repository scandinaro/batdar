'use server';

import { generateText } from 'ai';
import { getModel } from '@/app/lib/bedrock';
import { getWeatherForecast, formatWeatherForLLM } from '@/app/lib/weather';
import { createBulkPredictionPrompt } from '@/app/lib/prompts';

export interface BatPrediction {
  score: number;
  explanation: string;
  bestTime: string;
  date: string;
}

export interface PredictionResult {
  predictions: BatPrediction[];
  error?: string;
}

/**
 * Server action to get bat visibility predictions for the next 7 days
 * Uses a single LLM call for all days to improve performance
 */
export async function getBatPredictions(): Promise<PredictionResult> {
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
        bestTime: 'N/A', // Placeholder - not used in this legacy action
      }));

    // Generate predictions for all days in a single call
    const prompt = createBulkPredictionPrompt(dailyForecasts);

    const { text } = await generateText({
      model: getModel(),
      prompt,
      temperature: 0.3, // Lower temperature for more consistent predictions
    });

    // Parse JSON array response from LLM
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Failed to parse predictions from LLM response');
    }

    const predictions = JSON.parse(jsonMatch[0]) as BatPrediction[];

    // Validate we got all predictions
    if (predictions.length === 0) {
      throw new Error('No predictions returned from LLM');
    }

    return { predictions };
  } catch (error) {
    console.error('Error in getBatPredictions:', error);
    return {
      predictions: [],
      error: error instanceof Error ? error.message : 'Failed to generate predictions',
    };
  }
}
