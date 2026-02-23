import { LLMProvider } from './types';
import { callClaude } from './providers/claude';
import { callOpenAI } from './providers/openai';
import { callGemini } from './providers/gemini';

export async function callLLM(
  provider: LLMProvider,
  apiKey: string,
  images: Array<{ data: string; mimeType: string }>,
  prompt: string
): Promise<string> {
  if (!apiKey) throw new Error(`No API key set for ${provider}`);
  switch (provider) {
    case 'claude': return callClaude(images, prompt, apiKey);
    case 'openai': return callOpenAI(images, prompt, apiKey);
    case 'gemini': return callGemini(images, prompt, apiKey);
  }
}

export function extractJSON(text: string): any {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON found in response');
  return JSON.parse(text.substring(start, end + 1));
}
