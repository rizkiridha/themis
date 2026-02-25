# DesignGuard Roadmap

## Project Overview
**Goal**: Figma plugin that automatically reviews design files against UX/UI principles using vision-capable LLMs.

**Target Users**: UX/UI designers, design teams, solo designers

---

## Phase 1: Foundation & Core MVP
**Objective**: Ship a working plugin with basic single-frame analysis

### 1.1 Plugin Setup
- [ ] Initialize Figma plugin project with TypeScript
- [ ] Set up build pipeline (esbuild/webpack)
- [ ] Configure plugin manifest and UI entry points
- [ ] Implement basic UI shell (header, content area, footer)

### 1.2 Frame Selection & Export
- [ ] Access selected frames via `figma.currentPage.selection`
- [ ] Export frames as PNG/JPEG images
- [ ] Handle multiple frame selection
- [ ] Show loading states during export

### 1.3 LLM Integration (Gemini)
- [ ] Set up Gemini API client in plugin
- [ ] Create image-to-base64 encoding
- [ ] Implement prompt templates for heuristics
- [ ] Parse JSON responses from LLM
- [ ] Handle API errors gracefully
- [ ] Add API key management UI

### 1.4 Core Heuristics (Tier 1: Experience)
- [ ] Implement prompts for Nielsen's 10 Heuristics:
  - [ ] 1. Visibility of System Status
  - [ ] 2. Match Between System and Real World
  - [ ] 3. User Control and Freedom
  - [ ] 4. Consistency and Standards
  - [ ] 5. Error Prevention
  - [ ] 6. Recognition Rather Than Recall
  - [ ] 7. Flexibility and Efficiency of Use
  - [ ] 8. Aesthetic and Minimalist Design
  - [ ] 9. Help Users Recognize, Diagnose, and Recover from Errors
  - [ ] 10. Help and Documentation
- [ ] Define severity levels (1-5 scoring system)
- [ ] Create structured output format

### 1.5 Results Display
- [ ] Render findings in plugin UI
- [ ] Group by heuristic category
- [ ] Show severity indicators
- [ ] Display recommendation for each issue
- [ ] Link to relevant principle (deep dive)

