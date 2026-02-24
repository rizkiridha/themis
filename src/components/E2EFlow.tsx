import React, { useEffect, useRef, useState } from 'react';
import {
  DiscoveredTask,
  E2EStep,
  FrameData,
  InteractiveElement,
  LLMProvider,
} from '../lib/types';
import { onPluginMessage, sendToPlugin } from '../lib/bridge';
import { callLLM, extractJSON } from '../lib/llm';
import {
  AUTO_DISCOVER_PROMPT,
  E2E_NAVIGATE_PROMPT,
  E2E_NO_ELEMENTS_PROMPT,
} from '../lib/prompts';
import StepCard from './StepCard';

interface Props {
  provider: LLMProvider;
  apiKey: string;
}

type TaskMode = 'custom' | 'auto';

export default function E2EFlow({ provider, apiKey }: Props) {
  const [taskMode, setTaskMode] = useState<TaskMode>('custom');
  const [taskDescription, setTaskDescription] = useState('');
  const [allFrames, setAllFrames] = useState<FrameData[]>([]);
  const [startFrameId, setStartFrameId] = useState('');
  const [exportMode, setExportMode] = useState<'selection' | 'visible-area'>('selection');
  const [exportScale, setExportScale] = useState<1 | 2 | 3 | 4>(2);
  const [isRunning, setIsRunning] = useState(false);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [steps, setSteps] = useState<E2EStep[]>([]);
  const [discoveredTasks, setDiscoveredTasks] = useState<DiscoveredTask[]>([]);
  const [error, setError] = useState<string | null>(null);

  const agentActiveRef = useRef(false);
  const currentFrameIdRef = useRef('');
  const stepCountRef = useRef(0);
  const resolveExportRef = useRef<((payload: any) => void) | null>(null);
  const resolveElementsRef = useRef<((elements: InteractiveElement[]) => void) | null>(null);

  useEffect(() => {
    sendToPlugin({ type: 'get-all-frames' });

    return onPluginMessage(msg => {
      if (msg.type === 'all-frames') {
        setAllFrames(msg.frames || []);
        if (msg.frames?.length > 0 && !startFrameId) {
          setStartFrameId(msg.frames[0].id);
        }
      } else if (msg.type === 'export-result') {
        resolveExportRef.current?.({
          frameId: msg.frameId,
          frameName: msg.frameName,
          imageBase64: msg.imageBase64,
        });
        resolveExportRef.current = null;
      } else if (msg.type === 'interactive-elements') {
        resolveElementsRef.current?.(msg.elements || []);
        resolveElementsRef.current = null;
      } else if (msg.type === 'error') {
        setError(msg.message);
        setIsRunning(false);
        agentActiveRef.current = false;
      }
    });
  }, []);

  function exportFrame(frameId: string): Promise<{ frameId: string; frameName: string; imageBase64: string }> {
    return new Promise(resolve => {
      resolveExportRef.current = resolve;
      sendToPlugin({ 
        type: 'export-with-options', 
        mode: exportMode, 
        scale: exportScale,
        frameIds: [frameId]
      });
    });
  }

  function getInteractiveElements(frameId: string): Promise<InteractiveElement[]> {
    return new Promise(resolve => {
      resolveElementsRef.current = resolve;
      sendToPlugin({ type: 'get-interactive-elements', frameId });
    });
  }

  async function handleAutoDiscover() {
    if (allFrames.length === 0) return;
    setIsDiscovering(true);
    setError(null);
    try {
      const raw = await callLLM(
        provider,
        apiKey,
        [],
        AUTO_DISCOVER_PROMPT(allFrames.map(f => f.name))
      );
      const parsed = extractJSON(raw);
      setDiscoveredTasks(parsed.tasks || []);
    } catch (err: any) {
      setError(err.message || 'Auto-discover failed');
    } finally {
      setIsDiscovering(false);
    }
  }

  function selectDiscoveredTask(task: DiscoveredTask) {
    setTaskDescription(task.description);
    const frame = allFrames.find(f => f.name === task.suggestedStartFrame);
    if (frame) setStartFrameId(frame.id);
    setTaskMode('custom');
    setDiscoveredTasks([]);
  }

  async function runAnalysis() {
    if (!apiKey) { setError(`No API key set for ${provider}. Go to Settings.`); return; }
    if (!taskDescription.trim()) { setError('Enter a task description first.'); return; }
    if (!startFrameId) { setError('Select a starting frame.'); return; }

    setIsRunning(true);
    setSteps([]);
    setError(null);

    try {
      // Export the selected frame/section as image
      const exported = await exportFrame(startFrameId);
      
      // Analyze the exported image with the task context
      const prompt = `Analyze this Figma design for task: "${taskDescription}"

Respond with ONLY valid JSON, no other text:
{"findings":[{"issue":"problem","location":"where","severity":"critical/major/minor","recommendation":"fix"}],"score":0-100,"summary":"2 sentences max"}`;

      const raw = await callLLM(provider, apiKey, [{ data: exported.imageBase64, mimeType: 'image/png' }], prompt);
      console.log('[Themis] E2E LLM raw response:', raw.substring(0, 500));
      const result = extractJSON(raw);
      console.log('[Themis] E2E parsed result:', JSON.stringify(result));

      // Validate and normalize the response
      const findings = Array.isArray(result?.findings) 
        ? result.findings.filter((f: any) => f?.issue && f?.severity)
        : [];
      
      const step: E2EStep = {
        stepNumber: 1,
        frameId: startFrameId,
        frameName: exported.frameName,
        agentReasoning: result?.summary || 'No summary provided',
        elementClicked: null,
        findings: findings,
        isComplete: true,
        isStuck: false,
      };

      setSteps([step]);
    } catch (err: any) {
      setError(err.message || 'Analysis failed');
    } finally {
      setIsRunning(false);
    }
  }

  const totalFindings = steps.reduce((acc, s) => acc + s.findings.length, 0);

  return (
    <div className="flex flex-col h-full">
      {/* Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
        <p className="text-[10px] text-amber-700 text-center">
          ⚠️ This feature is not ready at the moment. Please use Page Feedback instead.
        </p>
      </div>
      
      {/* Config section */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        {/* Mode toggle */}
        <div className="flex rounded-md border border-gray-200 p-0.5 gap-0.5">
          {(['custom', 'auto'] as TaskMode[]).map(m => (
            <button
              key={m}
              onClick={() => setTaskMode(m)}
              className={`flex-1 text-xs py-1.5 rounded font-medium transition-colors ${
                taskMode === m
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {m === 'custom' ? 'Custom Task' : 'Auto Discover'}
            </button>
          ))}
        </div>

        {taskMode === 'custom' ? (
          <textarea
            value={taskDescription}
            onChange={e => setTaskDescription(e.target.value)}
            placeholder="Describe the task (e.g. Complete the checkout process as a new user)"
            rows={3}
            className="w-full rounded-md border border-gray-200 px-3 py-2 text-xs text-gray-700 placeholder-gray-300 resize-none focus:outline-none focus:ring-1 focus:ring-gray-300"
          />
        ) : (
          <div>
            <button
              onClick={handleAutoDiscover}
              disabled={isDiscovering || allFrames.length === 0}
              className="w-full h-8 rounded-md border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              {isDiscovering ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  Discovering…
                </span>
              ) : (
                'Discover tasks from prototype'
              )}
            </button>

            {discoveredTasks.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {discoveredTasks.map((task, i) => (
                  <button
                    key={i}
                    onClick={() => selectDiscoveredTask(task)}
                    className="w-full text-left rounded-md border border-gray-100 bg-gray-50 px-3 py-2 hover:border-gray-300 transition-colors"
                  >
                    <p className="text-xs font-semibold text-gray-700">{task.name}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{task.description}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Starting frame selector */}
        <div>
          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Starting Frame
          </label>
          <select
            value={startFrameId}
            onChange={e => setStartFrameId(e.target.value)}
            className="w-full h-9 rounded-md border border-gray-200 px-3 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-300"
          >
            {allFrames.length === 0 && <option value="">No frames found</option>}
            {allFrames.map(f => (
              <option key={f.id} value={f.id}>
                [{f.type}] {f.name}{f.hasConnections ? '' : ' (no connections)'}
              </option>
            ))}
          </select>
        </div>

        {/* Export Area */}
        <div>
          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Export Area
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setExportMode('selection')}
              disabled={isRunning}
              className={`py-2 px-2 rounded-md border text-xs font-medium transition-all disabled:opacity-40 ${
                exportMode === 'selection'
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              Selection
            </button>
            <button
              onClick={() => setExportMode('visible-area')}
              disabled={isRunning}
              className={`py-2 px-2 rounded-md border text-xs font-medium transition-all disabled:opacity-40 ${
                exportMode === 'visible-area'
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              With Arrows
            </button>
          </div>
        </div>

        {/* Export Quality */}
        <div>
          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Quality: {exportScale}x
          </label>
          <div className="grid grid-cols-4 gap-1">
            {([1, 2, 3, 4] as const).map(scale => (
              <button
                key={scale}
                onClick={() => setExportScale(scale)}
                disabled={isRunning}
                className={`py-1.5 rounded-md border text-xs font-medium transition-all disabled:opacity-40 ${
                  exportScale === scale
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                }`}
              >
                {scale}x
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 rounded-md px-3 py-2">{error}</div>
        )}

        <button
          onClick={runAnalysis}
          disabled={allFrames.length === 0 || isRunning}
          className="w-full h-9 rounded-md bg-gray-900 text-white text-xs font-semibold hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isRunning ? 'Analyzing...' : 'Start Analysis'}
        </button>
      </div>

      {/* Journey steps */}
      <div className="flex-1 overflow-y-auto p-4">
        {steps.length === 0 && !isRunning && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <p className="text-xs text-gray-400">No journey started yet</p>
            <p className="text-[11px] text-gray-300 mt-1">Enter a task and click Start Analysis</p>
          </div>
        )}

        {steps.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                Journey · {steps.length} step{steps.length !== 1 ? 's' : ''}
              </span>
              {totalFindings > 0 && (
                <span className="text-[10px] text-orange-600 font-medium">
                  {totalFindings} issue{totalFindings !== 1 ? 's' : ''} found
                </span>
              )}
            </div>
            {steps.map((step, i) => (
              <StepCard
                key={i}
                step={step}
                isActive={isRunning && i === steps.length - 1}
              />
            ))}
            {isRunning && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-blue-50 border border-blue-100">
                <span className="w-3 h-3 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin shrink-0" />
                <span className="text-xs text-blue-600">Agent is navigating…</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
