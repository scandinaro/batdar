import { Suspense } from 'react';
import { getBatPredictions } from '@/app/actions/get-prediction';
import { PredictionCard } from '@/app/components/PredictionCard';
import { LoadingState } from '@/app/components/LoadingState';
import { ErrorState } from '@/app/components/ErrorState';

async function PredictionsContent() {
  const result = await getBatPredictions();

  if (result.error) {
    return <ErrorState error={result.error} />;
  }

  if (result.predictions.length === 0) {
    return <ErrorState error="No predictions available" />;
  }

  const todayPrediction = result.predictions[0];
  const upcomingPredictions = result.predictions.slice(1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white sm:text-6xl">
            🦇 BatRadar
          </h1>
          <p className="mt-4 text-xl text-purple-200">
            Austin Bat Visibility Predictions
          </p>
          <p className="mt-2 text-sm text-purple-300">
            Congress Avenue Bridge • Austin, Texas
          </p>
          <p className="mt-4 text-xs text-purple-400">
            Sponsored by <span className="font-semibold text-pink-300">Cameo</span>
          </p>
        </div>

        {/* Today's Prediction - Featured */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-semibold text-white">
            Today&apos;s Prediction
          </h2>
          <PredictionCard prediction={todayPrediction} isToday={true} />
        </div>

        {/* 7-Day Forecast */}
        {upcomingPredictions.length > 0 && (
          <div>
            <h2 className="mb-4 text-2xl font-semibold text-white">
              Upcoming Week
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingPredictions.map((prediction) => (
                <PredictionCard
                  key={prediction.date}
                  prediction={prediction}
                />
              ))}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-12 rounded-lg border border-purple-400 bg-purple-800 bg-opacity-50 p-6 text-purple-100">
          <h3 className="font-semibold text-white">About the Predictions</h3>
          <p className="mt-2 text-sm">
            Predictions are based on weather conditions (temperature, wind,
            precipitation) and Mexican free-tailed bat behavior patterns. Bats
            typically emerge 20-30 minutes after sunset during their season
            (March-November).
          </p>
          <p className="mt-2 text-sm">
            Best viewing conditions: 70-85°F, light winds (&lt;10 mph), clear
            skies, no precipitation.
          </p>
          <p className="mt-4 border-t border-purple-400 pt-4 text-center text-xs text-purple-300">
            Proudly sponsored by <span className="font-semibold text-pink-300">Cameo</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PredictionsContent />
    </Suspense>
  );
}