**Deliverable**: Working plugin that analyzes single frames against Tier 1 (Nielsen's 10 Heuristics) with 1-5 severity scoring

---

## Phase 2: Craft Principles & Multi-Provider
**Objective**: Add Tier 2 (Laws of UX Core) and alternative LLM providers

### 2.1 Tier 2: Craft (Laws of UX Core)
- [ ] 11. Fitts's Law - Touch targets ≥44×44px
- [ ] 12. Hick's Law - <7 options without grouping
- [ ] 13. Miller's Law - 7±2 items in working memory
- [ ] 14. Jakob's Law - Follow platform conventions
- [ ] 15. Law of Proximity - Related items close together
- [ ] 16. Law of Similarity - Similar elements = related
- [ ] 17. Von Restorff Effect - Distinct items are memorable
- [ ] 18. Aesthetic-Usability Effect - Visual polish matters

### 2.2 Alternative LLM Providers
- [ ] Kimi (Moonshot AI) integration
  - [ ] API client setup
  - [ ] Vision prompt adaptation
  - [ ] Response parsing
- [ ] Qwen2.5-VL integration (optional)
- [ ] Abstract LLM interface for easy swapping
- [ ] Provider selection UI

### 2.3 User Preferences
- [ ] Save preferred LLM provider
- [ ] Remember API keys securely
- [ ] Default heuristic set selection

**Deliverable**: Full heuristic coverage with provider flexibility

---

## Phase 3: Advanced Analysis Features
**Objective**: Multi-frame analysis, flow analysis, advanced use cases

### 3.1 Multi-Frame Analysis
- [ ] Select and analyze multiple frames at once
- [ ] Batch LLM requests with rate limiting
- [ ] Aggregate results across frames
- [ ] Identify cross-frame consistency issues

### 3.2 User Flow Analysis
- [ ] Analyze connected frames as flows
- [ ] Evaluate navigation patterns
- [ ] Check for broken flows
- [ ] Assess user journey coherence
- [ ] Context preservation between screens

### 3.3 Before/After Comparison
- [ ] Load two versions of same design
- [ ] Compare improvements
- [ ] Highlight what changed
- [ ] Assess if issues were resolved

### 3.4 Contextual Analysis
- [ ] Platform-specific checks (mobile, desktop, web)
- [ ] Dark mode / light mode analysis
- [ ] Responsive design considerations
- [ ] Accessibility-focused checks (color contrast, touch targets)

### 3.5 Design System Compliance
- [ ] Check against common design systems (Material, iOS, etc.)
- [ ] Verify component usage consistency
- [ ] Spacing and typography consistency
- [ ] Color palette adherence

**Deliverable**: Comprehensive analysis covering complex real-world scenarios

---

## Phase 4: Output & Reporting
**Objective**: Flexible export options for team collaboration (PDF export and History management)

### 4.1 Report Generation
- [x] Export as PDF report (04-01)
- [ ] Export as Markdown (deferred)
- [ ] Export as JSON (deferred)
- [x] Include visual snapshots in reports (PDF with screenshots)

### 4.2 Results Management
- [x] Save analysis history locally (04-02)
- [x] Tag and categorize past reviews (04-02)
- [ ] Compare historical analyses (deferred)
- [ ] Export/import functionality (deferred)

### 4.3 Sharing & Collaboration
- [ ] Generate shareable links (deferred)
- [ ] Share findings with team members (deferred)
- [ ] Embed results in design files (as comments) (deferred)

### 4.4 Integration Ecosystem
- [ ] Webhook notifications (deferred)
- [ ] Figma comments integration (deferred)
- [ ] API for CI/CD pipelines (optional enterprise) (deferred)

**Deliverable**: Professional reporting with PDF export and history management

---

## Phase 5: Intelligence & Optimization
**Objective**: Improve quality through research-backed optimizations

### 5.1 Prompt Engineering (Research-Based)
- [ ] Implement few-shot prompting with example critiques
- [ ] Create heuristic-specific prompt templates
- [ ] Optimize for different LLM providers
- [ ] Build prompt library based on UICrit findings

### 5.2 Smart Suggestions
- [ ] Prioritize issues by severity
- [ ] Suggest specific fixes (not just problems)
- [ ] Provide best practice references
- [ ] Link to relevant design resources

### 5.3 Learning & Adaptation
- [ ] Track user actions on suggestions
- [ ] Learn from accepted/rejected recommendations
- [ ] User feedback collection
- [ ] Continuous prompt improvement

### 5.4 Performance Optimization
- [ ] Caching frequent analyses
- [ ] Parallel LLM requests
- [ ] Image compression optimization
- [ ] Offline capability for cached results

**Deliverable**: Intelligent, continuously improving system

---

## Use Case Coverage

### Primary Use Cases
| # | Use Case | Phase | Description |
|---|----------|-------|-------------|
| 1 | Quick Frame Review | 1 | Select a frame, get instant UX feedback |
| 2 | Full Heuristic Check | 2 | Run comprehensive analysis against all principles |
| 3 | Multi-Provider Choice | 2 | Switch between Gemini, Kimi, etc. |
| 4 | Flow Analysis | 3 | Analyze user journey across multiple screens |
| 5 | Design Comparison | 3 | Compare before/after versions |
| 6 | Team Reporting | 4 | Generate shareable reports |

### Secondary Use Cases
| # | Use Case | Phase | Description |
|---|----------|-------|-------------|
| 7 | Accessibility Review | 3 | Check contrast, touch targets, screen reader |
| 8 | Platform Optimization | 3 | Mobile vs desktop specific advice |
| 9 | Design System Audit | 3 | Verify compliance with design tokens |
| 10 | Batch Processing | 3 | Analyze entire pages/flows automatically |
| 11 | Historical Tracking | 4 | Track design quality over time |
| 12 | CI/CD Integration | 4 | Automated checks in design pipelines |

### Edge Cases
| # | Use Case | Phase | Description |
|---|----------|-------|-------------|
| 13 | Empty Frames | 1 | Handle no selection gracefully |
| 14 | Very Large Designs | 1 | Chunk very large frames |
| 15 | API Failures | 1-2 | Retry logic, offline handling |
| 16 | Rate Limiting | 3 | Queue and process large batches |
| 17 | Privacy-Sensitive | 5 | Local-only processing option |

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Figma Plugin UI                         │
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │Settings │  │ Selection │  │ Results  │  │  Export    │  │
│  │  Panel  │  │   Panel   │  │   Panel  │  │   Panel    │  │
│  └─────────┘  └──────────┘  └──────────┘  └────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Core Services                           │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │Frame Exporter│  │LLM Abstraction│  │ Result Parser   │  │
│  └──────────────┘  └─────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │Prompt Library│  │ Heuristic   │  │ Report Generator │  │
│  │              │  │ Engine      │  │                  │  │
│  └──────────────┘  └─────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    LLM Providers                             │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐              │
│  │  Gemini   │  │   Kimi    │  │  Qwen VL  │   ...        │
│  └───────────┘  └───────────┘  └───────────┘              │
└─────────────────────────────────────────────────────────────┘
```

---

## Success Metrics

### Phase 1 (MVP)
- [ ] Plugin installs and runs in Figma
- [ ] Can analyze selected frame with Gemini
- [ ] Returns findings with 1-5 severity scores
- [ ] Each finding includes: principle, issue, location, severity, recommendation
- [ ] User can select which heuristics to check

### Phase 2 ✅
- [x] All 18 principles implemented (Tier 1: Experience + Tier 2: Craft)
- [x] Can switch between 2+ LLM providers (Claude, OpenAI, Gemini)
- [x] Results are consistent across providers
- [x] Export: Copy Markdown + Download JSON
- [x] Accessibility mode (WCAG-focused checks)

### Phase 3 ✅ (partial)
- [x] Per-frame batch analysis with individual results
- [x] Platform detection (Mobile / Tablet / Desktop) from frame width
- [x] Platform-aware prompts injected at analysis time
- [x] Progressive results display during multi-frame analysis
- [ ] Before/after comparison (deferred)
- [ ] Design system compliance (deferred)

### Phase 4
- [x] PDF export implemented (04-01-PLAN.md)
- [x] History management implemented (04-02-PLAN.md)
- [ ] Share functionality works (deferred)

### Phase 5
- [ ] Few-shot prompting improves accuracy
- [ ] User feedback loop functional
- [ ] Performance < 30s for single frame

---

## Timeline Estimate

| Phase | Focus | Estimated Time |
|-------|-------|----------------|
| 1 | Foundation & MVP | 2-3 weeks |
| 2 | Expanded Heuristics | 1-2 weeks |
| 3 | Advanced Analysis | 2-3 weeks |
| 4 | Output & Reporting | 1-2 weeks |
| 5 | Intelligence | 2-3 weeks |

**Total**: ~8-13 weeks for full implementation

---

*Last updated: 2026-02-20*
