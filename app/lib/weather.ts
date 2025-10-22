// Weather.gov API integration for Austin, TX
// Congress Avenue Bridge coordinates: 30.2621° N, 97.7440° W

export interface WeatherPeriod {
  name: string;
  temperature: number;
  temperatureUnit: string;
  windSpeed: string;
  windDirection: string;
  shortForecast: string;
  detailedForecast: string;
  probabilityOfPrecipitation: {
    value: number | null;
  };
  isDaytime: boolean;
  startTime: string;
  endTime: string;
}

export interface WeatherData {
  periods: WeatherPeriod[];
  updated: string;
}

const AUSTIN_LAT = 30.2621;
const AUSTIN_LON = -97.7440;

/**
 * Fetches weather forecast from Weather.gov API
 * Returns 7-day forecast for Austin, TX (Congress Avenue Bridge location)
 */
export async function getWeatherForecast(): Promise<WeatherData> {
  try {
    // Step 1: Get the grid point for Austin coordinates
    const pointResponse = await fetch(
      `https://api.weather.gov/points/${AUSTIN_LAT},${AUSTIN_LON}`,
      {
        headers: {
          'User-Agent': '(BatRadar App, contact@batradar.app)',
        },
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );

    if (!pointResponse.ok) {
      throw new Error(`Weather.gov points API failed: ${pointResponse.status}`);
    }

    const pointData = await pointResponse.json();
    const forecastUrl = pointData.properties.forecast;

    // Step 2: Get the actual forecast
    const forecastResponse = await fetch(forecastUrl, {
      headers: {
        'User-Agent': '(BatRadar App, contact@batradar.app)',
      },
      next: { revalidate: 1800 }, // Cache for 30 minutes
    });

    if (!forecastResponse.ok) {
      throw new Error(`Weather.gov forecast API failed: ${forecastResponse.status}`);
    }

    const forecastData = await forecastResponse.json();

    return {
      periods: forecastData.properties.periods,
      updated: forecastData.properties.updated,
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw new Error('Failed to fetch weather data from Weather.gov');
  }
}

/**
 * Extracts evening/night periods from weather forecast
 * These are the relevant times for bat viewing
 */
export function getEveningForecasts(weatherData: WeatherData): WeatherPeriod[] {
  return weatherData.periods.filter(
    (period) => !period.isDaytime || period.name.toLowerCase().includes('night')
  );
}

/**
 * Formats weather data for LLM consumption
 */
export function formatWeatherForLLM(periods: WeatherPeriod[]): string {
  return periods
    .slice(0, 7) // Next 7 periods (roughly 3-4 days)
    .map(
      (period) =>
        `${period.name}: ${period.temperature}°${period.temperatureUnit}, ` +
        `Wind: ${period.windSpeed} ${period.windDirection}, ` +
        `Conditions: ${period.shortForecast}, ` +
        `Precip chance: ${period.probabilityOfPrecipitation?.value ?? 0}%`
    )
    .join('\n');
}
