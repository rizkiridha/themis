# DesignGuard - UX/UI Review Figma Plugin

## What This Is

A Figma plugin that automatically reviews design files against established UX/UI principles to catch usability issues before they reach users. Designers select frames or entire flows, and the plugin analyzes them using vision-capable LLMs against Tier 1 (Nielsen's 10 Heuristics) and Tier 2 (Laws of UX Core), providing actionable feedback with specific violations and recommendations.

## Core Value

**Catch usability issues in the design phase before they become expensive problems in production.**

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Plugin can analyze single Figma frames/pages for UX/UI compliance
- [ ] Plugin can analyze end-to-end user journey flows
- [ ] Reviews against Tier 1: Experience (Nielsen's 10 Heuristics)
- [ ] Reviews against Tier 2: Craft (Laws of UX Core - 8 principles)
- [ ] Supports multiple vision-capable LLM providers (Gemini 3, Qwen3, Kimi, Minimax)
- [ ] Generates specific, actionable feedback with severity levels (1-5)
- [ ] Provides recommendations for each identified issue
- [ ] User can configure which principles to check
- [ ] Results exportable as report

### Out of Scope

- **Real-time collaboration features** — Core value is analysis, not collaboration tools. Focus on single-user analysis first.
- **Custom principle definitions** — Users can't add their own UX rules. Stick to established principles to maintain quality.
- **Integration with other design tools** (Sketch, Adobe XD) — Figma-first approach to validate plugin-market fit.
- **Automated design fixes** — Plugin identifies issues but doesn't auto-correct. Designer judgment required.
- **User testing recruitment** — Not a usability testing platform, just a pre-testing review tool.

## Context

### Problem Being Solved
Usability testing is expensive and often happens too late in the design process. Many usability issues are predictable based on established principles (Laws of UX, Nielsen's heuristics, UI laws) but require expert review to catch. This plugin automates that expert review using AI vision models.

### Target Users
- UX/UI designers working in Figma
- Design teams wanting to reduce usability testing cycles
- Solo designers without access to UX researchers

### Design Review Principles

**Tier 1: Experience (10 Principles) - Nielsen's Heuristics**
Industry standard, used by every UX professional:

1. Visibility of System Status - Show what's happening
2. Match Between System and Real World - Familiar language/conventions
3. User Control and Freedom - Easy undo/redo, clear exits
4. Consistency and Standards - Same actions = same meaning
5. Error Prevention - Prevent problems before they occur
6. Recognition Rather Than Recall - Make options visible
7. Flexibility and Efficiency of Use - Shortcuts for power users
8. Aesthetic and Minimalist Design - Remove irrelevant info
9. Help Users Recognize, Diagnose, and Recover from Errors - Clear solutions
10. Help and Documentation - Easy to search, focused on tasks

**Tier 2: Craft (8 Principles) - Laws of UX Core**
Cognitive psychology principles every designer should know:

11. Fitts's Law - Bigger, closer targets = faster (touch ≥44px)
12. Hick's Law - Decision time increases with choices (<7 options)
13. Miller's Law - 7±2 items in working memory
14. Jakob's Law - Users expect familiar patterns
15. Law of Proximity - Related items close together
16. Law of Similarity - Similar elements = related
17. Von Restorff Effect - Distinct items are memorable
18. Aesthetic-Usability Effect - Beautiful = perceived as usable

### LLM Selection Rationale
Using open/accessible vision-capable LLMs for image analysis:
- **Gemini 3** - Strong vision capabilities, cost-effective
- **Qwen3** - Alibaba's multimodal model, good for UI analysis
- **Kimi** - Moonshot AI's model with strong vision
- **Minimax** - Alternative multimodal option

Models must support image input + text output for design analysis.

### Figma Plugin Architecture
- Runs within Figma's plugin sandbox
- Accesses selected nodes/frames via Figma Plugin API
- Exports frames as images for LLM analysis
- UI built with Figma's plugin UI framework (HTML/CSS/JS or React)

## Severity Scoring System (1-5)

Each finding is scored 1-5 with actionable recommendations:

| Score | Level | Description |
|-------|-------|-------------|
| **1** | Critical Problem | One or more issues will likely contribute to task failure, abandonment, and/or downstream impacts. These issues are imperative to fix. |
| **2** | Major Problem | One or more issues could lead to task failure or task workaround and important to fix. |
| **3** | Minor Problem | One or more minor usability issues that are impediments to efficiency and satisfaction, and should be given low priority to fix. |
| **4** | Acceptable | Minor usability flaws that do not impede task success. |
| **5** | Excellent | No issues that impact user success. |

### Score Calculation

- **Overall Design Score**: Average of all finding scores
- **Per-Principle Score**: Average of findings for each principle
- **Severity Badge**: Visual indicator (🔴 1-2, 🟠 3, 🟢 4-5)

### Required for Each Finding

1. **Principle violated** (exact name, e.g., "3. User Control and Freedom")
2. **Specific issue** (describe what you see in the design)
3. **Location** (where in the design - frame name, area, element)
4. **Severity** (1-5 score with level)
5. **Fix recommendation** (specific, actionable - how to fix)

- **Tech Stack**: Figma Plugin API, TypeScript/JavaScript, HTML/CSS for UI
- **API Dependencies**: Requires API keys for chosen LLM providers
- **Performance**: Image export and LLM calls are async; need loading states
- **Cost**: LLM API usage costs scale with number of frames analyzed
- **Security**: API keys stored securely, not exposed in plugin code
- **Figma Limitations**: Plugin runs in sandbox, limited network access

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Start with Gemini 3 as default LLM | Best balance of vision quality and cost for UI analysis | — Pending |
| Single-page analysis first, then flow | Simpler MVP, proves value before complex journey testing | — Pending |
| Actionable feedback format | Designers need specific "what to fix" guidance, not just violations | — Pending |
| Export to report feature | Teams need to share findings, document decisions | — Pending |

---
*Last updated: 2025-02-20 after initialization*
