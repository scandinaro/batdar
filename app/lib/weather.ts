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
 * Calculates sunset time for Austin, TX for a given date
 * Uses simplified sunrise equation for latitude 30.2621° N
 */
export function calculateSunsetTime(date: Date): string {
  const latitude = 30.2621; // Austin, TX
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);

  // Solar declination (angle of sun)
  const declination = -23.45 * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
  const declinationRad = declination * (Math.PI / 180);
  const latitudeRad = latitude * (Math.PI / 180);

  // Hour angle at sunset
  const hourAngle = Math.acos(-Math.tan(latitudeRad) * Math.tan(declinationRad));

  // Solar noon is approximately 12:00 in local solar time
  // Austin is at -97.74° longitude, Central Time (UTC-6 in summer, UTC-5 in winter)
  // Approximation: sunset = 12 + hour angle in hours + longitude correction
  const sunsetSolarTime = 12 + (hourAngle * 12 / Math.PI);

  // Adjust for Austin's longitude (-97.74°)
  // Central Standard Time is based on -90° longitude
  const longitudeCorrection = (90 - 97.74) / 15; // ~-0.516 hours

  // Add correction + adjust to local time (approximate)
  let sunsetLocal = sunsetSolarTime + longitudeCorrection;

  // Austin is UTC-6 (summer) or UTC-5 (winter)
  // October is typically still in CDT (UTC-5), adjust accordingly
  // This is a rough approximation
  const month = date.getMonth();
  if (month >= 3 && month < 11) { // Roughly DST period
    sunsetLocal += 1; // CDT adjustment
  }

  const hours = Math.floor(sunsetLocal);
  const minutes = Math.round((sunsetLocal - hours) * 60);

  const displayHours = hours > 12 ? hours - 12 : hours;
  const period = hours >= 12 ? 'PM' : 'AM';

  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

/**
 * Calculates best bat viewing time (30-45 min after sunset)
 * Uses approximate sunset times for Austin, TX throughout the year
 */
export function calculateBatViewingTime(date: Date): string {
  // Approximate sunset times for Austin, TX (in 24-hour format)
  // Based on actual data from timeanddate.com
  const month = date.getMonth(); // 0-11
  const day = date.getDate();

  // Rough sunset time in hours (24-hour format) for middle of each month
  const sunsetByMonth = [
    17.75,  // Jan: ~5:45 PM
    18.25,  // Feb: ~6:15 PM
    18.75,  // Mar: ~6:45 PM (DST starts)
    19.25,  // Apr: ~7:15 PM
    19.75,  // May: ~7:45 PM
    20.25,  // Jun: ~8:15 PM
    20.25,  // Jul: ~8:15 PM
    19.95,  // Aug: ~7:57 PM
    19.40,  // Sep: ~7:24 PM
    18.80,  // Oct: ~6:48 PM
    17.50,  // Nov: ~5:30 PM (DST ends)
    17.40,  // Dec: ~5:24 PM
  ];

  let sunsetHours = sunsetByMonth[month];

  // Add 30-45 minutes for bat emergence
  const batTimeStart = sunsetHours + 0.5;  // 30 minutes after sunset
  const batTimeEnd = sunsetHours + 0.75;   // 45 minutes after sunset

  const formatTime = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    const displayH = h > 12 ? h - 12 : (h === 0 ? 12 : h);
    const period = h >= 12 ? 'PM' : 'AM';
    return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return `${formatTime(batTimeStart)} - ${formatTime(batTimeEnd)}`;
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
