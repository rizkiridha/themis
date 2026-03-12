import React, { useEffect, useRef, useState } from 'react';
import {
  DesignContext,
  DesignReviewResult,
  FrameData,
  ImagePayload,
  LLMProvider,
  Platform,
} from '../lib/types';
import { onPluginMessage, sendToPlugin } from '../lib/bridge';
import { callLLM, extractJSON } from '../lib/llm';
import {
  DESIGN_REVIEW_PROMPT,
  withDesignContext,
} from '../lib/prompts';
import AnalysisResults from './AnalysisResults';

interface Props {
  provider: LLMProvider;
  apiKey: string;
}

const PLATFORM_CONFIG: Record<Platform, string> = {
  Mobile:  'bg-blue-100 text-blue-600',
  Tablet:  'bg-violet-100 text-violet-600',
  Desktop: 'bg-gray-100 text-gray-500',
};

const USER_GOAL_PLACEHOLDER = `What is the user trying to accomplish on this screen?

Examples:
- "Browse and compare products before purchasing"
- "Complete a checkout form with shipping and payment info"
- "Filter and search through a dataset"
- "Set up account preferences and notifications"`;

function getPlatform(width: number): Platform {
  if (width <= 480) return 'Mobile';
  if (width <= 1024) return 'Tablet';
  return 'Desktop';
}

// Type guard to check if result is new DesignReviewResult format
function isDesignReviewResult(result: any): result is DesignReviewResult {
  return result && 'structuralClarity' in result && 'cognitiveEfficiency' in result;
}

