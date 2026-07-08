// api/translate.js — Vercel Serverless Function
// API ключ хранится в переменных окружения Vercel (не виден пользователям)

export default async function handler(req, res) {
  // Разрешаем только POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { system, user } = req.body;
  if (!system || !user) {
    return res.status(400).json({ error: 'Missing system or user' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6', // Sonnet — лучше знает каракалпакский
        max_tokens: 1500,
        system: `ЯЗЫК: Ты работаешь СТРОГО с КАРАКАЛПАКСКИМ языком (қарақалпақ тили). НЕ казахский, НЕ узбекский. Используй словарь Баскакова 1958 и 7-томный толковый словарь 2023.\n\n${system}`,
        messages: [{ role: 'user', content: user }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'API error' });
    }

    const text = data.content?.[0]?.text || '{}';
    return res.status(200).json({ text });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}