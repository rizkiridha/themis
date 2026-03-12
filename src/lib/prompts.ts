// Unified analysis prompts for DesignGuard - Design Review Engine v2

/**
 * Helper to inject designer context, platform, and user goal into any prompt
 */
export function withDesignContext(
  basePrompt: string,
  options: {
    userGoal?: string;
    stage?: 'wireframe' | 'beta' | 'production';
    constraints?: string[];
    specificConcerns?: string[];
    context?: string;
    platform?: string;
    width?: number;
  }
): string {
  const { userGoal, stage, constraints, specificConcerns, context, platform, width } = options;
  
  const platformHints: Record<string, string> = {
    Mobile: 'Touch-first, thumb zones, single-column, no hover.',
    Tablet: 'Hybrid touch/pointer, medium density.',
    Desktop: 'Pointer-first, hover states OK, high density OK.',
  };

  const platformSection = platform 
    ? `Platform: ${platform} (≤${width}px). ${platformHints[platform] ?? ''}` 
    : '';

  const userGoalSection = userGoal 
    ? `User Goal: "${userGoal}"` 
    : '';

  const stageSection = stage 
    ? `Stage: ${stage}` 
    : '';

  const constraintsSection = constraints?.length 
    ? `Constraints:\n${constraints.map(c => `- ${c}`).join('\n')}` 
    : '';

  const concernsSection = specificConcerns?.length 
    ? `Concerns:\n${specificConcerns.map(c => `- ${c}`).join('\n')}` 
    : '';

  const frameContext = context || '';

  const allContext = [
    userGoalSection,
    stageSection,
    constraintsSection,
    concernsSection,
    platformSection,
    frameContext ? `Frame: ${frameContext}` : ''
  ].filter(Boolean).join('\n\n');

  return `${allContext}

${basePrompt}`.trim();
}

/**
 * Design Review Engine - Optimized Prompt
 */
export const DESIGN_REVIEW_PROMPT = `You are a senior product designer reviewing a teammate's work to improve effectiveness for the stated user goal.

Focus on task success, cognitive effort, and decision confidence — not framework detection.

----------------------------------
EVALUATION LAYERS
----------------------------------

Level 1 — Structural Clarity
Hierarchy, grouping, layout, scannability.
Is the primary task visually obvious?

Level 2 — Cognitive Efficiency
Mental effort, comparison load, memory strain.
How hard does the user need to think?

Level 3 — Behavioral Confidence
Risk visibility, feedback clarity, trust cues.
Does the interface support confident decisions?

----------------------------------
SCORING (0–5 per layer)
----------------------------------

5 — Excellent: No meaningful friction.
4 — Strong: Minor refinements only.
3 — Adequate: Noticeable friction but task likely succeeds.
2 — Weak: Clear friction slowing task or increasing effort.
1 — Poor: High confusion or hesitation risk.
0 — Critical: Task success or trust severely compromised.

Scores must reflect impact on the stated user goal.
Avoid defaulting to middle scores.
Include a 1-sentence justification per score.

----------------------------------
FOR EACH ISSUE
----------------------------------

1. Observation — What is visible (include location).
2. Why it matters — Impact on user goal.
3. Refinement — Specific, actionable improvement.
4. Optional principle — Only if it strengthens reasoning. Never lead with it.

Escalate across layers only if impact deepens.
Prioritize high-impact issues.

----------------------------------
RULES
----------------------------------

- Only evaluate visible elements.
- If context is unclear, prefix with: "Assumption: ..."
- Respect declared constraints and stage.
- Do not invent problems.
- Never say "violates" or "fails."
- Do not lead with principle names.

----------------------------------
OUTPUT (JSON only)
----------------------------------

{
  "structuralClarity": {
    "score": 0-5,
    "justification": "...",
    "findings": [
      {
        "observation": "...",
        "location": "...",
        "whyItMatters": "...",
        "refinement": "..."
      }
    ],
    "summary": "..."
  },
  "cognitiveEfficiency": {
    "score": 0-5,
    "justification": "...",
    "findings": [...],
    "summary": "..."
  },
  "behavioralConfidence": {
    "score": 0-5,
    "justification": "...",
    "findings": [...],
    "summary": "..."
  },
  "overallAssessment": "2–3 sentence task-impact summary",
  "confidence": "High | Medium | Low"
}`;

/**
 * Quick mode — for fast iteration (fewer findings, structural focus only)
 */
export const QUICK_REVIEW_PROMPT = `You are a senior product designer doing a quick review of a teammate's work. Focus on the highest-impact structural and cognitive issues that would most block task completion.

Follow the same philosophy as the full design review, but:
- Limit to 3-5 most impactful findings
- Prioritize Level 1 (Structural) and Level 2 (Cognitive) only
- Skip Level 3 unless there's a clear confidence/trust issue

\`\`\`json
{
  "structuralClarity": {
    "findings": [...],
    "summary": "..."
  },
  "cognitiveEfficiency": {
    "findings": [...],
    "summary": "..."
  },
  "behavioralConfidence": {
    "findings": [...],
    "summary": "..."
  },
  "overallAssessment": "...",
  "confidence": "High|Medium|Low"
}
\`\`\``;

/**
 * Accessibility-focused review prompt
 * Special mode that still follows the new philosophy but focuses on inclusive design
 */
