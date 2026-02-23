import React, { useState } from 'react';
import { DesignFinding, Finding } from '../lib/types';

const SEVERITY_CONFIG: Record<number, { label: string; borderClass: string; labelClass: string }> = {
  1: { label: 'Critical',    borderClass: 'border-l-red-400',    labelClass: 'text-red-500' },
  2: { label: 'Major',       borderClass: 'border-l-orange-400', labelClass: 'text-orange-500' },
  3: { label: 'Minor',       borderClass: 'border-l-yellow-400', labelClass: 'text-yellow-600' },
  4: { label: 'Acceptable',  borderClass: 'border-l-green-400',  labelClass: 'text-green-600' },
  5: { label: 'Excellent',   borderClass: 'border-l-emerald-400',labelClass: 'text-emerald-600' },
};

const CONFIDENCE_CONFIG: Record<string, { label: string; className: string }> = {
  'High': { label: 'High confidence', className: 'bg-blue-100 text-blue-600' },
  'Medium': { label: 'Medium confidence', className: 'bg-gray-100 text-gray-600' },
  'Low': { label: 'Low confidence', className: 'bg-orange-100 text-orange-600' },
};

interface Props {
  finding: DesignFinding | Finding;
}

// Type guard to check if it's the old Finding format
function isLegacyFinding(finding: DesignFinding | Finding): finding is Finding {
  return 'principle' in finding && 'severity' in finding;
}

export default function FindingCard({ finding }: Props) {
  const [expanded, setExpanded] = useState(false);
  
  if (isLegacyFinding(finding)) {
    // Legacy format
    const config = SEVERITY_CONFIG[finding.severity] ?? SEVERITY_CONFIG[3];
    const confidenceConfig = finding.confidence ? CONFIDENCE_CONFIG[finding.confidence] : null;

    return (
      <div
        className={`rounded-lg border border-gray-100 border-l-4 ${config.borderClass} bg-white transition-colors ${!expanded ? 'hover:border-gray-200' : ''}`}
      >
        <div className="p-4">
          {/* Header: Principle + Badges */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h4 className="text-sm font-semibold text-gray-800 leading-tight flex-1">
              {finding.principle}
            </h4>
            <div className="flex items-center gap-1.5 shrink-0">
              {confidenceConfig && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${confidenceConfig.className}`}>
                  {confidenceConfig.label}
                </span>
              )}
              <span className={`text-[11px] font-semibold ${config.labelClass}`}>
                {config.label}
              </span>
            </div>
          </div>

          {/* Problem Section */}
          <div className="mb-3">
            <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mb-1">
              Problem
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              {finding.issue}
            </p>
            {finding.location && (
              <p className="text-xs text-gray-400 mt-1.5">
                Location: {finding.location}
              </p>
            )}
          </div>

          {/* Solution Section - Always Visible */}
          <div className="bg-gray-50 rounded-md p-3">
            <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mb-1.5">
              Suggested Fix
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">
              {finding.recommendation}
            </p>
          </div>

          {/* Expand toggle for longer recommendations */}
          {finding.recommendation.length > 120 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
            >
              <span>{expanded ? '▴ Show less' : '▾ Show full recommendation'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }
  
  // New DesignFinding format
  return (
    <div
      className="rounded-lg border border-gray-100 border-l-4 border-l-gray-400 bg-white transition-colors hover:border-gray-200"
    >
      <div className="p-4">
        {/* Header: Location */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h4 className="text-sm font-semibold text-gray-800 leading-tight flex-1">
            {finding.location}
          </h4>
        </div>

        {/* Observation Section */}
        <div className="mb-3">
          <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mb-1">
            Observation
          </p>
          <p className="text-sm text-gray-700 leading-relaxed">
            {finding.observation}
          </p>
        </div>

        {/* Why it matters Section */}
        <div className="mb-3">
          <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mb-1">
            Why it matters
          </p>
          <p className="text-sm text-gray-700 leading-relaxed">
            {finding.whyItMatters}
          </p>
        </div>

        {/* Refinement Section - Always Visible */}
        <div className="bg-gray-50 rounded-md p-3">
          <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wide mb-1.5">
            Suggested refinement
          </p>
          <p className="text-sm text-gray-700 leading-relaxed">
            {finding.refinement}
          </p>
        </div>

        {/* Optional principle reference */}
        {finding.principleReference && (
          <p className="text-[10px] text-gray-400 mt-2 italic">
            Related: {finding.principleReference}
          </p>
        )}
      </div>
    </div>
  );
}