export default function PageFeedback({ provider, apiKey }: Props) {
  const [frames, setFrames] = useState<FrameData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<{
    result: DesignReviewResult;
    frameName: string;
    platform: Platform;
    width: number;
  } | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [userGoal, setUserGoal] = useState('');
  const [designStage, setDesignStage] = useState<'wireframe' | 'beta' | 'production' | ''>('');
  const [constraints, setConstraints] = useState('');
  const [specificConcerns, setSpecificConcerns] = useState('');
  const [thinkingMessage, setThinkingMessage] = useState('');
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

  const THINKING_MESSAGES = [
    { msg: "Analyzing layout structure…", delay: 0 },
    { msg: "Checking UX patterns and flows…", delay: 2500 },
    { msg: "Evaluating cognitive load…", delay: 5500 },
    { msg: "Reviewing behavioral signals…", delay: 8500 },
    { msg: "Writing up findings…", delay: 11500 },
    { msg: "Polishing recommendations…", delay: 14500 },
    { msg: "Almost done…", delay: 17000 },
  ];

  // Cycle through thinking messages
  useEffect(() => {
    if (!isAnalyzing) {
      setThinkingMessage('');
      return;
    }

    const showNextMessage = (index: number) => {
      if (index >= THINKING_MESSAGES.length) return;
      setThinkingMessage(THINKING_MESSAGES[index].msg);
      setTimeout(() => showNextMessage(index + 1), THINKING_MESSAGES[index].delay);
    };

    showNextMessage(0);
  }, [isAnalyzing]);

  const pendingRef = useRef(0);
  const imagesRef = useRef<ImagePayload[]>([]);
  const currentFramesRef = useRef<FrameData[]>([]);
  const userGoalRef = useRef('');
  const designStageRef = useRef<DesignContext['stage']>(undefined);
  const constraintsRef = useRef<string[]>([]);
  const concernsRef = useRef<string[]>([]);

  useEffect(() => { userGoalRef.current = userGoal; }, [userGoal]);
  useEffect(() => { designStageRef.current = designStage || undefined; }, [designStage]);
  useEffect(() => { 
    constraintsRef.current = constraints.split('\n').filter(c => c.trim());
  }, [constraints]);
  useEffect(() => { 
    concernsRef.current = specificConcerns.split('\n').filter(c => c.trim());
  }, [specificConcerns]);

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

        checkAnalysisReady();
      } else if (msg.type === 'error') {
        setError(msg.message);
        setIsAnalyzing(false);
      }
    });
  }, [provider, apiKey]);

  function checkAnalysisReady() {
    if (imagesRef.current.length < pendingRef.current) return;

    // All data ready - proceed with analysis
    const images = [...imagesRef.current].sort((a, b) => {
      const ai = currentFramesRef.current.findIndex(f => f.id === a.frameId);
      const bi = currentFramesRef.current.findIndex(f => f.id === b.frameId);
      return ai - bi;
    });

    const basePrompt = DESIGN_REVIEW_PROMPT;

    try {
      const image = images[0];
      
      const frameData = currentFramesRef.current.find(f => f.id === image.frameId);
      const width = frameData?.width ?? 375;
      const platform = getPlatform(width);
      
      const designContext: DesignContext = {
        userGoal: userGoalRef.current,
        stage: designStageRef.current,
        constraints: constraintsRef.current,
        specificConcerns: concernsRef.current,
        context: `Frame: ${image.frameName}`,
      };
      
      const prompt = withDesignContext(basePrompt, {
        ...designContext,
        platform,
        width,
      });

      setProgress({ current: 1, total: 1 });

      callLLM(
        provider,
        apiKey,
        [{ data: image.imageBase64, mimeType: 'image/png' }],
        prompt
      ).then(raw => {
        const result = extractJSON(raw);
        
        if (isDesignReviewResult(result)) {
          setCurrentResult({
            result,
            frameName: image.frameName,
            platform,
            width,
          });
          setError(null);
        } else {
          setError('Invalid response format from LLM. Expected Design Review format.');
        }
      }).catch(err => {
        setError(err.message || 'Analysis failed');
      }).finally(() => {
        setIsAnalyzing(false);
      });
    } catch (err: any) {
      setError(err.message || 'Analysis failed');
      setIsAnalyzing(false);
    }
  }

  function handleAnalyze() {
    setHasAttemptedSubmit(true);
    if (!userGoal.trim()) return;
    if (!apiKey) {
      setError(`No API key set for ${provider}. Go to Settings.`);
      return;
    }
    if (frames.length === 0) return;

    currentFramesRef.current = frames;
    setIsAnalyzing(true);
    setCurrentResult(null);
    setError(null);
    imagesRef.current = [];
    pendingRef.current = 1;
    setProgress({ current: 0, total: 1 });

    const frameId = frames[0].id;
    sendToPlugin({ type: 'export-frame', frameId });
  }

  function handleBack() {
    setCurrentResult(null);
    setError(null);
    setProgress({ current: 0, total: 0 });
    // Refresh selection
    sendToPlugin({ type: 'get-selection' });
  }

  // Show results view if we have a result
  if (currentResult) {
    return (
      <AnalysisResults
        results={currentResult.result}
        frameName={currentResult.frameName}
        platform={currentResult.platform}
        width={currentResult.width}
        onBack={handleBack}
      />
    );
  }

  // Show input form
  return (
    <div className="flex flex-col h-full pb-4">
      {/* Controls */}
      <div className="p-4 space-y-4 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">
            Selected Frame
          </span>
          <button
            onClick={() => sendToPlugin({ type: 'get-selection' })}
            className="text-[11px] text-gray-400 hover:text-gray-700 transition-colors flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-gray-100"
          >
            <span className="inline-block">↺</span>
            <span>Refresh</span>
          </button>
        </div>

        {frames.length === 0 ? (
          <div className="text-xs text-gray-400 bg-gray-50 rounded-md p-4 text-center">
            Select a frame on the canvas to begin analysis
          </div>
        ) : (
          <div className="space-y-2">
            {frames.map(f => {
              const platform = getPlatform(f.width);
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 border border-gray-100"
                >
                  <div className="min-w-0">
                    <span className="text-sm font-medium text-gray-800 block truncate">{f.name}</span>
                    <span className="text-[10px] text-gray-400">{f.type}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-medium px-2 py-1 rounded ${PLATFORM_CONFIG[platform]}`}>
                      {platform}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* How analysis works — collapsible */}
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => setHowItWorksOpen(v => !v)}
            className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-gray-50 transition-colors"
          >
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">How it works</span>
            <span className="text-gray-400 text-[11px] transition-transform duration-200" style={{ display: 'inline-block', transform: howItWorksOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▾</span>
          </button>
          {howItWorksOpen && (
            <div className="px-3 pb-3 border-t border-gray-100">
              <p className="text-[11px] text-gray-500 leading-relaxed pt-2">
                Analyzes your frame using 18 UX heuristics across 3 layers: <strong className="font-medium text-gray-700">structural clarity</strong>, <strong className="font-medium text-gray-700">cognitive efficiency</strong>, and <strong className="font-medium text-gray-700">behavioral confidence</strong>. Powered by vision AI.
              </p>
            </div>
          )}
        </div>

        {/* User Goal Input — primary field */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 uppercase tracking-widest">
            User Goal
            <span className="text-red-500 font-bold leading-none">*</span>
          </label>
          <textarea
            value={userGoal}
            onChange={(e) => setUserGoal(e.target.value)}
            placeholder={USER_GOAL_PLACEHOLDER}
            disabled={isAnalyzing}
            className="w-full min-h-[100px] px-3 py-2.5 text-[13px] text-gray-800 bg-white border border-gray-300 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300 leading-relaxed transition-colors"
          />
          {hasAttemptedSubmit && !userGoal.trim() && (
            <p className="text-[11px] text-red-600 font-medium">
              User goal is required for contextual analysis
            </p>
          )}
        </div>

        {/* Optional context fields */}
        <div className="space-y-3 pt-1">
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Additional context (optional)</p>

          {/* Design Stage */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">
              Design Stage
            </label>
            <select
              value={designStage}
              onChange={(e) => setDesignStage(e.target.value as any)}
              disabled={isAnalyzing}
              className="w-full px-3 py-2 text-[12px] text-gray-600 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 transition-colors"
            >
              <option value="">Select stage…</option>
              <option value="wireframe">Wireframe</option>
              <option value="beta">Beta / Prototype</option>
              <option value="production">Production Ready</option>
            </select>
          </div>

          {/* Known Constraints */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">
              Known Constraints
            </label>
            <textarea
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g., Must work with existing component library, limited mobile space… (one per line)"
              disabled={isAnalyzing}
              className="w-full min-h-[56px] px-3 py-2 text-[12px] text-gray-600 bg-white border border-gray-200 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300 transition-colors"
            />
          </div>

          {/* Specific Concerns */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-gray-400">
              Specific Concerns
            </label>
            <textarea
              value={specificConcerns}
              onChange={(e) => setSpecificConcerns(e.target.value)}
              placeholder="Any specific areas you want feedback on? (one per line)"
              disabled={isAnalyzing}
              className="w-full min-h-[56px] px-3 py-2 text-[12px] text-gray-600 bg-white border border-gray-200 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300 transition-colors"
            />
          </div>
        </div>

        {error && (
          <div className="text-[12px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">{error}</div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={frames.length === 0 || isAnalyzing}
          className="w-full h-11 rounded-lg bg-gray-900 text-white text-[13px] font-semibold hover:bg-gray-800 active:bg-black disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isAnalyzing ? (
            <span className="flex items-center justify-center gap-2.5">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-white/90">{thinkingMessage || 'Analyzing…'}</span>
            </span>
          ) : (
            'Analyze Frame'
          )}
        </button>
      </div>
    </div>
  );
}