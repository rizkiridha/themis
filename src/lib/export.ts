import { AnalysisResult, DesignFinding, DesignReviewResult, FrameResult } from './types';

// Type guard to check if result is new DesignReviewResult format
function isDesignReviewResult(result: any): result is DesignReviewResult {
  return result && 'structuralClarity' in result && 'cognitiveEfficiency' in result;
}

// Helper to flatten DesignReviewResult findings for display
function flattenDesignFindings(result: DesignReviewResult): (DesignFinding & { layer?: string })[] {
  return [
    ...result.structuralClarity.findings.map(f => ({ ...f, layer: 'Structural' })),
    ...result.cognitiveEfficiency.findings.map(f => ({ ...f, layer: 'Cognitive' })),
    ...result.behavioralConfidence.findings.map(f => ({ ...f, layer: 'Behavioral' })),
  ];
}

function designFindingsToMarkdown(result: DesignReviewResult): string[] {
  const lines: string[] = [];
  
  // Structural Clarity
  if (result.structuralClarity.findings.length > 0) {
    lines.push('## Structural Clarity');
    lines.push('');
    lines.push(result.structuralClarity.summary);
    lines.push('');
    result.structuralClarity.findings.forEach((f, i) => {
      lines.push(`### ${i + 1}. ${f.location}`);
      lines.push('');
      lines.push(`**Observation**: ${f.observation}`);
      lines.push('');
      lines.push(`**Why it matters**: ${f.whyItMatters}`);
      lines.push('');
      lines.push(`**Suggested refinement**: ${f.refinement}`);
      if (f.principleReference) {
        lines.push('');
        lines.push(`*Reference: ${f.principleReference}*`);
      }
      lines.push('');
    });
  }
  
  // Cognitive Efficiency
  if (result.cognitiveEfficiency.findings.length > 0) {
    lines.push('## Cognitive Efficiency');
    lines.push('');
    lines.push(result.cognitiveEfficiency.summary);
    lines.push('');
    result.cognitiveEfficiency.findings.forEach((f, i) => {
      lines.push(`### ${i + 1}. ${f.location}`);
      lines.push('');
      lines.push(`**Observation**: ${f.observation}`);
      lines.push('');
      lines.push(`**Why it matters**: ${f.whyItMatters}`);
      lines.push('');
      lines.push(`**Suggested refinement**: ${f.refinement}`);
      if (f.principleReference) {
        lines.push('');
        lines.push(`*Reference: ${f.principleReference}*`);
      }
      lines.push('');
    });
  }
  
  // Behavioral Confidence
  if (result.behavioralConfidence.findings.length > 0) {
    lines.push('## Behavioral Confidence');
    lines.push('');
    lines.push(result.behavioralConfidence.summary);
    lines.push('');
    result.behavioralConfidence.findings.forEach((f, i) => {
      lines.push(`### ${i + 1}. ${f.location}`);
      lines.push('');
      lines.push(`**Observation**: ${f.observation}`);
      lines.push('');
      lines.push(`**Why it matters**: ${f.whyItMatters}`);
      lines.push('');
      lines.push(`**Suggested refinement**: ${f.refinement}`);
      if (f.principleReference) {
        lines.push('');
        lines.push(`*Reference: ${f.principleReference}*`);
      }
      lines.push('');
    });
  }
  
  return lines;
}

const SEVERITY_LABELS: Record<number, string> = {
  1: 'Critical',
  2: 'Major',
  3: 'Minor',
  4: 'Acceptable',
  5: 'Excellent',
};

function legacyFindingsToMarkdown(result: AnalysisResult): string[] {
  const lines: string[] = [];
  result.findings.forEach((f, i) => {
    const sev = SEVERITY_LABELS[f.severity] ?? String(f.severity);
    const confBadge = f.confidence ? `[${f.confidence} confidence] ` : '';
    lines.push(`### ${i + 1}. ${f.principle} (Severity ${f.severity} — ${sev})`);
    lines.push('');
    lines.push(`**Issue**: ${confBadge}${f.issue}`);
    lines.push('');
    lines.push(`**Location**: ${f.location}`);
    lines.push('');
    lines.push(`**Fix**: ${f.recommendation}`);
    lines.push('');
  });
  return lines;
}

