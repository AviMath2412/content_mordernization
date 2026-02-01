// frontend/components/moderation/ModerationResult.tsx
import { ModerationResponse } from '../api/moderation-api';
import RiskIndicator from './RiskIndicator';

export default function ModerationResult({ result }: { result: ModerationResponse }) {
  const getVerdictStyle = () => {
    switch (result.verdict) {
      case 'Safe': return 'bg-green-100 text-green-800 border-green-300';
      case 'Toxic': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'High Risk': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className={`p-4 rounded-lg border ${getVerdictStyle()}`}>
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-lg">Moderation Result</h3>
        <span className="px-2 py-1 rounded text-xs font-medium bg-white">
          {result.verdict}
        </span>
      </div>
      
      <RiskIndicator score={result.toxicity_score} />
      
      <div className="mt-4 p-3 bg-white rounded border">
        <p className="text-gray-700 italic">"{result.text}"</p>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        {result.verdict === 'Safe' 
          ? '✅ Content appears safe for public sharing.'
          : result.verdict === 'Toxic'
          ? '⚠️ Consider revising before posting.'
          : '🚫 This content violates community guidelines.'}
      </div>
    </div>
  );
}