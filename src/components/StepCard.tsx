import React, { useState } from 'react';
import { E2EStep } from '../lib/types';
import FindingCard from './FindingCard';

interface Props {
  step: E2EStep;
  isActive?: boolean;
}

export default function StepCard({ step, isActive }: Props) {
  const [expanded, setExpanded] = useState(false);

  const statusIcon = step.isComplete
    ? '✓'
    : step.isStuck
    ? '⚠'
    : isActive
    ? '⟳'
    : '→';

  const statusColor = step.isComplete
    ? 'text-green-600'
    : step.isStuck
    ? 'text-yellow-600'
    : isActive
    ? 'text-blue-600'
    : 'text-gray-400';

  return (
    <div className={`rounded-lg border p-3 ${isActive ? 'border-blue-200 bg-blue-50/40' : 'border-gray-100 bg-white'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-[10px] font-medium text-gray-400">Step {step.stepNumber}</span>
            {step.findings.length > 0 && (
              <span className="text-[10px] bg-orange-100 text-orange-600 px-1.5 py-0 rounded-full">
                {step.findings.length} issue{step.findings.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <p className="text-xs font-semibold text-gray-800 truncate">{step.frameName}</p>
          {step.elementClicked && (
            <p className="text-[11px] text-gray-500 mt-0.5">
              Clicked: <span className="font-medium text-gray-700">"{step.elementClicked}"</span>
            </p>
          )}
        </div>
        <span className={`text-sm font-bold ${statusColor}`}>{statusIcon}</span>
      </div>

      {step.agentReasoning && (
        <p className="text-[11px] text-gray-400 mt-1.5 italic leading-relaxed line-clamp-2">
          {step.agentReasoning}
        </p>
      )}

      {step.findings.length > 0 && (
        <button
          className="mt-2 text-[10px] text-blue-600 underline"
          onClick={() => setExpanded(e => !e)}
        >
          {expanded ? 'Hide findings' : `View ${step.findings.length} finding${step.findings.length !== 1 ? 's' : ''}`}
        </button>
      )}

      {expanded && step.findings.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {step.findings.map((f, i) => (
            <FindingCard key={i} finding={f} />
          ))}
        </div>
      )}
    </div>
  );
}
