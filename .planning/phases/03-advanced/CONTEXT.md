# Phase 3: Advanced Analysis Features

## Phase Overview

**Objective**: Enable complex analysis scenarios - multiple frames, user flows, comparisons

**Purpose**: Handle real-world design workflows beyond single-frame analysis

**Depends On**: Phase 1 + Phase 2 (MVP + expanded heuristics)

---

## Goals

### Primary Goals
1. Multi-frame batch analysis
2. User flow analysis
3. Before/After comparison
4. Contextual platform analysis
5. Design system compliance checking

### Success Criteria
- [ ] Can analyze 10+ frames in batch
- [ ] Can identify navigation flow issues
- [ ] Can compare two versions of a design
- [ ] Platform-specific feedback (mobile/desktop)
- [ ] Design system violation detection

---

## Technical Approach

### 3.1 Multi-Frame Analysis

**Challenge**: LLM rate limits, performance

**Solution**: 
- Queue requests with delay between calls progress indicator

- Show- Aggregate results by frame

**Flow**:
```
User selects N frames
    │
    ▼
┌─────────────────────┐
│  Export all frames  │
│  (parallel or seq)  │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Queue LLM requests │◄── Rate limit: 60 req/min (Gemini)
│  with delay         │
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Aggregate results  │
│  Group by frame     │
└─────────────────────┘
    │
    ▼
Display combined report
```

**Data Structure**:
```typescript
interface BatchAnalysisResult {
  frames: {
    id: string;
    name: string;
    findings: Finding[];
  }[];
  crossFrameFindings: Finding[]; // Issues found across multiple frames
  summary: {
    totalFrames: number;
    totalFindings: number;
    bySeverity: { critical: number; major: number; minor: number; suggestion: number; };
  };
}
```

### 3.2 User Flow Analysis

**Concept**: Analyze connected frames to understand user journey

**Detection Methods**:
1. **Manual selection**: User selects frames in order
2. **Frame connections**: Use Figma's prototyping connections
3. **Naming convention**: `screen1 -> screen2 -> screen3`

**Analysis Types**:
- **Navigation consistency**: Do buttons lead to expected screens?
- **State preservation**: Does data carry across screens?
- **Context flow**: Is there logical progression?
- **Missing screens**: Are there gaps in the flow?

**Flow Diagram**:
```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Screen  │───►│  Screen  │───►│  Screen  │───►│  Screen  │
│    A     │    │    B     │    │    C     │    │    D     │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
      │              │              │              │
      ▼              ▼              ▼              ▼
  [Frame 1]      [Frame 2]      [Frame 3]      [Frame 4]
      │              │              │              │
      └──────────────┴──────────────┴──────────────┘
                           │
                           ▼
                 ┌─────────────────┐
                 │  Flow Analysis  │
                 │  - Navigation   │
                 │  - Context      │
                 │  - Consistency  │
                 └─────────────────┘
```

### 3.3 Before/After Comparison

**Use Cases**:
- Compare iterations of same design
- Verify fixes worked
- Track design progress

**Method**:
1. User loads "Before" version (or selects frames)
2. User loads "After" version (or selects frames)
3. Plugin aligns frames by name or similarity
4. Plugin compares findings

**Comparison Output**:
```typescript
interface ComparisonResult {
  resolved: Finding[];      // Issues that were fixed
  new: Finding[];          // New issues in After
  worsened: Finding[];     // Issues that got worse
  unchanged: Finding[];     // Issues that persist;
  improved: Finding[];       // Issues with better severity;
}
```

### 3.4 Contextual Analysis

**Platform Detection**:
- **Mobile**: < 480px width, touch targets, stacked layouts
- **Tablet**: 481px - 1024px, hybrid interactions
- **Desktop**: > 1024px, hover states, complex navigation

**Checks by Platform**:
| Check | Mobile | Tablet | Desktop |
|-------|--------|--------|---------|
| Touch target size (44px+) | ✓ | ✓ | |
| Hover interactions | | | ✓ |
| Screen density | ✓ | | |
| Navigation complexity | | ✓ | ✓ |

**Dark/Light Mode**:
- Detect color scheme from screenshot
- Provide mode-specific feedback
- Check contrast in both modes

### 3.5 Design System Compliance

**Supported Systems** (initially):
- Material Design (Google)
- iOS Human Interface Guidelines (Apple)
- Fluent (Microsoft)
- Custom (user-defined tokens)

**Checks**:
```typescript
interface DesignSystemCheck {
  system: 'material' | 'ios' | 'fluent' | 'custom';
  checks: {
    colors: { expected: string[]; tolerance: number; };
    typography: { expected: { font: string; size: number; weight: number; }[]; };
    spacing: { expected: number[]; };
    components: { expected: string[]; };
  };
}
```

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frame limit per batch | 20 | Balance performance vs utility |
| Flow detection | Manual first | Automatic is complex |
| Design systems | Material + iOS first | Most common |
| Comparison | Side-by-side | Most intuitive |

---

## Scope Boundaries

### In Scope
- Batch analysis (up to 20 frames)
- User flow (user-selected order)
- Before/After comparison
- Platform detection
- Design system checks (Material, iOS)

### Out of Scope (Deferred)
- Automatic flow detection (AI)
- Custom design system builder
- Real-time collaboration
- Report export (Phase 4)
- Learning (Phase 5)

---

## User Flow - Multi-Frame

```
1. User selects multiple frames (Shift+click)
2. User clicks "Analyze Batch"
3. Plugin shows progress (Frame 1/10, 2/10...)
4. Results show per-frame findings
5. Summary shows cross-frame issues
```

## User Flow - Flow Analysis

```
1. User selects frames in navigation order
2. Or user uses prototyping connections
3. User clicks "Analyze Flow"
4. Plugin maps connections
5. Plugin evaluates:
   - Navigation patterns
   - Context preservation
   - Missing steps
6. Results show flow health
```

## User Flow - Comparison

```
1. User clicks "Compare Versions"
2. User selects "Before" frames
3. User selects "After" frames
4. Plugin aligns and compares
5. Results show:
   - What was fixed
   - What got worse
   - What's new
```

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| Batch too large | Warn user, suggest splitting |
| Unaligned frames | Allow manual mapping |
| Flow disconnected | Show visual map, ask for input |
| Design system mismatch | Provide custom token option |

---

## Dependencies

- **Phase 1 + 2**: Must complete first
- **Figma**: Prototyping (for auto flow detection)

---

## Next Steps (Pre-Build)

- [ ] Define exact batch size limit
- [ ] Design flow selection UI
- [ ] Research design system token formats
- [ ] Plan comparison UI

---

*Phase 3 Context - Last updated: 2026-02-20*
