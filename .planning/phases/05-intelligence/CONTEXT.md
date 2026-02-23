# Phase 5: Intelligence & Optimization

## Phase Overview

**Objective**: Improve analysis quality through research-backed optimizations and user feedback loops

**Purpose**: Make the plugin smarter over time, reducing false positives and improving relevance

**Depends On**: Phase 1 + 2 + 3 + 4 (need full analysis + history first)

---

## Goals

### Primary Goals
1. Implement few-shot prompting (research-based)
2. Add smart prioritization
3. Build learning from user feedback
4. Optimize performance

### Success Criteria
- [ ] Few-shot prompts improve accuracy by 30%+
- [ ] User can accept/reject suggestions
- [ ] Plugin learns from patterns
- [ ] Analysis completes in < 30 seconds
- [ ] Offline mode for cached results

---

## Technical Approach

### 5.1 Prompt Engineering (Research-Based)

**Background**: Berkeley UICrit research showed 55% improvement with few-shot prompting

**Implementation**:
1. Collect example critiques for each principle
2. Create prompt templates with examples
3. Test with/without examples
4. Measure accuracy improvement

**Few-Shot Prompt Structure**:
```
Analyze this UI design for violations of [PRINCIPLE].

Example critiques:

Example 1:
UI: Login screen with 8 input fields
Finding: Too many fields violate Hick's Law
Severity: major
Recommendation: Use progressive disclosure

Example 2:
UI: E-commerce product page
Finding: Clear visual hierarchy guides attention
Severity: (positive - no violation)
Recommendation: None needed

Now analyze this UI:
[USER'S UI IMAGE]

Provide your findings in JSON format:
```

**Example Collection Strategy**:
- Curate 3-5 examples per principle
- Include variety: positive + negative cases
- Mix severity levels
- Update based on user feedback

### 5.2 Smart Suggestions

**Features**:

#### Severity Prioritization
- Group by business impact
- Suggest fixes in order of importance
- Show "quick wins" first

#### Specific Fix Recommendations
- Not just "this is wrong" but "do this instead"
- Link to design resources
- Show before/after mental model

**Example**:
```
🔴 Critical: Hick's Law Violation

Issue: 12 menu items visible without scrolling

Fix: Use mega-menu with categories
- Group items into 4 categories
- Show category icons
- Animate on hover

Resources:
- Nielsen: Progressive Disclosure
- Example: Google Material Navigation
```

#### Best Practice References
- Link to authoritative sources
- Show related principles
- Provide examples from well-known apps

### 5.3 Learning & Adaptation

**Data Collection**:
```typescript
interface UserFeedback {
  findingId: string;
  principle: string;
  originalSeverity: 'critical' | 'major' | 'minor' | 'suggestion';
  userAction: 'accepted' | 'rejected' | 'modified';
  modifiedSeverity?: string;
  userNote?: string;
  timestamp: string;
}
```

**Learning Algorithms**:

1. **Severity Calibration**
   - Track acceptance rate by severity
   - If 90% of "critical" rejected → lower threshold
   - If 10% of "suggestion" accepted → increase threshold

2. **Pattern Recognition**
   - Track commonly rejected findings
   - Identify false positive patterns
   - Auto-adjust prompts

3. **Provider Comparison**
   - Track which provider user prefers
   - Compare accuracy across providers
   - Suggest best provider for use case

**Feedback UI**:
```
┌─────────────────────────────────────────────────┐
│  Was this helpful?                              │
│                                                 │
│  🔴 Hick's Law - "Too many options"           │
│                                                 │
│  [👍 Helpful] [👎 Not helpful] [✏️ Edit]        │
│                                                 │
│  Why not helpful? [optional]                   │
│  ○ Wrong severity  ○ Not applicable             │
│  ○ Vague  ○ Other: [_______]                   │
└─────────────────────────────────────────────────┘
```

### 5.4 Performance Optimization

#### Caching Strategy
```
┌─────────────────────────────────────────────────┐
│              Cache Architecture                  │
├─────────────────────────────────────────────────┤
│                                                 │
│  Request ──► Check Cache ──► Hit? ──► Return   │
│                    │                            │
│                    │ No                        │
│                    ▼                            │
│              LLM Request ──► Store ──► Return  │
│                                                 │
│  Cache Key: MD5(frame_hash + principles + provider)
│  TTL: 24 hours                                  │
└─────────────────────────────────────────────────┘
```

#### Image Compression
- Resize large frames before sending
- Use WebP format (smaller than PNG)
- Quality: 80% (good enough for LLM)

#### Parallel Requests
- Send independent frame requests simultaneously
- Rate limit: respect provider limits
- Show progress with ETA

#### Offline Mode
- Cache recent results
- Show "offline mode" indicator
- Allow viewing past results

**Performance Targets**:
| Metric | Target |
|--------|--------|
| Single frame analysis | < 15 seconds |
| Batch (10 frames) | < 2 minutes |
| UI responsiveness | < 100ms |
| Cache hit | < 1 second |

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Few-shot examples | 3-5 per principle | Balance quality vs token cost |
| Learning | Local only | Privacy concerns |
| Caching | 24 hour TTL | Fresh enough, reduces cost |
| Offline | View-only | Can't analyze offline |

---

## Scope Boundaries

### In Scope
- Few-shot prompting
- User feedback collection
- Severity calibration
- Performance optimization
- Offline viewing

### Out of Scope
- Cloud-based learning
- Real-time collaboration
- Custom model training
- Enterprise features

---

## User Flow - Feedback

```
1. User views results
2. Each finding has feedback buttons
3. User clicks 👍 or 👎
4. Optional: User explains why
5. Feedback stored locally
6. Future prompts adjusted (if enabled)
```

## User Flow - Caching

```
1. User runs analysis on frame
2. Plugin checks cache
3. If cached < 24h → return cached
4. If stale → re-run, update cache
5. User can force refresh
```

---

## Research Integration

### Berkeley UICrit Findings to Apply

| Finding | Implementation |
|---------|----------------|
| 55% improvement with few-shot | Pre-built example prompts |
| 3-5 examples optimal | Prompt template design |
| Positive examples help | Include "good design" cases |
| Domain-specific better | UI-focused examples |

### Continuous Improvement

1. **Monitor**: Track acceptance rates
2. **Analyze**: Identify patterns
3. **Test**: A/B test prompt variations
4. **Deploy**: Push improvements
5. **Repeat**: Continuous feedback loop

---

## Dependencies

- **Phase 1 + 2 + 3 + 4**: Must complete first
- **Research**: UICrit paper findings

---

## Success Metrics

| Metric | Phase 1 Baseline | Phase 5 Target |
|--------|-------------------|----------------|
| Acceptance rate | ~50% | 75%+ |
| False positives | Unknown | < 20% |
| Analysis time | ~20s | < 15s |
| User satisfaction | TBD | 4+/5 |

---

## Next Steps (Pre-Build)

- [ ] Collect few-shot examples for each principle
- [ ] Design feedback collection UI
- [ ] Define caching strategy
- [ ] Set up performance monitoring

---

*Phase 5 Context - Last updated: 2026-02-20*
