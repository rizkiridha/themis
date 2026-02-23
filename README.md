# Themis

An AI-powered Figma plugin for automated UX/UI design reviews using vision-capable Large Language Models (LLMs).

## What This Project Is

Themis is a Figma plugin that analyzes UI designs against established UX principles (Nielsen's 10 Usability Heuristics) using AI. Designers can select any frame or component in Figma, run an analysis, and receive detailed feedback including:

- **Severity scores** (1-5) for each finding
- **Specific usability issues** detected in the design
- **Actionable recommendations** for improvements
- **Export capabilities** for sharing findings with stakeholders

The plugin supports multiple LLM providers (OpenAI, Google Gemini, Anthropic Claude) and automatically exports selected frames as images for AI analysis.

## Technologies Used

- **TypeScript** - Type-safe development
- **React 18** - UI framework for the plugin interface
- **Figma Plugin API** - Integration with Figma's plugin system
- **esbuild** - Fast bundling and build tool
- **Tailwind CSS** - Utility-first CSS framework
- **LLM APIs**: OpenAI GPT-4V, Google Gemini, Anthropic Claude
- **PostCSS & Autoprefixer** - CSS processing

## Local Development Setup

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ 
- [Figma Desktop App](https://www.figma.com/downloads/)
- API keys for at least one LLM provider:
  - [OpenAI](https://platform.openai.com/api-keys)
  - [Google AI Studio](https://aistudio.google.com/app/apikey) (free tier available)
  - [Anthropic](https://console.anthropic.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rizkiridha/themis.git
   cd themis
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the plugin**
   ```bash
   npm run build
   ```
   
   Or for development with hot reload:
   ```bash
   npm run watch
   ```

4. **Import into Figma**
   - Open Figma Desktop App
   - Go to **Plugins** → **Development** → **Import plugin from manifest**
   - Select the `manifest.json` file in the project directory

5. **Configure API Keys**
   - Open the plugin in Figma
   - Click "Settings" at the bottom
   - Add your API key(s) for your preferred LLM provider(s)
   - Click "Save"

6. **Start Analyzing**
   - Select a frame on the canvas
   - Choose an LLM provider from the dropdown
   - Click "Analyze"
   - Review the findings and export results if needed

### Development Scripts

- `npm run build` - Build for production
- `npm run watch` or `npm run dev` - Build with file watching for development

### Project Structure

```
themis/
├── src/
│   ├── components/     # React UI components
│   ├── lib/           # Core logic, LLM providers, types
│   ├── styles/        # CSS styles
│   ├── App.tsx        # Main React app
│   ├── code.ts        # Figma plugin entry point
│   └── ui.tsx         # UI entry point
├── manifest.json      # Figma plugin manifest
├── build.js          # Build configuration
└── tsconfig.json     # TypeScript configuration
```

## License

MIT
