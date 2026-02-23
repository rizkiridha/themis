import React, { useState } from 'react';
import { ApiKeys } from '../lib/types';

interface Props {
  apiKeys: ApiKeys;
  onBack: () => void;
  onSave: (keys: ApiKeys) => void;
}

const PROVIDERS = [
  {
    key: 'claude' as keyof ApiKeys,
    label: 'Claude (Anthropic)',
    placeholder: 'sk-ant-...',
    hint: 'console.anthropic.com/settings/keys',
  },
  {
    key: 'openai' as keyof ApiKeys,
    label: 'GPT-4o (OpenAI)',
    placeholder: 'sk-...',
    hint: 'platform.openai.com/api-keys',
  },
  {
    key: 'gemini' as keyof ApiKeys,
    label: 'Gemini (Google)',
    placeholder: 'AIza...',
    hint: 'aistudio.google.com/app/apikey',
  },
];

export default function Settings({ apiKeys, onBack, onSave }: Props) {
  const [keys, setKeys] = useState<ApiKeys>({ ...apiKeys });
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  function handleSave() {
    onSave(keys);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors"
        >
          ← Back
        </button>
        <span className="text-sm font-semibold text-gray-900">Settings</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            API Keys
          </h2>
          <div className="space-y-4">
            {PROVIDERS.map(provider => (
              <div key={provider.key}>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {provider.label}
                </label>
                <div className="relative">
                  <input
                    type={visible[provider.key] ? 'text' : 'password'}
                    value={keys[provider.key]}
                    onChange={e => setKeys(k => ({ ...k, [provider.key]: e.target.value }))}
                    placeholder={provider.placeholder}
                    className="w-full h-9 rounded-md border border-gray-200 px-3 pr-10 text-xs text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={() => setVisible(v => ({ ...v, [provider.key]: !v[provider.key] }))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-[10px]"
                  >
                    {visible[provider.key] ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">{provider.hint}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleSave}
          className="w-full h-9 rounded-md bg-gray-900 text-white text-xs font-semibold hover:bg-gray-700 transition-colors"
        >
          {saved ? '✓ Saved' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
