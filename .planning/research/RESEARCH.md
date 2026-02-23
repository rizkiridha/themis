# DesignGuard Research

## Figma Plugin Development

### Architecture
- **Plugin Structure**: Runs in Figma's secure sandbox using web technologies (TypeScript/JavaScript, HTML/CSS)
- **UI Framework**: Can use React, Vue, vanilla JS, or any framework
- **API Access**: Interact with Figma files through Plugin API (`figma.currentPage.selection`, node traversal)
- **Build Tools**: Webpack, Rollup, or esbuild for bundling

### Key APIs
- `figma.currentPage.selection` - Get selected frames/nodes
- `figma.showUI()` - Display plugin UI
- Node traversal: `findOne()`, `findAll()`, `loadAllPagesAsync()`
- Image export: Export selected frames as PNG/JPEG for LLM analysis

### Development Setup
```
npm install -g create-figma-plugin
create-figma-plugin my-plugin
```

## LLM Vision APIs

### Gemini (Google)
- **Models**: Gemini 2.5 Flash, Gemini 1.5 Pro
- **Vision**: Supports image input with text prompts
- **API**: `@google/genai` npm package
- **Pricing**: Pay-per-token, free tier available
- **Strengths**: Strong document understanding, native multimodal

### Kimi (Moonshot AI)
- **Models**: `kimi-k2.5`, `moonshot-v1-8k-vision-preview`
- **Vision**: Native multimodal - processes images and video
- **API**: OpenAI-compatible (`https://api.moonshot.ai/v1`)
- **Context**: Up to 256K tokens
- **Strengths**: Visual coding, agentic capabilities, strong reasoning
- **Pricing**: ~$0.60/1M input tokens

### Qwen2.5-VL (Alibaba)
- **Models**: Qwen2.5-VL-7B (open source), Qwen2.5-VL-72B (API)
- **Vision**: Dynamic resolution processing, excellent OCR
- **API**: DashScope or HuggingFace
- **Strengths**: Document parsing, multilingual OCR, UI understanding
- **Local**: Can run via Ollama for offline use

### Minimax
- **Models**: Various multimodal models
- **Vision**: Image understanding capabilities
- **API**: Minimax API platform
- **Note**: Requires investigation for specific capabilities

## Technical Implementation

### Architecture Decision Points

1. **LLM Provider Strategy**
   - Start with Gemini 3 Flash (best cost/quality balance)
   - Support Kimi as alternative for vision-heavy analysis
   - Design abstract LLM interface to swap providers

2. **Image Export Flow**
   ```
   User selects frames → Export to PNG → Base64 encode → Send to LLM → Parse response
   ```

3. **Prompt Engineering**
   - Pre-defined prompts for each UX principle (Tier 1: Nielsen's + Tier 2: Craft)
   - Structured output format (JSON) for consistent parsing
   - Severity classification (critical, major, minor)

4. **Plugin UI**
   - Settings panel for API key configuration
   - Principle selection checkboxes
   - Results display with severity indicators
   - Export to report functionality

### Constraints
- Figma sandbox limits network access - must use `fetch` within plugin
- API keys must be stored securely (user's local storage, not in code)
- Async operations require loading states
- LLM API costs scale with number of frames analyzed

## Berkeley CHI 2024 Research - Key Findings

### Paper: "Generating Automatic Feedback on UI Mockups with Large Language Models"
**Authors:** Peitong Duan, Jeremy Warner, Yang Li, Bjoern Hartmann (UC Berkeley, Google Research)

### Key Insights
- **Validated Approach**: LLMs (specifically GPT-4) can automate heuristic evaluation
- **Figma Plugin**: Built exactly what we're planning - a Figma plugin for UI evaluation
- **Workflow**: Designer selects UI → Selects guidelines → Gets AI feedback → Iterates
- **Performance**: Tested on 51 UIs with multiple guideline sets

### UICrit Dataset (Follow-up Research)
- **Dataset**: 3,059 design critiques for 983 mobile UIs from 7 experienced designers
- **Improvement**: 55% performance gain in LLM-generated feedback using few-shot prompting
- **Key Finding**: Providing example critiques dramatically improves output quality

### Implications for DesignGuard
1. ✓ The approach is validated by academic research
2. Prompt engineering is critical - we need well-crafted prompts for each heuristic
3. Few-shot examples will improve accuracy
4. Multiple guideline support is essential (they tested various sets)

## Next Steps
1. Create ROADMAP.md with phases
2. Design LLM abstraction layer
3. Build MVP with single LLM provider
4. Add multi-provider support
