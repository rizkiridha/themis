import React, { useEffect, useRef, useState } from 'react';
import {
  DesignContext,
  DesignReviewResult,
  FrameData,
  ImagePayload,
  LLMProvider,
  Platform,
  FrameSpecs,
  AnalysisResult,
} from '../lib/types';
import { onPluginMessage, sendToPlugin } from '../lib/bridge';
import { callLLM, extractJSON } from '../lib/llm';
import {
  DESIGN_REVIEW_PROMPT,
  withDesignContext,
} from '../lib/prompts';
import AnalysisResults from './AnalysisResults';

function formatSpecsForPrompt(specs: FrameSpecs | null | undefined): string {
  if (!specs) return '';
  
  let output = '';
  
  // Layout
  if (specs.layoutMode) {
    output += `\n📐 Layout: ${specs.layoutMode} | Primary: ${specs.primaryAxisSizing} | Counter: ${specs.counterAxisSizing}`;
    output += `\n   Spacing: ${specs.itemSpacing ?? 'N/A'}px | Padding: ${specs.paddingTop}/${specs.paddingRight}/${specs.paddingBottom}/${specs.paddingLeft}`;
  }
  
  // Colors
  if (specs.fills.length > 0) {
    const colors = specs.fills.map(f => f.color).filter(Boolean).join(', ');
    if (colors) output += `\n🎨 Fill colors: ${colors}`;
  }
  
  // Typography
  if (specs.typography.length > 0) {
    output += `\n📝 Typography:`;
    specs.typography.slice(0, 5).forEach(t => {
      output += `\n   "${t.text.substring(0, 40)}..." - ${t.fontFamily} ${t.fontSize}px weight:${t.fontWeight}`;
    });
  }
  
  // Component
  if (specs.componentInfo?.isComponent) {
    output += `\n🧩 Component: ${specs.componentInfo.componentName}`;
    if (specs.componentInfo.variant) {
      output += ` (${JSON.stringify(specs.componentInfo.variant)})`;
    }
  }
  
  // Design Tokens
  if (Object.keys(specs.designTokens).length > 0) {
    output += `\n🔗 Design Tokens: ${Object.keys(specs.designTokens).join(', ')}`;
  }
  
  // Effects
  if (specs.effects.length > 0) {
    const effectTypes = [...new Set(specs.effects.map(e => e.type))].join(', ');
    output += `\n✨ Effects: ${effectTypes}`;
  }
  
  // Layer Hierarchy (abbreviated)
  if (specs.layerHierarchy) {
    const lines = specs.layerHierarchy.split('\n').slice(0, 15);
    output += `\n📋 Layer Structure:\n${lines.join('\n')}`;
  }
  
  return output;
}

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
function isDesignReviewResult(result: AnalysisResult | DesignReviewResult): result is DesignReviewResult {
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

  const THINKING_MESSAGES = [
    { msg: "🧠 Thinking hard about this design...", delay: 0 },
    { msg: "🔍 Making review - checking for UX issues...", delay: 2000 },
    { msg: "📐 Contemplating the layout structure...", delay: 5000 },
    { msg: "⚡ Just a bit more - crunching the numbers...", delay: 8000 },
    { msg: "✨ Writing up the findings...", delay: 11000 },
    { msg: "🎨 Polishing the recommendations...", delay: 14000 },
    { msg: "🚀 Almost done!", delay: 17000 },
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
  const specsRef = useRef<Record<string, any>>({});
  const specsReadyRef = useRef<Set<string>>(new Set());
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
      } else if (msg.type === 'frame-specs') {
        if (msg.specs) {
          specsRef.current[msg.frameId] = msg.specs;
          specsReadyRef.current.add(msg.frameId);
          checkAnalysisReady();
        }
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
    
    const frameId = currentFramesRef.current[0]?.id;
    if (frameId && !specsReadyRef.current.has(frameId)) {
      console.log('[Themis] Waiting for specs...');
      return;
    }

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
      
      const specs = specsRef.current[image.frameId];
      const specsContext = formatSpecsForPrompt(specs);
      
      console.log('[Themis] Specs context:', specsContext);
      
      const designContext: DesignContext = {
        userGoal: userGoalRef.current,
        stage: designStageRef.current,
        constraints: constraintsRef.current,
        specificConcerns: concernsRef.current,
        context: `Frame: ${image.frameName}\n${specsContext}`,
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
    specsRef.current = {};
    specsReadyRef.current.clear();
    pendingRef.current = 1;
    setProgress({ current: 0, total: 1 });

    const frameId = frames[0].id;
    sendToPlugin({ type: 'get-frame-specs', frameId });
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
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
            Selected Frame
          </span>
          <button
            onClick={() => sendToPlugin({ type: 'get-selection' })}
            className="text-[10px] text-gray-400 hover:text-gray-600"
          >
            ↺ Refresh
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
        
        {/* How analysis works */}
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
          <div className="text-[10px] font-semibold text-blue-700 uppercase tracking-wide mb-1">
            How It Works
          </div>
          <p className="text-[10px] text-blue-600 leading-relaxed">
            Analyzes your frame using 18 UX heuristics across 3 layers: structural clarity, cognitive efficiency, and behavioral confidence. Powered by vision AI.
          </p>
        </div>

        {/* User Goal Input */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
            User Goal *
          </label>
          <textarea
            value={userGoal}
            onChange={(e) => setUserGoal(e.target.value)}
            placeholder={USER_GOAL_PLACEHOLDER}
            disabled={isAnalyzing}
            className="w-full min-h-[100px] px-3 py-2 text-xs text-gray-700 bg-white border border-gray-200 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300"
          />
          {!userGoal.trim() && (
            <p className="text-[10px] text-amber-600">
              User goal is required for contextual analysis
            </p>
          )}
        </div>

        {/* Design Stage */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
            Design Stage (optional)
          </label>
          <select
            value={designStage}
            onChange={(e) => setDesignStage(e.target.value as any)}
            disabled={isAnalyzing}
            className="w-full px-3 py-2 text-xs text-gray-700 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50"
          >
            <option value="">Select stage...</option>
            <option value="wireframe">Wireframe</option>
            <option value="beta">Beta / Prototype</option>
            <option value="production">Production Ready</option>
          </select>
        </div>

        {/* Known Constraints */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
            Known Constraints (optional)
          </label>
          <textarea
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder="e.g., Must work with existing component library, Limited vertical space on mobile, etc. (one per line)"
            disabled={isAnalyzing}
            className="w-full min-h-[60px] px-3 py-2 text-xs text-gray-700 bg-white border border-gray-200 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300"
          />
        </div>

        {/* Specific Concerns */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
            Specific Concerns (optional)
          </label>
          <textarea
            value={specificConcerns}
            onChange={(e) => setSpecificConcerns(e.target.value)}
            placeholder="Any specific areas you want feedback on? (one per line)"
            disabled={isAnalyzing}
            className="w-full min-h-[60px] px-3 py-2 text-xs text-gray-700 bg-white border border-gray-200 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-300"
          />
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={frames.length === 0 || isAnalyzing || !userGoal.trim()}
          className="w-full h-11 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {isAnalyzing ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {thinkingMessage || 'Analyzing…'}
            </span>
          ) : (
            `Analyze Frame`
          )}
        </button>
      </div>
    </div>
  );
}