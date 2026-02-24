export type LLMProvider = 'claude' | 'openai' | 'gemini';

export type AnalysisMode = 'usability' | 'craft' | 'quick' | 'inclusive';

export type Platform = 'Mobile' | 'Tablet' | 'Desktop';

export type ExportMode = 'selection' | 'visible-area' | 'specific-frames';

export interface ExportOptions {
  mode: ExportMode;
  scale: 1 | 2 | 3 | 4;
  frameIds?: string[];
  includeFigJam?: boolean;
}

export interface DesignContext {
  userGoal?: string;
  stage?: 'wireframe' | 'beta' | 'production';
  constraints?: string[];
  specificConcerns?: string[];
  context?: string;
}

export interface FrameResult {
  frameId: string;
  frameName: string;
  platform: Platform;
  width: number;
  result: DesignReviewResult | AnalysisResult; // Support both old and new format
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

// Legacy Finding interface (for backward compatibility)
export interface Finding {
  principle: string;
  issue: string;
  location: string;
  severity: 1 | 2 | 3 | 4 | 5;
  recommendation: string;
  confidence?: 'High' | 'Medium' | 'Low';
}

// Legacy AnalysisResult interface
export interface AnalysisResult {
  findings: Finding[];
  score: number;
  summary: string;
}

// New Design Review Engine interfaces (v2)
export interface DesignFinding {
  observation: string;
  location: string;
  whyItMatters: string;
  refinement: string;
  principleReference?: string;
}

export interface DesignReviewLayer {
  findings: DesignFinding[];
  summary: string;
}

export interface DesignReviewResult {
  structuralClarity: DesignReviewLayer;
  cognitiveEfficiency: DesignReviewLayer;
  behavioralConfidence: DesignReviewLayer;
  overallAssessment: string;
  confidence: 'High' | 'Medium' | 'Low';
}

export interface E2EStep {
  stepNumber: number;
  frameId: string;
  frameName: string;
  agentReasoning: string;
  elementClicked: string | null;
  findings: Finding[] | DesignFinding[];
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

export interface FrameSpecs {
  id: string;
  name: string;
  type: string;
  width: number;
  height: number;
  layoutMode: string | null;
  primaryAxisSizing: string | null;
  counterAxisSizing: string | null;
  itemSpacing: number | null;
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  fills: Array<{ color: string | null; opacity: number }>;
  strokes: Array<{ color: string | null }>;
  effects: Array<{ type: string; visible: boolean; color: string | null; offset: any; radius: number }>;
  cornerRadius: any;
  constraints: { horizontal: string; vertical: string } | null;
  typography: Array<{
    text: string;
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
    textAlign: string;
  }>;
  children: Array<{ name: string; type: string; width: number; height: number }>;
  componentInfo: { isComponent: boolean; componentName: string | null; variant: any } | null;
  designTokens: Record<string, any>;
  layerHierarchy: string;
}