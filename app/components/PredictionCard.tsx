import { BatPrediction } from '@/app/actions/get-prediction';

interface PredictionCardProps {
  prediction: BatPrediction;
  isToday?: boolean;
}

export function PredictionCard({ prediction, isToday = false }: PredictionCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <div
      className={`rounded-lg border p-6 ${
        isToday
          ? 'border-purple-500 bg-purple-50 shadow-lg'
          : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {prediction.date}
            {isToday && (
              <span className="ml-2 text-sm text-purple-600">(Today)</span>
            )}
          </h3>
        </div>
        <div className="text-right">
          <div className={`text-4xl font-bold ${getScoreColor(prediction.score)}`}>
            {prediction.score}
          </div>
          <div className="text-sm text-gray-600">{getScoreLabel(prediction.score)}</div>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm text-gray-700">{prediction.explanation}</p>
      </div>

      <div className="mt-4 rounded bg-gray-100 p-3">
        <div className="text-xs font-semibold uppercase text-gray-500">
          Best Viewing Time
        </div>
        {prediction.bestTime &&
         prediction.bestTime !== 'N/A' &&
         prediction.bestTime !== '<UNKNOWN>' &&
         !prediction.bestTime.toLowerCase().includes('not recommended') &&
         !prediction.bestTime.toLowerCase().includes('not possible') ? (
          <div className="mt-1 text-sm text-gray-900">{prediction.bestTime}</div>
        ) : (
          <div className="mt-1 inline-block rounded-full bg-gray-300 px-3 py-1 text-xs font-medium text-gray-700">
            Unable to predict
          </div>
        )}
      </div>
    </div>
  );
}
