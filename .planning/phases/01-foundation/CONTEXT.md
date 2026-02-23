# Phase 1: Foundation & Core MVP

## Phase Overview

**Objective**: Ship a working Figma plugin with basic single-frame analysis against Laws of UX

**Purpose**: Prove the core concept works - validate that LLMs can review UI designs automatically

---

## Goals

### Primary Goals
1. Initialize a working Figma plugin project with TypeScript
2. Implement frame selection and image export
3. Integrate Gemini API for vision analysis
4. Build prompts for top 10 Laws of UX
5. Display results in plugin UI

### Success Criteria
- [ ] Plugin installs in Figma and opens UI
- [ ] User can select a frame and trigger analysis
- [ ] Frame is exported as image and sent to Gemini
- [ ] Returns JSON with findings grouped by Nielsen's 10 Heuristics
- [ ] Findings displayed with severity levels and recommendations

---

## Technical Approach

### Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                      Figma Plugin UI                         │
│  ┌─────────────────┐  ┌──────────────────────────────────┐  │
│  │   Selection     │  │        Results Panel              │  │
│  │   Panel        │  │  - Finding 1 (severity)           │  │
│  │  [Select Frame] │  │  - Finding 2 (severity)          │  │
│  │  [Analyze]      │  │  - Finding 3 (severity)          │  │
│  └─────────────────┘  └──────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Core Services                           │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │Frame Exporter│  │ Gemini API  │  │ Result Parser    │  │
│  │              │  │   Client    │  │                  │  │
│  └──────────────┘  └─────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

#### 1. Plugin Setup
- **Build Tool**: esbuild (fast, simple configuration)
- **Language**: TypeScript
- **UI**: Vanilla HTML/CSS/JS (no framework for MVP simplicity)

#### 2. Frame Selection & Export
- Use `figma.currentPage.selection` to get selected nodes
- Filter for FRAME, COMPONENT, INSTANCE nodes
- Export via `node.exportSettings()` → `figma.exportNode()`
- Convert to base64 for API transmission

#### 3. Gemini Integration
- **Model**: Gemini 2.5 Flash (best cost/quality)
- **API**: `@google/generative-ai` npm package
- **Image Format**: PNG, base64 encoded
- **Request**: Send image + prompt → Receive JSON response

#### 4. Prompt Templates (Tier 1: Experience - Nielsen's 10)

Each prompt must:
- Explain the heuristic
- Provide evaluation criteria
- Request specific JSON output format
- Ask for severity and recommendation

**Example Structure**:
```
You are a UX expert. Analyze this UI design for violations of [HEURISTIC NAME].

[HEURISTIC DESCRIPTION]
[WHAT TO LOOK FOR]

Analyze the image and return a JSON array of findings:
{
  "principle": "Exact heuristic name and number",
  "issue": "Specific issue - what you see in the design",
  "location": "Where in the design (frame, area, element)",
  "severity": 1-5,
  "recommendation": "How to fix - specific actionable advice"
}
```

#### 5. Severity Scoring (1-5)

| Score | Level | Description |
|-------|-------|-------------|
| 1 | Critical | Task failure, abandonment likely - MUST fix |
| 2 | Major | Task failure or workaround likely - Important |
| 3 | Minor | Efficiency/satisfaction impacted - Low priority |
| 4 | Acceptable | Minor flaws, doesn't block success |
| 5 | Excellent | No issues impacting success |

Each finding requires:
- Principle violated (exact name)
- Specific issue (what you see)
- Location (where in the design)
- Severity score (1-5)
- Fix recommendation (how to fix)

#### 6. Results Display
- Group findings by heuristic category
- Color-coded severity badges:
  - 🔴 Critical (score: 1)
  - 🟠 Major (score: 2)
  - 🟡 Minor (score: 3)
  - 🟢 Acceptable (score: 4-5)
- Show overall design score
- Click to expand for details with recommendation

---

## Key Decisions Made

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Language | TypeScript | Type safety, better IDE support |
| Build Tool | esbuild | Fast builds, simple config |
| UI Framework | Vanilla HTML/CSS | Minimize complexity for MVP |
| First LLM | Gemini 2.5 Flash | Best cost/quality, well-documented |
| Output Format | JSON | Structured, parseable |
| Heuristics | Tier 1: Nielsen's 10 | Industry standard, most impactful |

---

## Dependencies

- **External**: Gemini API key (user provides)
- **Figma**: Desktop app for testing
- **Node.js**: v18+ for development

---

## Scope Boundaries

### In Scope
- Single frame selection
- Tier 1: Nielsen's 10 Heuristics (10 principles)
- Basic results display
- Gemini API integration

### Out of Scope (Deferred)
- Multiple frame selection (Phase 3)
- Tier 2: Craft - Laws of UX Core (Phase 2)
- Alternative LLM providers (Phase 2)
- Report export (Phase 4)
- History/persistence (Phase 4)

---

## User Flow

```
1. User opens plugin in Figma
2. User selects a frame on canvas
3. User clicks "Analyze" button
4. Plugin exports frame as PNG
5. Plugin sends image to Gemini API
6. Plugin receives and parses JSON response
7. Results displayed in plugin UI
8. User can click findings for details
```

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| No frame selected | Show message: "Please select a frame first" |
| Multiple frame types selected | Filter to frames only, show count |
| API key missing | Show settings panel with input field |
| API error | Show error message, allow retry |
| Invalid JSON response | Log error, show "Unable to parse results" |
| Very large frame | Compress image before sending |

---

## Next Steps (Pre-Build)

- [ ] Confirm MVP scope (just Laws of UX)
- [ ] Verify Gemini API key setup
- [ ] Review Laws of UX prompt requirements
- [ ] Set up Figma developer account (if needed)

---

*Phase 1 Context - Last updated: 2026-02-20*
