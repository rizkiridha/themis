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
  const trimmed = text.trim();
  
  if (!trimmed) {
    throw new Error('Empty response from LLM');
  }
  
  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {}
  
  // Find JSON object or array
  const startIdx = trimmed.indexOf('{');
  const arrayStartIdx = trimmed.indexOf('[');
  
  let start = -1;
  if (startIdx !== -1 && arrayStartIdx !== -1) {
    start = Math.min(startIdx, arrayStartIdx);
  } else if (startIdx !== -1) {
    start = startIdx;
  } else if (arrayStartIdx !== -1) {
    start = arrayStartIdx;
  }
  
  if (start === -1) {
    console.error('[Themis] extractJSON - No JSON found. Response:', trimmed.substring(0, 500));
    throw new Error('No JSON found in response');
  }
  
  // Track braces to find the complete JSON
  let braceCount = 0;
  let bracketCount = 0;
  let end = start;
  let inString = false;
  
  for (let i = start; i < trimmed.length; i++) {
    const char = trimmed[i];
    const prevChar = i > 0 ? trimmed[i - 1] : '';
    
    if (char === '"' && prevChar !== '\\') {
      inString = !inString;
      continue;
    }
    
    if (inString) continue;
    
    if (char === '{') braceCount++;
    else if (char === '}') braceCount--;
    else if (char === '[') bracketCount++;
    else if (char === ']') bracketCount--;
    
    if (braceCount === 0 && bracketCount === 0 && (char === '}' || char === ']')) {
      end = i + 1;
      break;
    }
  }
  
  // Check if JSON is incomplete
  if (braceCount !== 0 || bracketCount !== 0) {
    console.error('[Themis] extractJSON - Incomplete JSON. Response:', trimmed.substring(0, 500));
    throw new Error('Incomplete JSON response from LLM');
  }
  
  const jsonStr = trimmed.substring(start, end);
  
  try {
    return JSON.parse(jsonStr);
  } catch (e: any) {
    // Try to fix common issues
    const fixed = jsonStr
      .replace(/,\s*}/g, '}')  // trailing commas before }
      .replace(/,\s*]/g, ']')  // trailing commas before ]
      .replace(/[\x00-\x1F\x7F]/g, '');  // remove control chars
    
    try {
      return JSON.parse(fixed);
    } catch {
      console.error('[Themis] extractJSON - Failed to parse. Response:', trimmed.substring(0, 500));
      throw new Error(`Invalid JSON: ${e.message}`);
    }
  }
}
