# 🦇 BatRadar

An MVP app for predicting when bats will be visible at Congress Avenue Bridge in Austin, Texas. Uses real-time weather data and AI-powered predictions via AWS Bedrock.

## Features

- 7-day bat visibility predictions
- Weather-based analysis using Weather.gov API
- AI-powered predictions using AWS Bedrock (Claude)
- Responsive Next.js UI with Tailwind CSS
- No API keys required for weather data

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **AI**: AWS Bedrock via Vercel AI SDK
- **Weather**: Weather.gov API (free, no key required)
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure AWS Bedrock**:
   - Create an AWS account if you don't have one
   - Set up IAM credentials with Bedrock access
   - Copy `.env.example` to `.env` and add your AWS credentials:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and add your AWS credentials

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create a `.env` file with the following:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
```

## How It Works

1. Fetches 7-day weather forecast from Weather.gov for Austin, TX
2. Analyzes weather conditions (temperature, wind, precipitation, cloud cover)
3. Uses AWS Bedrock (Claude) to predict bat visibility based on:
   - Mexican free-tailed bat behavior patterns
   - Optimal weather conditions
   - Seasonal factors
4. Displays predictions with explanations and best viewing times

## Deployment

Deploy to Vercel:

```bash
vercel deploy
```

Make sure to add your environment variables in the Vercel dashboard.

## License

MIT
