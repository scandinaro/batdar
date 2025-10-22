'use client';

import { useEffect } from 'react';
import { experimental_useObject as useObject } from 'ai/react';
import { predictionSchema } from '@/app/lib/schemas';
import { PredictionCard } from './PredictionCard';
import { ErrorState } from './ErrorState';

export function PredictionsClient() {
  const { object, error, isLoading, submit } = useObject({
    api: '/api/predictions',
    schema: predictionSchema,
  });

  useEffect(() => {
    submit({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return <ErrorState error={error.message || 'Failed to load predictions'} />;
  }

  const predictions = (object?.predictions || []).filter(
    (p): p is { date: string; score: number; explanation: string; bestTime: string } =>
      p !== undefined && p.date !== undefined && p.score !== undefined && p.explanation !== undefined && p.bestTime !== undefined
  );
  const todayPrediction = predictions[0];
  const upcomingPredictions = predictions.slice(1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white sm:text-6xl">
            🦇 Batdar
          </h1>
          <p className="mt-4 text-xl text-purple-200">
            Austin Bat Visibility Predictions
          </p>
          <p className="mt-2 text-sm text-purple-300">
            Congress Avenue Bridge • Austin, Texas
          </p>

          {/* Fun Description */}
          <div className="mx-auto mt-6 max-w-2xl rounded-lg border-2 border-purple-400 bg-purple-800 bg-opacity-40 p-4 backdrop-blur-sm">
            <p className="text-sm font-semibold leading-relaxed text-purple-100 sm:text-base">
              🚀 The world&apos;s <span className="text-pink-300">FIRST</span> Generative AI-powered
              bat flight predictor! 🤖✨ Making us the most <span className="text-yellow-300">reliable</span> source
              for bat flight intel in ATX. <span className="text-green-300">1.5 million bats</span> can&apos;t be wrong! 🦇💯
            </p>
          </div>

          <p className="mt-4 text-xs text-purple-400">
            Sponsored by <span className="font-semibold text-pink-300">Cameo</span>
          </p>
        </div>

        {/* Today's Prediction - Featured */}
        {todayPrediction ? (
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-semibold text-white">
              Today&apos;s Prediction
            </h2>
            <PredictionCard prediction={todayPrediction} isToday={true} />
          </div>
        ) : (
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-semibold text-white">
              Today&apos;s Prediction
            </h2>
            <div className="rounded-lg border border-purple-500 bg-purple-50 p-6">
              <div className="animate-pulse">
                <div key="skeleton-1" className="h-6 w-1/3 rounded bg-gray-300"></div>
                <div key="skeleton-2" className="mt-4 h-4 w-full rounded bg-gray-300"></div>
                <div key="skeleton-3" className="mt-2 h-4 w-5/6 rounded bg-gray-300"></div>
              </div>
            </div>
          </div>
        )}

        {/* 7-Day Forecast */}
        <div>
          <h2 className="mb-4 text-2xl font-semibold text-white">
            Upcoming Week
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingPredictions.map((prediction, index) => (
              <PredictionCard
                key={prediction.date || `prediction-${index}`}
                prediction={prediction}
              />
            ))}
            {/* Show loading placeholders for remaining days */}
            {isLoading &&
              Array.from({ length: Math.max(0, 6 - upcomingPredictions.length) }).map(
                (_, i) => (
                  <div
                    key={`loading-${i}`}
                    className="rounded-lg border border-gray-200 bg-white p-6"
                  >
                    <div className="animate-pulse">
                      <div key={`skel-${i}-1`} className="h-6 w-1/2 rounded bg-gray-300"></div>
                      <div key={`skel-${i}-2`} className="mt-4 h-4 w-full rounded bg-gray-300"></div>
                      <div key={`skel-${i}-3`} className="mt-2 h-4 w-4/5 rounded bg-gray-300"></div>
                    </div>
                  </div>
                )
              )}
          </div>
        </div>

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
