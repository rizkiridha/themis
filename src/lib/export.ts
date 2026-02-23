import { AnalysisResult, FrameResult } from './types';

const SEVERITY_LABELS: Record<number, string> = {
  1: 'Critical',
  2: 'Major',
  3: 'Minor',
  4: 'Acceptable',
  5: 'Excellent',
};

function findingsMarkdown(result: AnalysisResult): string[] {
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
  const scoreRound = Math.round(fr.result.score);
  const severityLabel = SEVERITY_LABELS[scoreRound] ?? 'Unknown';

  const lines: string[] = [
    `# UX Review: ${fr.frameName}`,
    '',
    `**Platform**: ${fr.platform} (${fr.width}px)`,
    `**Score**: ${fr.result.score.toFixed(1)}/5 — ${severityLabel}`,
    '',
    `**Summary**: ${fr.result.summary}`,
    '',
    '## Findings',
    '',
    ...findingsMarkdown(fr.result),
  ];

  return lines.join('\n');
}

function multiFrameMarkdown(frameResults: FrameResult[]): string {
  const totalFindings = frameResults.reduce((acc, fr) => acc + fr.result.findings.length, 0);
  const avgScore = frameResults.reduce((acc, fr) => acc + fr.result.score, 0) / frameResults.length;

  const lines: string[] = [
    `# UX Review: ${frameResults.length} Frames`,
    '',
    `**Frames**: ${frameResults.map(fr => fr.frameName).join(', ')}`,
    `**Total Findings**: ${totalFindings}`,
    `**Average Score**: ${avgScore.toFixed(1)} / 5`,
    '',
    '---',
    '',
  ];

  frameResults.forEach(fr => {
    const scoreRound = Math.round(fr.result.score);
    const severityLabel = SEVERITY_LABELS[scoreRound] ?? 'Unknown';
    lines.push(`## ${fr.frameName} [${fr.platform} · ${fr.result.score.toFixed(1)}/5 · ${severityLabel}]`);
    lines.push('');
    lines.push(`**Summary**: ${fr.result.summary}`);
    lines.push('');
    if (fr.result.findings.length > 0) {
      lines.push('### Findings', '', ...findingsMarkdown(fr.result));
    } else {
      lines.push('No issues found.', '');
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
    frames: frameResults.map(fr => ({
      frameName: fr.frameName,
      platform: fr.platform,
      width: fr.width,
      score: fr.result.score,
      summary: fr.result.summary,
      findings: fr.result.findings,
    })),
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
