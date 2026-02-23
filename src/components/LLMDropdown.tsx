import React from 'react';
import { LLMProvider } from '../lib/types';

const PROVIDERS: { value: LLMProvider; label: string }[] = [
  { value: 'claude', label: 'Claude' },
  { value: 'openai', label: 'GPT-4o' },
  { value: 'gemini', label: 'Gemini' },
];

interface Props {
  value: LLMProvider;
  onChange: (p: LLMProvider) => void;
  disabled?: boolean;
  className?: string;
}

export default function LLMDropdown({ value, onChange, disabled, className }: Props) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value as LLMProvider)}
      disabled={disabled}
      className={`rounded-md border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-gray-300 disabled:opacity-50 cursor-pointer ${className ?? 'h-9 shadow-sm'}`}
    >
      {PROVIDERS.map(p => (
        <option key={p.value} value={p.value}>
          {p.label}
        </option>
      ))}
    </select>
  );
}
