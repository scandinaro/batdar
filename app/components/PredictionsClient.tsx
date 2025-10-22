'use client';

import { useEffect, useState } from 'react';
import { readStreamableValue } from 'ai/rsc';
import { PredictionCard } from './PredictionCard';
import { LoadingState } from './LoadingState';
import { ErrorState } from './ErrorState';

interface BatPrediction {
  date: string;
  score: number;
  explanation: string;
  bestTime: string;
}

interface PredictionsData {
  predictions: BatPrediction[];
}

export function PredictionsClient() {
  const [predictions, setPredictions] = useState<BatPrediction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPredictions() {
      try {
        const response = await fetch('/api/predictions');

        if (!response.ok) {
          throw new Error('Failed to fetch predictions');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        if (!reader) {
          throw new Error('No reader available');
        }

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            // Try to parse final buffer
            if (buffer.trim()) {
              try {
                const data = JSON.parse(buffer) as PredictionsData;
                if (data.predictions) {
                  setPredictions(data.predictions);
                }
              } catch (e) {
                console.error('Failed to parse final JSON:', e);
              }
            }
            setIsLoading(false);
            break;
          }

          buffer += decoder.decode(value, { stream: true });

          // Try to parse partial/complete JSON as it comes in
          try {
            const data = JSON.parse(buffer) as PredictionsData;
            if (data.predictions && data.predictions.length > 0) {
              setPredictions(data.predictions);
            }
          } catch (e) {
            // JSON not complete yet, continue buffering
          }
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load predictions');
        setIsLoading(false);
      }
    }

    fetchPredictions();
  }, []);

  if (error) {
    return <ErrorState error={error} />;
  }

  const todayPrediction = predictions[0];
  const upcomingPredictions = predictions.slice(1);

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
                <div className="h-6 w-1/3 rounded bg-gray-300"></div>
                <div className="mt-4 h-4 w-full rounded bg-gray-300"></div>
                <div className="mt-2 h-4 w-5/6 rounded bg-gray-300"></div>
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
            {upcomingPredictions.map((prediction) => (
              <PredictionCard
                key={prediction.date}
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
                      <div className="h-6 w-1/2 rounded bg-gray-300"></div>
                      <div className="mt-4 h-4 w-full rounded bg-gray-300"></div>
                      <div className="mt-2 h-4 w-4/5 rounded bg-gray-300"></div>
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
