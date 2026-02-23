// Unified analysis prompts for DesignGuard

/**
 * Helper to inject page context and platform into any prompt
 */
export function withContextAndPlatform(
  basePrompt: string,
  context: string,
  platform: string,
  width: number
): string {
  const platformHints: Record<string, string> = {
    Mobile: 'This is a mobile design (touch-first, ≤480px). Prioritise: minimum 44×44px touch targets, thumb-reachable zones, no hover-only interactions, single-column layouts.',
    Tablet: 'This is a tablet design (hybrid touch/pointer, 481–1024px). Consider both touch and pointer patterns, 44×44px targets, medium information density.',
    Desktop: 'This is a desktop design (pointer-first, >1024px). Hover states are valid, complex navigation is acceptable, higher information density is appropriate.',
  };

  const platformHint = platformHints[platform] ?? '';

  return `
Page Context: ${context || 'No specific context provided'}

Platform: ${platform} (frame width: ${width}px). ${platformHint}

${basePrompt}
`.trim();
}

/**
 * Severity scoring guidance (shared across prompts)
 */
const SEVERITY_GUIDANCE = `## Finding Severity Scoring (1–5) — How to score EACH issue:
1 = Critical — likely causes task failure or abandonment
2 = Major — likely causes task failure or workaround
3 = Minor — impacts efficiency/satisfaction, task can complete
4 = Acceptable — minor flaw, doesn't block success
5 = Excellent — no issues

## Overall Score Calculation (1–5) — How to calculate the final "score" field:
The overall score should be a weighted average that reflects the total design quality, not just an average of findings.

Calculation rules:
- Start with 5.0 (excellent baseline)
- For each Critical finding: subtract 1.0 points
- For each Major finding: subtract 0.5 points
- For each Minor finding: subtract 0.2 points
- Acceptable findings: subtract 0 points
- Round to one decimal place
- The minimum score is 1.0 (Critical state)

Example calculation:
- 1 Critical finding: 5.0 - 1.0 = 4.0
- 1 Critical + 2 Minor: 5.0 - 1.0 - 0.4 = 3.6
- 0 findings: 5.0 (excellent design)
- 2 Critical + 1 Major: 5.0 - 2.0 - 0.5 = 2.5`;

/**
 * Usability analysis: Combined Nielsen + Laws of UX
 */
export const USABILITY_PROMPT = `You are a senior UX expert reviewing a UI design. Analyze this interface for **USABILITY** — how well it helps users complete their tasks and understand the system.

Use the provided Page Context to understand what this page is supposed to do and who it's for. Do not invent issues — only report problems you can clearly see in the design.

${SEVERITY_GUIDANCE}

## Core Usability Principles:

**Task Support**
1. Visibility of System Status — Users should always know what's happening
2. User Control and Freedom — Easy undo/redo, clear exits, no dead ends
3. Match Between System and Real World — Familiar language, concepts, conventions
4. Error Prevention — Prevent problems before they occur
5. Recognition Rather Than Recall — Make options visible, don't make users remember
6. Progress and Feedback — Clear loading states, success confirmations, progress indicators
7. Affordances — Interactive elements should look interactive (buttons look clickable, inputs look type-able)

**Information Architecture**
8. Flexibility and Efficiency of Use — Shortcuts for power users without confusing novices
9. Help Users Recognize, Diagnose, and Recover from Errors — Clear error messages with solutions
10. Consistency and Standards — Same actions = same meaning, follow platform conventions (Jakob's Law)
11. Law of Proximity — Related items should be visually close
12. Law of Similarity — Elements that look alike should behave alike
13. Aesthetic and Minimalist Design — Remove irrelevant information
14. Miller's Law — Group information; 7±2 items in working memory
15. Hick's Law — Too many choices slow decision-making; simplify or group options

**Navigation & Wayfinding**
16. Progressive Disclosure — Show only what's needed; reveal complexity gradually
17. Information Scent — Users should see where to find what they need
18. Wayfinding — Clear indicators of where users are and how to navigate

Return ONLY valid JSON — no markdown, no explanation outside the JSON:
{
  "findings": [
    {
      "principle": "X. Principle Name",
      "issue": "Specific issue visible in the design",
      "location": "Where in the design (area or element name)",
      "severity": 3,
      "confidence": "High|Medium|Low",
      "recommendation": "Specific, actionable fix"
    }
  ],
  "score": 3.5,
  "summary": "One or two sentence overall assessment"
}`;

/**
 * Craft analysis: Visual design and implementation quality
 */
