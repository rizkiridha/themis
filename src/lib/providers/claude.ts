export async function callClaude(
  images: Array<{ data: string; mimeType: string }>,
  prompt: string,
  apiKey: string
): Promise<string> {
  const content: any[] = [];

  for (const img of images) {
    content.push({
      type: 'image',
      source: { type: 'base64', media_type: img.mimeType, data: img.data },
    });
  }
  content.push({ type: 'text', text: prompt });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content }],
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    console.error('[Themis] Claude API error', response.status, body);
    let message: string;
    try {
      const err = JSON.parse(body);
      message = err.error?.message || body || `Claude API error: ${response.status}`;
    } catch {
      message = body || `Claude API error: ${response.status}`;
    }
    throw new Error(`${response.status}: ${message}`);
  }

  const data = await response.json();
  console.log('[Themis] Claude response:', JSON.stringify(data).substring(0, 200));

  const textBlocks = Array.isArray(data.content)
    ? data.content
        .filter((c: any) => c && c.type === 'text' && typeof c.text === 'string')
        .map((c: any) => c.text)
    : [];

  const combinedText = textBlocks.join('\n').trim();
  if (!combinedText) {
    throw new Error(`Empty response from Claude: ${JSON.stringify(data).substring(0, 200)}`);
  }
  return combinedText;
}
