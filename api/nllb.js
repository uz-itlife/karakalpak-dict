import { QQ_RULES, qqPostCheck } from './_lib/qqCheck.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { text, dir } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'No text' });

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.json({ error: 'no_token' });
  }

  const isToRU = dir === 'kk2ru' || dir === 'qq2ru';
  const isToLatin = dir === 'ru2qq';
  const prompt = isToRU
    ? `Переведи следующий текст с каракалпакского языка на русский язык. Верни только перевод, без пояснений.\n\n${text}`
    : isToLatin
    ? `Переведи следующий текст с русского языка на каракалпакский язык, используя латинский алфавит (Qaraqalpaqsha lotin). Верни только перевод, без пояснений.\n\n${text}`
    : `Переведи следующий текст с русского языка на каракалпакский язык, используя кириллицу (қарақалпақ кирилл жазыўы, w — «ў»). Верни только перевод, без пояснений.\n\n${text}`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: `Ты переводчик. Каракалпакский язык (қарақалпақ тили) — НЕ казахский, НЕ узбекский, НЕ турецкий.\n\n${QQ_RULES}`,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (r.status === 401) return res.json({ error: 'token_permission' });
    if (!r.ok) {
      const t = await r.text();
      return res.json({ error: `API ${r.status}: ${t.slice(0, 120)}` });
    }

    const data = await r.json();
    const translated = data.content?.[0]?.text?.trim();
    if (translated && !isToRU) {
      // Проверка каракалпакского результата; ошибка проверки не должна ломать перевод
      try { return res.json(qqPostCheck(translated)); }
      catch (e) { console.error('qqPostCheck', e); }
    }
    if (translated) return res.json({ text: translated });
    return res.json({ error: JSON.stringify(data).slice(0, 120) });
  } catch (e) {
    const cause = e.cause?.message || e.cause?.code || '';
    res.status(502).json({ error: `${e.message}${cause ? ': ' + cause : ''}` });
  }
}
