import React, { useEffect, useRef, useState } from 'react';
import { ApiKeys, LLMProvider } from './lib/types';
import { onPluginMessage, sendToPlugin } from './lib/bridge';
import PageFeedback from './components/PageFeedback';
import E2EFlow from './components/E2EFlow';
import Settings from './components/Settings';
import LLMDropdown from './components/LLMDropdown';

type Tab = 'page' | 'e2e';
type View = 'main' | 'settings';

const MIN_HEIGHT = 500;
const MAX_HEIGHT = 900;
const DEFAULT_WIDTH = 480;
const DEFAULT_HEIGHT = 700;

export default function App() {
  const [view, setView] = useState<View>('main');
  const [activeTab, setActiveTab] = useState<Tab>('page');
  const [provider, setProvider] = useState<LLMProvider>('claude');
  const [apiKeys, setApiKeys] = useState<ApiKeys>({ claude: '', openai: '', gemini: '' });
  const dragStartY = useRef<number>(0);
  const dragStartH = useRef<number>(760);

  function onResizeMouseDown(e: React.MouseEvent) {
    e.preventDefault();
    dragStartY.current = e.clientY;
    dragStartH.current = window.innerHeight;

    function onMouseMove(ev: MouseEvent) {
      const delta = ev.clientY - dragStartY.current;
      const newH = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, dragStartH.current + delta));
      parent.postMessage({ pluginMessage: { type: 'resize', width: DEFAULT_WIDTH, height: Math.round(newH) } }, '*');
    }

    function onMouseUp() {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    }

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  useEffect(() => {
    sendToPlugin({ type: 'get-settings' });

    return onPluginMessage(msg => {
      if (msg.type === 'settings-result') {
        if (msg.apiKeys) setApiKeys(msg.apiKeys);
        if (msg.defaultProvider) setProvider(msg.defaultProvider);
      }
    });
  }, []);

  function handleSaveSettings(keys: ApiKeys) {
    setApiKeys(keys);
    sendToPlugin({ type: 'save-settings', apiKeys: keys, defaultProvider: provider });
  }

  if (view === 'settings') {
    return (
      <Settings
        apiKeys={apiKeys}
        onBack={() => setView('main')}
        onSave={handleSaveSettings}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen bg-white text-gray-900 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 shrink-0">
        <span className="text-sm font-bold tracking-tight text-gray-900">Themis</span>
        <div className="flex items-center gap-2">
          <LLMDropdown
            value={provider}
            onChange={p => {
              setProvider(p);
              sendToPlugin({ type: 'save-settings', apiKeys, defaultProvider: p });
            }}
            className="h-7 text-[11px] px-2"
          />
          <button
            onClick={() => setView('settings')}
            className="text-xs text-gray-400 hover:text-gray-700 transition-colors px-2 py-1 rounded hover:bg-gray-50"
          >
            Settings
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 shrink-0 px-4">
        {([
          { key: 'page', label: 'Page Feedback' },
          { key: 'e2e', label: 'E2E Flow' },
        ] as { key: Tab; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`py-2.5 px-1 mr-5 text-xs font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-gray-900 text-gray-900'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'page' ? (
          <PageFeedback provider={provider} apiKey={apiKeys[provider]} />
        ) : (
          <E2EFlow provider={provider} apiKey={apiKeys[provider]} />
        )}
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={onResizeMouseDown}
        className="shrink-0 flex items-center justify-center h-3 cursor-ns-resize hover:bg-gray-50 border-t border-gray-100 group"
      >
        <div className="w-8 h-0.5 rounded-full bg-gray-200 group-hover:bg-gray-400 transition-colors" />
      </div>
    </div>
  );
}
