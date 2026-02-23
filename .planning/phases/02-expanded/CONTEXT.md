# Phase 2: Craft Principles & Multi-Provider

## Phase Overview

**Objective**: Add Tier 2 (Laws of UX Core) and alternative LLM providers

**Purpose**: Complete the principle coverage with cognitive psychology fundamentals and give users provider choice

**Depends On**: Phase 1 (foundation must work first)

---

## Goals

### Primary Goals
1. Add Tier 2: Craft (Laws of UX Core - 8 principles)
2. Integrate Kimi (Moonshot AI) as alternative provider
3. Create abstract LLM interface for easy provider switching

### Success Criteria
- [ ] All 18 principles available (Tier 1: 10 + Tier 2: 8)
- [ ] User can select which principles to check
- [ ] User can switch between Gemini and Kimi
- [ ] Results are consistent regardless of provider
- [ ] API keys stored securely per provider

---

## Technical Approach

### Expanded Heuristic Sets

#### Tier 1: Experience (Nielsen's 10) - Already in Phase 1
See Phase 1 CONTEXT.md for full list.

#### Tier 2: Craft (Laws of UX Core)
| # | Principle | Focus Area |
|---|-----------|------------|
| 11 | Fitts's Law | Touch target size ≥44×44px |
| 12 | Hick's Law | Decision time, <7 options |
| 13 | Miller's Law | 7±2 items in working memory |
| 14 | Jakob's Law | Follow platform conventions |
| 15 | Law of Proximity | Related items close together |
| 16 | Law of Similarity | Similar elements = related |
| 17 | Von Restorff Effect | Distinct items are memorable |
| 18 | Aesthetic-Usability Effect | Visual polish perceived as usable |

### LLM Provider Abstraction

```
┌─────────────────────────────────────────────────────────────┐
│                    LLM Provider Interface                     │
├─────────────────────────────────────────────────────────────┤
│  interface LLMProvider {                                    │
│    name: string;                                            │
│    analyze(image: Buffer, prompt: string): Promise<Result>; │
│    validateKey(apiKey: string): Promise<boolean>;          │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
   ┌────────────┐  ┌────────────┐  ┌────────────┐
   │  Gemini    │  │    Kimi    │  │   Qwen    │
   │  Provider  │  │  Provider  │  │  Provider  │
   └────────────┘  └────────────┘  └────────────┘
```

### Provider-Specific Implementations

#### Gemini (Google)
- **Package**: `@google/generative-ai`
- **Models**: `gemini-2.0-flash`, `gemini-1.5-pro`
- **Image**: Direct base64 upload
- **Prompt**: Standard format

#### Kimi (Moonshot AI)
- **Package**: OpenAI-compatible (use `openai` package)
- **Base URL**: `https://api.moonshot.ai/v1`
- **Models**: `kimi-k2.5`, `moonshot-v1-8k-vision-preview`
- **Image**: Base64 with `image_url` type
- **Prompt**: May need adjustment for best results

---

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Provider abstraction | Required | Allow switching without code changes |
| Kimi as second provider | Yes | Strong vision, good pricing |
| Qwen | Optional | Depends on API availability |
| User preferences | Stored locally | `figma.clientStorage` |

---

## Scope Boundaries

### In Scope
- All 18 principles (Tier 1 + Tier 2)
- Gemini + Kimi providers
- Provider selection UI
- API key management per provider
- Principle selection checkboxes

### Out of Scope (Deferred)
- Flow analysis (Phase 3)
- Report export (Phase 4)
- Historical analysis (Phase 4)
- Learning/adaptation (Phase 5)

---

## User Flow

```
1. User opens plugin
2. User goes to Settings
3. User enters API key for chosen provider(s)
4. User selects "Analysis Settings"
5. User checks which principle sets to use
6. User selects which specific principles (optional)
7. User runs analysis
8. Results include findings from selected principles
```

---

## Prompt Engineering

Each principle needs:
1. **Name**: Clear identifier
2. **Description**: What the principle means
3. **Evaluation Criteria**: What to look for
4. **Severity Guide**: When is it critical vs minor?
5. **Recommendation Template**: How to fix common issues

**Example Prompt Structure**:
```
Analyze this UI for [PRINCIPLE NAME].

Principle: [One-line description]
Evaluation criteria:
- [Criterion 1]
- [Criterion 2]

Output JSON:
{
  "principle": "Principle Name",
  "findings": [
    {
      "issue": "Description",
      "severity": "critical|major|minor|suggestion",
      "location": "Where in the design",
      "recommendation": "How to fix"
    }
  ]
}
```

---

## Data Storage

| Data | Storage | Method |
|------|---------|--------|
| API keys | Secure | `figma.clientStorage` (encrypted) |
| Provider preference | Local | `figma.clientStorage` |
| Selected principles | Local | `figma.clientStorage` |

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| Invalid API key | Show error, link to key setup |
| Provider unavailable | Fall back to other provider or show error |
| Rate limit hit | Queue requests, show progress |
| Prompt too long | Truncate or use shorter version |

---

## Dependencies

- **Phase 1**: Must complete first
- **External**: Kimi API key (optional)
- **Testing**: Need accounts for both providers

---

## Next Steps (Pre-Build)

- [ ] Review Nielsen's Heuristics prompt requirements
- [ ] Review Visual Design Principles prompt requirements
- [ ] Verify Kimi API setup
- [ ] Design provider selection UI

---

*Phase 2 Context - Last updated: 2026-02-20*
