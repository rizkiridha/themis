import React from 'react';
import { DesignFinding, Finding } from '../lib/types';

interface Props {
  finding: (DesignFinding & { layer?: string }) | Finding;
}

function isLegacyFinding(finding: any): finding is Finding {
  return finding && 'principle' in finding && 'severity' in finding;
}

export default function FindingCard({ finding }: Props) {
  if (isLegacyFinding(finding)) {
    return (
      <div className="rounded-lg border border-gray-100 bg-white p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-gray-700">
            {finding.principle}
          </span>
          <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
            {finding.severity}/5
          </span>
        </div>
        <p className="text-xs text-gray-600 mb-2">
          {finding.issue}
        </p>
        <div className="bg-gray-50 rounded p-2">
          <p className="text-[10px] font-medium text-gray-500 mb-1">Fix</p>
          <p className="text-xs text-gray-700">
            {finding.recommendation}
          </p>
        </div>
      </div>
    );
  }
  
  const findingLayer = (finding as DesignFinding & { layer?: string }).layer;
  const layerColor = findingLayer === 'Structural' 
    ? 'bg-blue-50 text-blue-600 border-blue-200'
    : findingLayer === 'Cognitive'
      ? 'bg-violet-50 text-violet-600 border-violet-200'
      : findingLayer === 'Behavioral'
        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
        : 'bg-gray-50 text-gray-600 border-gray-200';

  return (
    <div className="rounded-lg border border-gray-100 bg-white p-3">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-gray-800 flex-1 truncate">
          {finding.location}
        </span>
        {findingLayer && (
          <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${layerColor}`}>
            {findingLayer}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-600 mb-2">
        {finding.observation}
      </p>

      <p className="text-xs text-gray-500 mb-2">
        <span className="font-medium">Why:</span> {finding.whyItMatters}
      </p>

      <div className="bg-gray-50 rounded p-2">
        <p className="text-[10px] font-medium text-gray-500 mb-1">Refinement</p>
        <p className="text-xs text-gray-700">
          {finding.refinement}
        </p>
      </div>

      {finding.principleReference && (
        <p className="text-[9px] text-gray-400 mt-1.5 italic">
          Related: {finding.principleReference}
        </p>
      )}
    </div>
  );
}