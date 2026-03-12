export async function callGemini(
  images: Array<{ data: string; mimeType: string }>,
  prompt: string,
  apiKey: string
): Promise<string> {
  const requestParts: any[] = [];

  for (const img of images) {
    requestParts.push({ inlineData: { mimeType: img.mimeType, data: img.data } });
  }
  requestParts.push({ text: prompt });

  const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: requestParts }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  console.log('[Themis] Gemini response:', JSON.stringify(data).substring(0, 200));

  const responseParts = data.candidates?.[0]?.content?.parts;
  const textBlocks = Array.isArray(responseParts)
    ? responseParts
        .filter((p: any) => p && typeof p.text === 'string')
        .map((p: any) => p.text)
    : [];

  const combinedText = textBlocks.join('\n').trim();
  if (!combinedText) {
    throw new Error(`Empty response from Gemini: ${JSON.stringify(data).substring(0, 200)}`);
  }
  return combinedText;
}
