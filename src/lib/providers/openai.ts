export async function callOpenAI(
  images: Array<{ data: string; mimeType: string }>,
  prompt: string,
  apiKey: string
): Promise<string> {
  const content: any[] = [];

  for (const img of images) {
    content.push({
      type: 'image_url',
      image_url: { url: `data:${img.mimeType};base64,${img.data}` },
    });
  }
  content.push({ type: 'text', text: prompt });

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 4096,
      messages: [{ role: 'user', content }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  console.log('[Themis] OpenAI response:', JSON.stringify(data).substring(0, 200));
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error(`Empty response from OpenAI: ${JSON.stringify(data).substring(0, 200)}`);
  }
  return text;
}
