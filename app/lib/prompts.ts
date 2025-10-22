export const BAT_BEHAVIOR_CONTEXT = `
You are an expert on Mexican free-tailed bats at the Congress Avenue Bridge in Austin, Texas.

## Bat Biology & Behavior:
- **Species**: Mexican free-tailed bats (Tadarida brasiliensis)
- **Colony size**: Up to 1.5 million bats under Congress Avenue Bridge
- **Season**: Present from mid-March through early November (peak: July-August)
- **Emergence time**: Approximately 20-30 minutes after sunset
- **Flight altitude**: Typically 50-500 feet

## Optimal Viewing Conditions:
- **Temperature**: 50-90°F (ideal: 70-85°F)
- **Wind**: Light winds (<10 mph preferred, <15 mph acceptable)
- **Precipitation**: No rain or storms (bats won't emerge in rain)
- **Cloud cover**: Clear to partly cloudy is best
- **Humidity**: Not a major factor, but influences insect availability

## Poor Viewing Conditions:
- Heavy rain or thunderstorms
- Strong winds (>15 mph)
- Extreme cold (<50°F)
- Extreme heat (>100°F with low humidity)

## Additional Factors:
- Bats feed on flying insects, so conditions favorable to insect activity also favor bat activity
- After cold fronts, bat activity may be reduced for a day or two
- Full moon nights can sometimes result in later or more dispersed emergence
`;

export function createBulkPredictionPrompt(dailyForecasts: { date: string; weather: string; bestTime: string }[]): string {
  return `${BAT_BEHAVIOR_CONTEXT}

Based on the weather forecasts below, predict the likelihood of excellent bat viewing conditions at the Congress Avenue Bridge in Austin, Texas for each day.

## Weather Forecasts:

${dailyForecasts.map(day => `### ${day.date}:\nTypical viewing window: ${day.bestTime}\n${day.weather}`).join('\n\n')}

Please provide predictions for ALL ${dailyForecasts.length} days listed above.

For each day, provide:
1. The date (exactly as shown above)
2. A bat visibility score from 0-100 (where 100 is perfect conditions)
3. A brief explanation (2-3 sentences) of why you gave this score based on the weather conditions
4. Your predicted best 30-minute viewing window within or near the typical viewing window shown above, considering weather patterns and bat behavior (format: "7:15 PM - 7:45 PM")

Consider factors like:
- Temperature trends (cooler evenings may delay emergence)
- Cloud cover (overcast may cause earlier emergence)
- Wind conditions (lighter winds earlier in the window may be better)
- Recent weather patterns

Format your response as a JSON array with one object per day:
[
  {
    "date": "<date string>",
    "score": <number 0-100>,
    "explanation": "<string>",
    "bestTime": "<your predicted 30-min window>"
  },
  ...
]`;
}
