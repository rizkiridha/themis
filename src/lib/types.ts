export type LLMProvider = 'claude' | 'openai' | 'gemini';

export type AnalysisMode = 'usability' | 'craft';

export type Platform = 'Mobile' | 'Tablet' | 'Desktop';

export interface FrameResult {
  frameId: string;
  frameName: string;
  platform: Platform;
  width: number;
  result: AnalysisResult;
}

export interface ApiKeys {
  claude: string;
  openai: string;
  gemini: string;
}

export interface FrameData {
  id: string;
  name: string;
  type: string;
  width: number;
  height: number;
  hasConnections?: boolean;
}

export interface InteractiveElement {
  id: string;
  name: string;
  type: string;
  destinationIds: string[];
}

export interface Finding {
  principle: string;
  issue: string;
  location: string;
  severity: 1 | 2 | 3 | 4 | 5;
  recommendation: string;
  confidence?: 'High' | 'Medium' | 'Low';
}

export interface AnalysisResult {
  findings: Finding[];
  score: number;
  summary: string;
}

export interface E2EStep {
  stepNumber: number;
  frameId: string;
  frameName: string;
  agentReasoning: string;
  elementClicked: string | null;
  findings: Finding[];
  isComplete: boolean;
  isStuck: boolean;
}

export interface DiscoveredTask {
  name: string;
  description: string;
  suggestedStartFrame: string;
}

export interface ImagePayload {
  frameId: string;
  frameName: string;
  imageBase64: string;
}