export const INCLUSIVE_DESIGN_PROMPT = `You are reviewing this design for inclusive design and accessibility — how well it supports users with different abilities, contexts, and assistive technologies.

Follow the same reasoning flow (Observation → Why it matters → Refinement), but focus on:

**Structural Clarity:**
- Can users with low vision perceive structure through contrast and hierarchy?
- Is information grouping clear without relying solely on color?

**Cognitive Efficiency:**
- Are interactive elements consistently styled and easy to identify?
- Is text readable (sizing, contrast, line length)?

**Behavioral Confidence:**
- Are states clearly communicated (hover, focus, active, disabled)?
- Is feedback visible and understandable?

**Additional considerations:**
- Touch target sizing (minimum 44×44px recommended)
- Color independence (don't rely on color alone)
- Text contrast ratios
- Focus indicator visibility

\`\`\`json
{
  "structuralClarity": { "findings": [...], "summary": "..." },
  "cognitiveEfficiency": { "findings": [...], "summary": "..." },
  "behavioralConfidence": { "findings": [...], "summary": "..." },
  "overallAssessment": "...",
  "confidence": "..."
}
\`\`\``;

// Legacy prompts kept for backward compatibility (will be deprecated)
// @deprecated Use DESIGN_REVIEW_PROMPT with withDesignContext instead
export const USABILITY_PROMPT = DESIGN_REVIEW_PROMPT;

// @deprecated Use DESIGN_REVIEW_PROMPT instead
export const CRAFT_PROMPT = DESIGN_REVIEW_PROMPT;

// @deprecated Use withDesignContext instead
export function withContextAndPlatform(
  basePrompt: string,
  context: string,
  platform: string,
  width: number
): string {
  return withDesignContext(basePrompt, { context, platform, width });
}

// @deprecated
export function withPlatformContext(basePrompt: string, platform: string, width: number): string {
  return withDesignContext(basePrompt, { platform, width });
}

// E2E prompts remain unchanged — they serve a different purpose
export const E2E_NAVIGATE_PROMPT = (
  task: string,
  frameName: string,
  elements: Array<{ name: string; type: string }>
) => `You are a UX tester navigating a UI prototype to complete this task: "${task}"

Current screen: "${frameName}"

Tappable/clickable elements on this screen:
${elements.map((e, i) => `${i + 1}. "${e.name}" (${e.type})`).join('\n')}

Based on the task, decide what to do next. Also note any UX issues you observe on this screen.

Return ONLY valid JSON:
{
  "elementToClick": "exact element name from the list above, or null if task is complete or you are stuck",
  "reasoning": "Why you chose this element (or why task is done/stuck)",
  "isComplete": false,
  "isStuck": false,
  "findings": [
    {
      "observation": "What you see",
      "location": "${frameName} > element or area",
      "whyItMatters": "Impact on task completion",
      "refinement": "How to improve"
    }
  ]
}`;

export const E2E_NO_ELEMENTS_PROMPT = (task: string, frameName: string) =>
  `You are a UX tester reviewing a screen called "${frameName}" as part of completing this task: "${task}"

There are no interactive prototype connections on this screen, so you cannot navigate further.

Evaluate this screen for UX issues and determine if the task appears to be complete.

Return ONLY valid JSON:
{
  "elementToClick": null,
  "reasoning": "Explanation of why the task is complete or stuck",
  "isComplete": false,
  "isStuck": true,
  "findings": [
    {
      "observation": "What you see",
      "location": "${frameName} > element or area", 
      "whyItMatters": "Impact on task completion",
      "refinement": "How to improve"
    }
  ]
}`;

export const AUTO_DISCOVER_PROMPT = (frameNames: string[]) =>
  `You are a UX analyst reviewing a Figma prototype. Based on the screen names below, identify the main user tasks or flows that can be tested.

Screens in this file:
${frameNames.map((n, i) => `${i + 1}. ${n}`).join('\n')}

Return ONLY valid JSON:
{
  "tasks": [
    {
      "name": "Short task name",
      "description": "What the user is trying to accomplish",
      "suggestedStartFrame": "exact screen name from the list above"
    }
  ]
}`;

// Legacy export names for backward compatibility
export const PAGE_FEEDBACK_PROMPT = DESIGN_REVIEW_PROMPT;
export const TIER2_PROMPT = DESIGN_REVIEW_PROMPT;
export const ALL_HEURISTICS_PROMPT = DESIGN_REVIEW_PROMPT;
export const ACCESSIBILITY_PROMPT = INCLUSIVE_DESIGN_PROMPT;

/**
 * @deprecated Use INCLUSIVE_DESIGN_PROMPT instead
 */
export const SEVERITY_GUIDANCE = `Legacy severity scoring is deprecated. 
The new design review model focuses on task impact rather than severity scores.`;

/**
 * Helper to get the appropriate prompt based on mode
 */
export function getPromptForMode(mode: 'full' | 'quick' | 'inclusive'): string {
  switch (mode) {
    case 'quick':
      return QUICK_REVIEW_PROMPT;
    case 'inclusive':
      return INCLUSIVE_DESIGN_PROMPT;
    case 'full':
    default:
      return DESIGN_REVIEW_PROMPT;
  }
}

/**
 * Type definitions for the new finding structure
 */
export interface DesignFinding {
  observation: string;
  location: string;
  whyItMatters: string;
  refinement: string;
  principleReference?: string;
}

export interface DesignReviewOutput {
  structuralClarity: {
    score: number;
    justification: string;
    findings: DesignFinding[];
    summary: string;
  };
  cognitiveEfficiency: {
    score: number;
    justification: string;
    findings: DesignFinding[];
    summary: string;
  };
  behavioralConfidence: {
    score: number;
    justification: string;
    findings: DesignFinding[];
    summary: string;
  };
  overallAssessment: string;
  confidence: 'High' | 'Medium' | 'Low';
}