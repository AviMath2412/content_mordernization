import { ModerationResponse } from '../api/moderation-api';

export default function RiskIndicator({ score }: { score: number }) {
  const percentage = Math.min(100, Math.round(score * 100));
  let color = 'bg-green-500';
  if (score > 0.8) color = 'bg-red-500';
  else if (score > 0.5) color = 'bg-yellow-500';

  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5">
      <div 
        className={`h-2.5 rounded-full ${color} transition-all duration-500`}
        style={{ width: `${percentage}%` }}
      />
      <p className="text-sm mt-1 text-gray-600">{percentage}% Toxicity</p>
    </div>
  );
}