function singleFrameMarkdown(fr: FrameResult): string {
  // Type guard to narrow the union type
  if (isDesignReviewResult(fr.result)) {
    const result = fr.result;
    const lines: string[] = [
      `# Design Review: ${fr.frameName}`,
      '',
      `**Platform**: ${fr.platform} (${fr.width}px)`,
      `**Confidence**: ${result.confidence}`,
      '',
      `**Overall Assessment**: ${result.overallAssessment}`,
      '',
      ...designFindingsToMarkdown(result),
    ];
    return lines.join('\n');
  }
  
  // Legacy format
  const result = fr.result as AnalysisResult;
  const scoreRound = Math.round(result.score);
  const severityLabel = SEVERITY_LABELS[scoreRound] ?? 'Unknown';

  const lines: string[] = [
    `# UX Review: ${fr.frameName}`,
    '',
    `**Platform**: ${fr.platform} (${fr.width}px)`,
    `**Score**: ${result.score.toFixed(1)}/5 — ${severityLabel}`,
    '',
    `**Summary**: ${result.summary}`,
    '',
    '## Findings',
    '',
    ...legacyFindingsToMarkdown(result),
  ];

  return lines.join('\n');
}

function multiFrameMarkdown(frameResults: FrameResult[]): string {
  let totalFindings = 0;
  frameResults.forEach(fr => {
    if (isDesignReviewResult(fr.result)) {
      totalFindings += flattenDesignFindings(fr.result).length;
    } else {
      totalFindings += fr.result.findings.length;
    }
  });

  const lines: string[] = [
    `# UX Review: ${frameResults.length} Frames`,
    '',
    `**Frames**: ${frameResults.map(fr => fr.frameName).join(', ')}`,
    `**Total Findings**: ${totalFindings}`,
    '',
    '---',
    '',
  ];

  frameResults.forEach(fr => {
    // Type guard to narrow the union type
    if (isDesignReviewResult(fr.result)) {
      const result = fr.result;
      const findingCount = flattenDesignFindings(result).length;
      lines.push(`## ${fr.frameName} [${fr.platform} · ${findingCount} findings]`);
      lines.push('');
      lines.push(`**Overall Assessment**: ${result.overallAssessment}`);
      lines.push('');
      lines.push(...designFindingsToMarkdown(result));
    } else {
      const result = fr.result as AnalysisResult;
      const scoreRound = Math.round(result.score);
      const severityLabel = SEVERITY_LABELS[scoreRound] ?? 'Unknown';
      lines.push(`## ${fr.frameName} [${fr.platform} · ${result.score.toFixed(1)}/5 · ${severityLabel}]`);
      lines.push('');
      lines.push(`**Summary**: ${result.summary}`);
      lines.push('');
      if (result.findings.length > 0) {
        lines.push('### Findings', '', ...legacyFindingsToMarkdown(result));
      } else {
        lines.push('No issues found.', '');
      }
    }
    lines.push('---', '');
  });

  return lines.join('\n');
}

export function toMarkdown(frameResults: FrameResult[]): string {
  return frameResults.length === 1
    ? singleFrameMarkdown(frameResults[0])
    : multiFrameMarkdown(frameResults);
}

export function downloadJSON(frameResults: FrameResult[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    frames: frameResults.map(fr => {
      // Type guard to narrow the union type
      if (isDesignReviewResult(fr.result)) {
        const result = fr.result;
        return {
          frameName: fr.frameName,
          platform: fr.platform,
          width: fr.width,
          confidence: result.confidence,
          overallAssessment: result.overallAssessment,
          structuralClarity: result.structuralClarity,
          cognitiveEfficiency: result.cognitiveEfficiency,
          behavioralConfidence: result.behavioralConfidence,
        };
      }
      
      const result = fr.result as AnalysisResult;
      return {
        frameName: fr.frameName,
        platform: fr.platform,
        width: fr.width,
        score: result.score,
        summary: result.summary,
        findings: result.findings,
      };
    }),
  };

  const slug = frameResults.length === 1
    ? frameResults[0].frameName
    : `${frameResults.length}-frames`;

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ux-review-${slug.replace(/\s+/g, '-').toLowerCase()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}