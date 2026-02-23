import React, { useEffect, useRef, useState } from 'react';
import {
  AnalysisMode,
  FrameData,
  FrameResult,
  ImagePayload,
  LLMProvider,
  Platform,
} from '../lib/types';
import { onPluginMessage, sendToPlugin } from '../lib/bridge';
import { callLLM, extractJSON } from '../lib/llm';
import {
  USABILITY_PROMPT,
  CRAFT_PROMPT,
  withContextAndPlatform,
} from '../lib/prompts';
import { downloadJSON, toMarkdown } from '../lib/export';
import FindingCard from './FindingCard';

interface Props {
  provider: LLMProvider;
  apiKey: string;
}

const SCORE_CONFIG: Record<number, { label: string; className: string }> = {
  1: { label: 'Critical',   className: 'bg-red-100 text-red-700' },
  2: { label: 'Major',      className: 'bg-orange-100 text-orange-700' },
  3: { label: 'Minor',      className: 'bg-yellow-100 text-yellow-700' },
  4: { label: 'Acceptable', className: 'bg-green-100 text-green-700' },
  5: { label: 'Excellent',  className: 'bg-emerald-100 text-emerald-700' },
};

const PLATFORM_CONFIG: Record<Platform, string> = {
  Mobile:  'bg-blue-100 text-blue-600',
  Tablet:  'bg-violet-100 text-violet-600',
  Desktop: 'bg-gray-100 text-gray-500',
};

const MODE_OPTIONS: { value: AnalysisMode; label: string; description: string }[] = [
  { 
    value: 'usability', 
    label: 'Usability',
    description: 'Task flow, clarity, error prevention'
  },
  { 
    value: 'craft', 
    label: 'Craft',
    description: 'Visual hierarchy, typography, spacing'
  },
];

const PROMPT_MAP: Record<AnalysisMode, string> = {
  usability: USABILITY_PROMPT,
  craft: CRAFT_PROMPT,
};

const CONTEXT_PLACEHOLDER = `e.g., "Product detail page for an e-commerce app where users can view item information, select variants, and add to cart."

Target users: Who will use this page? (e.g., first-time visitors, returning customers, specific personas)

User tasks: What should they accomplish here? (e.g., browse products, complete purchase, fill out a form)

Key requirements: Any constraints or must-haves? (e.g., must show stock availability, must work on mobile)`;

function getPlatform(width: number): Platform {
  if (width <= 480) return 'Mobile';
  if (width <= 1024) return 'Tablet';
  return 'Desktop';
}

