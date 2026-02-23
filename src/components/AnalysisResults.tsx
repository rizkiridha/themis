import React, { useState } from 'react';
import {
  DesignFinding,
  DesignReviewResult,
  Finding,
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
  const [expandedFindings, setExpandedFindings] = useState<Set<number>>(new Set());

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

  const confidenceColor = results.confidence === 'High' 
    ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
    : results.confidence === 'Medium'
      ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
      : 'bg-orange-100 text-orange-700 border-orange-200';

  const platformLabel = platform === 'Mobile' 
    ? '📱 Mobile' 
    : platform === 'Tablet' 
      ? '📱 Tablet' 
      : '🖥️ Desktop';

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

  function toggleFinding(index: number) {
    setExpandedFindings(prev => {
      const next = new Set(prev);
      next.has(index) ? next.delete(index) : next.add(index);
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white sticky top-0 z-10">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 transition-colors"
        >
          <span>←</span>
          <span>Back to Setup</span>
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleCopyMd}
            className="h-7 px-3 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            {copied ? 'Copied!' : 'Copy MD'}
          </button>
          <button
            onClick={handleDownloadJSON}
            className="h-7 px-3 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            ↓ JSON
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Hero Section */}
        <div className="px-4 py-6 border-b border-gray-100 bg-gradient-to-br from-gray-50 to-white">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-lg font-bold text-gray-900 mb-1">{frameName}</h1>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{platformLabel}</span>
                <span>·</span>
                <span>{width}px</span>
              </div>
            </div>
            <div className={`px-3 py-2 rounded-lg border ${confidenceColor}`}>
              <div className="text-xs font-medium uppercase tracking-wide">Confidence</div>
              <div className="text-xl font-bold">{results.confidence}</div>
            </div>
          </div>

          {/* Overall Assessment */}
          <div className="bg-white rounded-lg border border-gray-100 p-4 shadow-sm">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Overall Assessment
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed">
              {results.overallAssessment}
            </p>
          </div>
        </div>

        {/* Layer Summaries */}
        <div className="px-4 py-4 grid grid-cols-3 gap-3 border-b border-gray-100">
          <div 
            className={`p-3 rounded-lg border cursor-pointer transition-all ${
              activeLayer === 'structural' 
                ? 'border-blue-300 bg-blue-50' 
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
            onClick={() => setActiveLayer(activeLayer === 'structural' ? 'all' : 'structural')}
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{layerStats.structural}</div>
            <div className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Structural</div>
            <div className="text-[11px] text-gray-400 mt-1 line-clamp-2">
              {results.structuralClarity.summary}
            </div>
          </div>

          <div 
            className={`p-3 rounded-lg border cursor-pointer transition-all ${
              activeLayer === 'cognitive' 
                ? 'border-violet-300 bg-violet-50' 
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
            onClick={() => setActiveLayer(activeLayer === 'cognitive' ? 'all' : 'cognitive')}
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{layerStats.cognitive}</div>
            <div className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Cognitive</div>
            <div className="text-[11px] text-gray-400 mt-1 line-clamp-2">
              {results.cognitiveEfficiency.summary}
            </div>
          </div>

          <div 
            className={`p-3 rounded-lg border cursor-pointer transition-all ${
              activeLayer === 'behavioral' 
                ? 'border-emerald-300 bg-emerald-50' 
                : 'border-gray-100 hover:border-gray-200 bg-white'
            }`}
            onClick={() => setActiveLayer(activeLayer === 'behavioral' ? 'all' : 'behavioral')}
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{layerStats.behavioral}</div>
            <div className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Behavioral</div>
            <div className="text-[11px] text-gray-400 mt-1 line-clamp-2">
              {results.behavioralConfidence.summary}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveLayer('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeLayer === 'all'
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Findings ({layerStats.total})
          </button>
          <button
            onClick={() => setActiveLayer('structural')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeLayer === 'structural'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Structural ({layerStats.structural})
          </button>
          <button
            onClick={() => setActiveLayer('cognitive')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeLayer === 'cognitive'
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Cognitive ({layerStats.cognitive})
          </button>
          <button
            onClick={() => setActiveLayer('behavioral')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeLayer === 'behavioral'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Behavioral ({layerStats.behavioral})
          </button>
        </div>

        {/* Findings List */}
        <div className="p-4 space-y-3">
          {filteredFindings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-gray-400">No findings in this layer</p>
            </div>
          ) : (
            filteredFindings.map((finding, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-2 top-0 bottom-0 w-1 rounded-full bg-gradient-to-b from-gray-200 to-gray-300" />
                <FindingCard finding={finding as DesignFinding & { layer?: string }} />
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-6 border-t border-gray-100 bg-gray-50">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-amber-500 text-lg">⚠️</span>
              <div>
                <p className="text-xs font-semibold text-amber-800 mb-1">
                  AI-Generated Analysis
                </p>
                <p className="text-[11px] text-amber-700 leading-relaxed">
                  Results may contain inaccuracies. Analysis quality depends on the context you provide. 
                  Always review findings critically and use your design judgment. This analysis is meant 
                  as a helpful perspective, not an authoritative verdict.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}