export const CRAFT_PROMPT = `You are a senior visual designer reviewing UI craft. Analyze this interface for **VISUAL DESIGN QUALITY** — how well the interface is structured and presented.

Use the provided Page Context to understand what this page is supposed to do. Do not invent issues — only report problems you can clearly see in the design.

${SEVERITY_GUIDANCE}

## Visual Design Principles:

**Structure & Layout**
1. Visual Hierarchy Clarity — Does the most important element dominate? Is the eye drawn to the right place first?
2. Alignment & Layout Structure — Consistent alignment, no arbitrary positioning, grid adherence
3. Spacing Rhythm & Grouping — Consistent spacing between elements, clear visual grouping of related content
4. White Space Usage — Appropriate breathing room; not too crowded, not too sparse

**Typography**
5. Typography Scale Consistency — Clear hierarchy (headings vs body vs captions), consistent type scale
6. Label Clarity — Text is readable, not truncated, meaningful labels (no "Label" placeholders)
7. Text Hierarchy — Clear distinction between primary, secondary, and tertiary information

**Color & Components**
8. Color Usage Discipline — Purposeful color use, no random colors, consistent palette application
9. Color Accessibility — Sufficient contrast ratios, not relying solely on color to convey meaning
10. Component Consistency — Same components look and behave the same across the interface
11. Iconography — Consistent icon style, clear metaphors, appropriate sizing

**Interaction Design**
12. CTA Prominence and Clarity — Primary actions are visually dominant, clear hierarchy of buttons
13. Fitts's Law — Touch targets should be ≥44×44px, important actions should be easy to reach
14. Von Restorff Effect — Key actions/CTAs should be visually distinctive and memorable
15. Aesthetic-Usability Effect — Visual polish affects perceived quality and trust
16. Hick's Law (Visual) — Too many visual options create decision fatigue; simplify choices
17. Z-Pattern / F-Pattern — Layout follows natural reading patterns for the content type

Return ONLY valid JSON — no markdown, no explanation outside the JSON:
{
  "findings": [
    {
      "principle": "X. Principle Name",
      "issue": "Specific issue visible in the design",
      "location": "Where in the design (area or element name)",
      "severity": 3,
      "confidence": "High|Medium|Low",
      "recommendation": "Specific, actionable fix"
    }
  ],
  "score": 3.5,
  "summary": "One or two sentence overall assessment"
}`;

// Legacy prompts kept for reference (will be removed in future)
// @deprecated Use USABILITY_PROMPT instead
export const PAGE_FEEDBACK_PROMPT = USABILITY_PROMPT;

// @deprecated Use USABILITY_PROMPT instead
export const TIER2_PROMPT = USABILITY_PROMPT;

// @deprecated Use USABILITY_PROMPT instead  
export const ALL_HEURISTICS_PROMPT = USABILITY_PROMPT;

// @deprecated - WCAG removed from main modes
export const ACCESSIBILITY_PROMPT = `You are an accessibility expert reviewing a UI design against WCAG guidelines.

Only report issues you can clearly see — do not invent problems. Be specific and actionable.

## Severity Scoring (1–5):
1 = Critical — likely causes task failure or abandonment
2 = Major — likely causes task failure or workaround
3 = Minor — impacts efficiency/satisfaction, task can complete
4 = Acceptable — minor flaw, doesn't block success
5 = Excellent — no issues

## Accessibility Checks (WCAG-focused):
A1. Colour Contrast — Text must meet WCAG AA: 4.5:1 for normal text, 3:1 for large text (≥18px or ≥14px bold) and UI components
A2. Touch Target Size — Interactive elements should be at minimum 44×44px
A3. Text Size — Body text should be at minimum 16px; smaller text risks readability
A4. Focus Indicators — Interactive elements must have visible focus states (not just colour change)
A5. Colour Independence — Information must not be conveyed by colour alone; use shape, text, or pattern too
A6. Text Alternatives — Icons, images, and visual-only information need text labels or accessible descriptions

Return ONLY valid JSON — no markdown, no explanation outside the JSON:
{
  "findings": [
    {
      "principle": "AX. Check Name",
      "issue": "Specific accessibility issue visible in the design",
      "location": "Where in the design (area or element name)",
      "severity": 3,
      "recommendation": "Specific, actionable fix referencing WCAG criteria"
    }
  ],
  "score": 3.5,
  "summary": "One or two sentence overall accessibility assessment"
}`;

// @deprecated - Use withContextAndPlatform instead
export function withPlatformContext(basePrompt: string, platform: string, width: number): string {
  return withContextAndPlatform(basePrompt, '', platform, width);
}

// E2E prompts remain unchanged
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
      "principle": "X. Heuristic Name",
      "issue": "Specific issue you observe",
      "location": "${frameName} > element or area",
      "severity": 3,
      "recommendation": "How to fix"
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
      "principle": "X. Heuristic Name",
      "issue": "Specific issue you observe",
      "location": "${frameName} > element or area",
      "severity": 3,
      "recommendation": "How to fix"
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