export default function PageFeedback({ provider, apiKey }: Props) {
  const [frames, setFrames] = useState<FrameData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [frameResults, setFrameResults] = useState<FrameResult[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [expandedFrames, setExpandedFrames] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('usability');
  const [pageContext, setPageContext] = useState('');
  const [copied, setCopied] = useState(false);
  const [showContextHint, setShowContextHint] = useState(false);

  const pendingRef = useRef(0);
  const imagesRef = useRef<ImagePayload[]>([]);
  const currentFramesRef = useRef<FrameData[]>([]);
  const analysisModeRef = useRef<AnalysisMode>('usability');
  const contextRef = useRef('');

  useEffect(() => { analysisModeRef.current = analysisMode; }, [analysisMode]);
  useEffect(() => { contextRef.current = pageContext; }, [pageContext]);

  useEffect(() => {
    sendToPlugin({ type: 'get-selection' });

    return onPluginMessage(async msg => {
      if (msg.type === 'selection-result') {
        setFrames(msg.frames || []);
      } else if (msg.type === 'selection-changed') {
        if (msg.hasFrames) sendToPlugin({ type: 'get-selection' });
        else setFrames([]);
      } else if (msg.type === 'export-result') {
        imagesRef.current.push({
          frameId: msg.frameId,
          frameName: msg.frameName,
          imageBase64: msg.imageBase64,
        });

        if (imagesRef.current.length >= pendingRef.current) {
          // Sort to match original frame order
          const images = [...imagesRef.current].sort((a, b) => {
            const ai = currentFramesRef.current.findIndex(f => f.id === a.frameId);
            const bi = currentFramesRef.current.findIndex(f => f.id === b.frameId);
            return ai - bi;
          });

          const basePrompt = PROMPT_MAP[analysisModeRef.current];

          try {
            const results: FrameResult[] = [];

            for (let i = 0; i < images.length; i++) {
              const image = images[i];
              setProgress({ current: i + 1, total: images.length });

              const frameData = currentFramesRef.current.find(f => f.id === image.frameId);
              const width = frameData?.width ?? 375;
              const platform = getPlatform(width);
              const prompt = withContextAndPlatform(basePrompt, contextRef.current, platform, width);

              const raw = await callLLM(
                provider,
                apiKey,
                [{ data: image.imageBase64, mimeType: 'image/png' }],
                prompt
              );

              const frameResult: FrameResult = {
                frameId: image.frameId,
                frameName: image.frameName,
                platform,
                width,
                result: extractJSON(raw),
              };

              results.push(frameResult);
              // Expand each frame as it completes, progressively
              setFrameResults([...results]);
              setExpandedFrames(prev => new Set([...prev, image.frameId]));
            }

            setError(null);
          } catch (err: any) {
            setError(err.message || 'Analysis failed');
          } finally {
            setIsAnalyzing(false);
          }
        }
      } else if (msg.type === 'error') {
        setError(msg.message);
        setIsAnalyzing(false);
      }
    });
  }, [provider, apiKey]);

  function handleAnalyze() {
    if (!apiKey) {
      setError(`No API key set for ${provider}. Go to Settings.`);
      return;
    }
    if (frames.length === 0) return;

    currentFramesRef.current = frames;
    setIsAnalyzing(true);
    setFrameResults([]);
    setExpandedFrames(new Set());
    setError(null);
    imagesRef.current = [];
    pendingRef.current = frames.length;
    setProgress({ current: 0, total: frames.length });

    for (const frame of frames) {
      sendToPlugin({ type: 'export-frame', frameId: frame.id });
    }
  }

  function toggleFrame(frameId: string) {
    setExpandedFrames(prev => {
      const next = new Set(prev);
      next.has(frameId) ? next.delete(frameId) : next.add(frameId);
      return next;
    });
  }

  function handleCopyMd() {
    if (frameResults.length === 0) return;
    navigator.clipboard.writeText(toMarkdown(frameResults)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownloadJSON() {
    if (frameResults.length === 0) return;
    downloadJSON(frameResults);
  }

  const hasResults = frameResults.length > 0;
  const isMulti = progress.total > 1;
  const totalFindings = frameResults.reduce((acc, fr) => acc + fr.result.findings.length, 0);
  const avgScore = hasResults
    ? frameResults.reduce((acc, fr) => acc + fr.result.score, 0) / frameResults.length
    : 0;

  const currentMode = MODE_OPTIONS.find(m => m.value === analysisMode);

  return (
    <div className="flex flex-col h-full">
      {/* Controls */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
            Selected Frames
          </span>
          <button
            onClick={() => sendToPlugin({ type: 'get-selection' })}
            className="text-[10px] text-gray-400 hover:text-gray-600"
          >
            ↺ Refresh
          </button>
        </div>

        {frames.length === 0 ? (
          <div className="text-xs text-gray-400 bg-gray-50 rounded-md p-3 text-center">
            Select a frame on the canvas
          </div>
        ) : (
          <div className="space-y-1 max-h-24 overflow-y-auto">
            {frames.map(f => {
              const platform = getPlatform(f.width);
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-1.5"
                >
                  <span className="text-xs text-gray-700 truncate max-w-[180px]">{f.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded ${PLATFORM_CONFIG[platform]}`}>
                      {platform}
                    </span>
                    <span className="text-[10px] text-gray-400">{f.type}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mode selector */}
        <div className="space-y-1">
          <div className="flex rounded-md overflow-hidden border border-gray-200">
            {MODE_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setAnalysisMode(opt.value)}
                disabled={isAnalyzing}
                className={`flex-1 text-[10px] font-medium py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  analysisMode === opt.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-gray-400 px-1">
            {currentMode?.description}
          </p>
        </div>

        {/* Page Context Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
              Page Context
            </label>
            <button
              onClick={() => setShowContextHint(!showContextHint)}
              className="text-[10px] text-gray-400 hover:text-gray-600"
            >
              {showContextHint ? 'Hide hint' : 'Show hint'}
            </button>
          </div>
          
          <textarea
            value={pageContext}
            onChange={(e) => setPageContext(e.target.value)}
            placeholder={CONTEXT_PLACEHOLDER}
            disabled={isAnalyzing}
            className="w-full min-h-[80px] max-h-[160px] px-3 py-2 text-xs text-gray-700 bg-white border border-gray-200 rounded-md resize-y focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300"
          />
          
          {showContextHint && (
            <div className="text-[10px] text-gray-500 bg-gray-50 rounded-md px-3 py-2 space-y-1">
              <p><strong>Why this matters:</strong> Context helps the AI assess whether the design achieves its purpose. Without it, the AI can only guess what's intended.</p>
            </div>
          )}
          
          {pageContext.length > 0 && (
            <p className="text-[10px] text-gray-400 px-1">
              {pageContext.length} characters
            </p>
          )}
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={frames.length === 0 || isAnalyzing}
          className="w-full h-9 rounded-md bg-gray-900 text-white text-xs font-semibold hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isAnalyzing ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {isMulti && progress.current > 0
                ? `Analyzing ${progress.current} of ${progress.total}…`
                : 'Analyzing…'}
            </span>
          ) : (
            `Analyze ${frames.length > 1 ? `${frames.length} Frames` : 'Frame'}`
          )}
        </button>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-4">
        {!hasResults && !isAnalyzing && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <p className="text-xs text-gray-400">No analysis yet</p>
            <p className="text-[11px] text-gray-300 mt-1">Select a frame and click Analyze</p>
          </div>
        )}

        {!hasResults && isAnalyzing && (
          <div className="flex flex-col items-center justify-center h-full py-12">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mb-3" />
            <p className="text-xs text-gray-400">Analyzing with {provider}…</p>
          </div>
        )}

        {hasResults && (
          <div className="space-y-3">
            {/* AI Disclaimer Banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
              <div className="flex items-start gap-2">
                <span className="text-amber-500 text-sm">⚠️</span>
                <div>
                  <p className="text-xs font-medium text-amber-800">AI-Generated Analysis</p>
                  <p className="text-[11px] text-amber-700 leading-relaxed mt-0.5">
                    Results may contain inaccuracies. Analysis quality depends on the context you provide. 
                    Always review findings critically and use your design judgment.
                  </p>
                </div>
              </div>
            </div>

            {isMulti ? (
              /* ── Multi-frame: summary bar ── */
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-700">
                    {frameResults.length}
                    {isAnalyzing ? ` of ${progress.total}` : ''} frame{progress.total !== 1 ? 's' : ''}
                    {!isAnalyzing && ` · ${totalFindings} finding${totalFindings !== 1 ? 's' : ''}`}
                  </p>
                  {!isAnalyzing && (
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Avg score {avgScore.toFixed(1)} / 5
                    </p>
                  )}
                </div>
                {!isAnalyzing && (
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleCopyMd}
                      className="h-7 px-2.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      {copied ? 'Copied!' : 'Copy MD'}
                    </button>
                    <button
                      onClick={handleDownloadJSON}
                      className="h-7 px-2.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      ↓ JSON
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* ── Single frame: score + summary ── */
              <>
                <div className="flex items-start gap-3">
                  {(() => {
                    const fr = frameResults[0];
                    const scoreRound = Math.round(fr.result.score);
                    const cfg = SCORE_CONFIG[scoreRound] ?? SCORE_CONFIG[3];
                    return (
                      <>
                        <div className={`shrink-0 rounded-lg px-3 py-2 text-center min-w-[52px] ${cfg.className}`}>
                          <div className="text-xl font-bold leading-none">{fr.result.score.toFixed(1)}</div>
                          <div className="text-[9px] font-medium mt-0.5">{cfg.label}</div>
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <p className="text-xs font-semibold text-gray-700">
                            {fr.result.findings.length} finding{fr.result.findings.length !== 1 ? 's' : ''}
                            <span className={`ml-2 text-[9px] font-medium px-1.5 py-0.5 rounded ${PLATFORM_CONFIG[fr.platform]}`}>
                              {fr.platform}
                            </span>
                          </p>
                          {fr.result.summary && (
                            <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{fr.result.summary}</p>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
                <div className="flex justify-end gap-1.5">
                  <button
                    onClick={handleCopyMd}
                    className="h-7 px-2.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    {copied ? 'Copied!' : 'Copy MD'}
                  </button>
                  <button
                    onClick={handleDownloadJSON}
                    className="h-7 px-2.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    ↓ JSON
                  </button>
                </div>
              </>
            )}

            {/* Frame results */}
            {isMulti ? (
              <div className="space-y-2">
                {frameResults.map(fr => {
                  const scoreRound = Math.round(fr.result.score);
                  const scoreCfg = SCORE_CONFIG[scoreRound] ?? SCORE_CONFIG[3];
                  const isExpanded = expandedFrames.has(fr.frameId);
                  return (
                    <div key={fr.frameId} className="rounded-lg border border-gray-100 overflow-hidden">
                      <button
                        className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-gray-50 transition-colors"
                        onClick={() => toggleFrame(fr.frameId)}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] text-gray-400 shrink-0">{isExpanded ? '▾' : '▸'}</span>
                          <span className="text-xs font-semibold text-gray-800 truncate">{fr.frameName}</span>
                          <span className={`shrink-0 text-[9px] font-medium px-1.5 py-0.5 rounded ${PLATFORM_CONFIG[fr.platform]}`}>
                            {fr.platform}
                          </span>
                        </div>
                        <div className={`shrink-0 ml-2 rounded px-2 py-1 text-center ${scoreCfg.className}`}>
                          <div className="text-xs font-bold leading-none">{fr.result.score.toFixed(1)}</div>
                          <div className="text-[8px] font-medium">{scoreCfg.label}</div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-3 pb-3 border-t border-gray-50 space-y-2">
                          {fr.result.summary && (
                            <p className="text-[11px] text-gray-500 pt-2 leading-relaxed">{fr.result.summary}</p>
                          )}
                          {fr.result.findings.length === 0 ? (
                            <p className="text-xs text-gray-400 py-2 text-center">No issues found</p>
                          ) : (
                            fr.result.findings.map((f, i) => <FindingCard key={i} finding={f} />)
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* In-progress placeholder */}
                {isAnalyzing && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-gray-200">
                    <span className="w-3 h-3 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin shrink-0" />
                    <span className="text-xs text-gray-400">
                      Analyzing frame {progress.current} of {progress.total}…
                    </span>
                  </div>
                )}
              </div>
            ) : (
              /* Single frame findings list */
              <div className="space-y-2">
                {frameResults[0].result.findings.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-xs text-gray-500">No issues found — great work!</p>
                  </div>
                ) : (
                  frameResults[0].result.findings.map((f, i) => <FindingCard key={i} finding={f} />)
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
