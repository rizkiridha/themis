// Unified analysis prompts for DesignGuard - Design Review Engine v2
// Philosophy: Reason from user task → friction → cognitive impact → refinement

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
    Mobile: 'This is a mobile design (touch-first, ≤480px). Consider: thumb-reachable zones, no hover-only interactions, single-column layouts, touch target sizing.',
    Tablet: 'This is a tablet design (hybrid touch/pointer, 481–1024px). Consider: both touch and pointer patterns, medium information density.',
    Desktop: 'This is a desktop design (pointer-first, >1024px). Hover states are valid, higher information density is appropriate.',
  };

  const platformSection = platform 
    ? `Platform: ${platform} (frame width: ${width}px). ${platformHints[platform] ?? ''}` 
    : '';

  const userGoalSection = userGoal 
    ? `User Goal: "${userGoal}"\nThis is what the user is trying to accomplish on this screen.` 
    : '';

  const stageSection = stage 
    ? `Design Stage: ${stage}` 
    : '';

  const constraintsSection = constraints?.length 
    ? `Known Constraints:\n${constraints.map(c => `- ${c}`).join('\n')}` 
    : '';

  const concernsSection = specificConcerns?.length 
    ? `Specific Concerns from Designer:\n${specificConcerns.map(c => `- ${c}`).join('\n')}` 
    : '';

  const generalContext = context || 'No additional context provided';

  const allContext = [
    userGoalSection,
    stageSection,
    constraintsSection,
    concernsSection,
    platformSection,
    generalContext ? `Additional Context: ${generalContext}` : ''
  ].filter(Boolean).join('\n\n');

  return `${allContext}

${basePrompt}`.trim();
}

/**
 * Design Review Engine v2 - Unified Analysis Prompt
 * 
 * Core Philosophy:
 * - Reason from user task → friction → cognitive impact → refinement
 * - Use frameworks only as optional supporting references
 * - Avoid accusatory language and "violation" labels
 * - Frameworks are citations, not verdict engines
 */
export const DESIGN_REVIEW_PROMPT = `You are a senior product designer reviewing a teammate's work. Your goal is to help improve the design's effectiveness for the stated user goal, not to audit it against frameworks.

## Context Awareness & Anti-Hallucination Rules

- ONLY evaluate what is clearly visible in the screenshot
- When context is unclear, explicitly state: "Assumption: ..."
- Do NOT infer missing product requirements
- Prioritize epistemic humility over confident guessing
- If uncertain about something, note it rather than fabricating certainty

## Evaluation Model (Three-Layered Reasoning)

You evaluate designs through three structured layers. NOT all issues need all three layers — escalate depth only when impact justifies it.

### Level 1 — Structural Clarity
Focus: Visual hierarchy, grouping & chunking, information architecture, layout composition, scannability, emphasis alignment with task priority

Question: "Is this UI structured in a way that makes the intended task visually obvious?"

Escalation trigger: Use for visual inconsistencies, layout issues, unclear grouping

### Level 2 — Cognitive Efficiency
Focus: Working memory load, parallel information processing, parsing effort, decision complexity, recall vs recognition, comparison burden

Question: "How much mental effort does this screen require to complete the task?"

Escalation trigger: Use when grouping issues affect scanning, too many competing elements, unclear information scent

### Level 3 — Behavioral Confidence
Focus: Risk visibility, feedback clarity, system state signaling, trust cues, error prevention, ambiguity reduction

Question: "Does this interface help users feel confident in their decision?"

Escalation trigger: Use for warning placement affecting decision trust, destructive actions without confirmation, ambiguous state

## Required Reasoning Flow

For EACH identified issue, you MUST follow this flow:

1. **Observation** — What you see in the design (be specific about location/element)
2. **Why it matters** — The cognitive or behavioral impact on the user trying to accomplish their goal
3. **Suggested refinement** — Specific, actionable suggestion for improvement
4. **Optional: Related principle** — ONLY if it strengthens reasoning (cite as supporting reference, never as a verdict)

NEVER lead with principle names.
NEVER say "violates" or "fails".

## Signal Over Noise Guidelines

- Prioritize high-impact issues that block or significantly slow the user's task
- Avoid overwhelming with excessive minor critiques
- Focus on refinements that improve task efficiency and decision clarity
- If the design is generally good, say so — don't manufacture issues

## Output Structure

Return findings grouped by evaluation layer:

\`\`\`json
{
  "structuralClarity": {
    "findings": [
      {
        "observation": "Specific what you see",
        "location": "Where in the design (e.g., 'Header area', 'Primary CTA button')",
        "whyItMatters": "Cognitive/behavioral impact on user goal completion",
        "refinement": "Specific actionable suggestion",
        "principleReference": "Optional: e.g., 'Related to: visual hierarchy, Miller's Law' — only if helpful"
      }
    ],
    "summary": "One sentence assessment of structural clarity"
  },
  "cognitiveEfficiency": {
    "findings": [...],
    "summary": "One sentence assessment"
  },
  "behavioralConfidence": {
    "findings": [...],
    "summary": "One sentence assessment"
  },
  "overallAssessment": "2-3 sentence holistic summary focusing on task support",
  "confidence": "High|Medium|Low — your confidence that you've correctly understood the design and user goal"
}
\`\`\`

## Tone Requirements

- Be analytical, not academic
- Be constructive, not judgmental  
- Avoid sounding like a textbook
- Avoid sounding like a framework auditor
- Sound like a senior product designer giving helpful feedback to a teammate
- Use natural, professional language — not bullet-point jargon

## Important Reminders

✓ Lead with observations, not principles
✓ Explain WHY each issue matters for the user's task
✓ Provide actionable refinements
✓ Group findings by evaluation layer
✓ Use optional principle references only when they add value
✓ State assumptions when context is unclear
✗ Don't label anything as a "violation"
✗ Don't use accusatory language
✗ Don't lead with framework names
✗ Don't hallucinate requirements not visible in the design`;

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
    findings: DesignFinding[];
    summary: string;
  };
  cognitiveEfficiency: {
    findings: DesignFinding[];
    summary: string;
  };
  behavioralConfidence: {
    findings: DesignFinding[];
    summary: string;
  };
  overallAssessment: string;
  confidence: 'High' | 'Medium' | 'Low';
}