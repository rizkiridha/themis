import React, { useState } from 'react';
import {
  DesignFinding,
  DesignReviewResult,
  Platform,
} from '../lib/types';
import FindingCard from './FindingCard';
import { downloadJSON, toMarkdown } from '../lib/export';

interface Props {
  results: DesignReviewResult;
  frameName: string;
  platform: Platform;
  width: number;
  onBack: () => void;
}

export default function AnalysisResults({
  results,
  frameName,
  platform,
  width,
  onBack,
}: Props) {
  const [activeLayer, setActiveLayer] = useState<'all' | 'structural' | 'cognitive' | 'behavioral'>('all');
  const [copied, setCopied] = useState(false);

  const allFindings: (DesignFinding & { layer: string; index: number })[] = [
    ...results.structuralClarity.findings.map((f, i) => ({ ...f, layer: 'Structural', index: i })),
    ...results.cognitiveEfficiency.findings.map((f, i) => ({ ...f, layer: 'Cognitive', index: i + results.structuralClarity.findings.length })),
    ...results.behavioralConfidence.findings.map((f, i) => ({ ...f, layer: 'Behavioral', index: i + results.structuralClarity.findings.length + results.cognitiveEfficiency.findings.length })),
  ];

  const filteredFindings = activeLayer === 'all' 
    ? allFindings 
    : allFindings.filter(f => f.layer.toLowerCase() === activeLayer);

  const layerStats = {
    structural: results.structuralClarity.findings.length,
    cognitive: results.cognitiveEfficiency.findings.length,
    behavioral: results.behavioralConfidence.findings.length,
    total: allFindings.length,
  };

  const confidenceConfig = results.confidence === 'High' 
    ? { label: 'High', bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' }
    : results.confidence === 'Medium'
      ? { label: 'Medium', bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' }
      : { label: 'Low', bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' };

  function handleCopyMd() {
    navigator.clipboard.writeText(toMarkdown([{
      frameId: '',
      frameName,
      platform,
      width,
      result: results,
    }])).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownloadJSON() {
    downloadJSON([{
      frameId: '',
      frameName,
      platform,
      width,
      result: results,
    }]);
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 bg-white shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-900 transition-colors"
        >
          <span>←</span>
          <span>Back</span>
        </button>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyMd}
            className="h-6 px-2 rounded text-[10px] font-medium bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
          >
            {copied ? '✓' : 'Copy'}
          </button>
          <button
            onClick={handleDownloadJSON}
            className="h-6 px-2 rounded text-[10px] font-medium bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
          >
            ↓
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Main Info Section - Compact */}
        <div className="px-3 py-3 border-b border-gray-100">
          {/* Title + Confidence in one row */}
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-sm font-semibold text-gray-900 truncate flex-1 mr-2">
              {frameName}
            </h1>
            <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-medium ${confidenceConfig.bg} ${confidenceConfig.text}`}>
              {confidenceConfig.label} confidence
            </span>
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-3">
            <span>{platform}</span>
            <span>·</span>
            <span>{width}px</span>
          </div>

          {/* Overall Assessment - Collapsible */}
          <div className="bg-gray-50 rounded-lg p-2.5">
            <p className="text-xs text-gray-600 leading-relaxed">
              {results.overallAssessment}
            </p>
          </div>
        </div>

        {/* Layer Summary - Compact Pills */}
        <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2">
          <span className="text-[10px] font-medium text-gray-400 shrink-0">Findings:</span>
          <button
            onClick={() => setActiveLayer('structural')}
            className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
              activeLayer === 'structural'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Structural ({layerStats.structural})
          </button>
          <button
            onClick={() => setActiveLayer('cognitive')}
            className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
              activeLayer === 'cognitive'
                ? 'bg-violet-100 text-violet-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Cognitive ({layerStats.cognitive})
          </button>
          <button
            onClick={() => setActiveLayer('behavioral')}
            className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
              activeLayer === 'behavioral'
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Behavioral ({layerStats.behavioral})
          </button>
        </div>

        {/* Findings List - Cleaner layout */}
        <div className="p-3 space-y-2">
          {filteredFindings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-xs text-gray-400">No findings in this category</p>
            </div>
          ) : (
            filteredFindings.map((finding, idx) => (
              <FindingCard key={idx} finding={finding as DesignFinding & { layer?: string }} />
            ))
          )}
        </div>

        {/* Disclaimer Footer */}
        <div className="px-3 py-3 border-t border-gray-100 bg-gray-50">
          <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
            <p className="text-[10px] text-amber-700 leading-tight">
              <span className="font-medium">AI-Generated:</span> Results may contain inaccuracies. 
              Always use your design judgment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}