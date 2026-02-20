# DesignGuard - UX/UI Review Figma Plugin

## What This Is

A Figma plugin that automatically reviews design files against established UX/UI principles to catch usability issues before they reach users. Designers can select frames or entire flows, and the plugin analyzes them using vision-capable LLMs against the Laws of UX, Nielsen's 10 Usability Heuristics, and the Laws of UI, providing actionable feedback with specific violations and recommendations.

## Core Value

**Catch usability issues in the design phase before they become expensive problems in production.**

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Plugin can analyze single Figma frames/pages for UX/UI compliance
- [ ] Plugin can analyze end-to-end user journey flows
- [ ] Reviews against Laws of UX (lawsofux.com)
- [ ] Reviews against Nielsen's 10 Usability Heuristics
- [ ] Reviews against Laws of UI (uilaws.com)
- [ ] Supports multiple vision-capable LLM providers (Gemini 3, Qwen3, Kimi, Minimax)
- [ ] Generates specific, actionable feedback with severity levels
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

**Laws of UX (https://lawsofux.com/)**
- Jakob's Law, Fitts's Law, Hick's Law, Miller's Law, etc.
- 21 established psychological principles

**Nielsen's 10 Usability Heuristics (https://www.nngroup.com/articles/ten-usability-heuristics/)**
- Visibility of system status, Match between system and real world, User control and freedom, etc.
- Industry standard for usability evaluation

**Laws of UI (https://www.uilaws.com/)**
- Visual hierarchy, Typography, Color theory, Spacing laws
- Interface-specific principles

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

## Constraints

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
