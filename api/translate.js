export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, level } = req.body;

  if (!text || !level) {
    return res.status(400).json({ error: 'Missing text or level' });
  }

  const prompt = `あなたはフランス語教師です。以下の日本語テキストをフランス語に翻訳し、${level}レベルの学習者向けに解説してください。

日本語: "${text}"
レベル: ${level}

以下のJSON形式のみで返答してください（前後に余計なテキストやバッククォートは含めないこと）:
{
  "french": "フランス語訳の文",
  "pronunciation": "カタカナ読み（例：ボンジュール、コマン タレヴー）",
  "pronunciation_tips": [
    {"point": "注目ポイント", "detail": "具体的な説明"}
  ],
  "grammar": [
    {"focus": "文法項目名", "explanation": "わかりやすい日本語解説（${level}レベル向け）"}
  ],
  "vocab": [
    {"fr": "単語", "ja": "意味"}
  ]
}
vocabは3〜5個、grammarは2〜3個、pronunciation_tipsは1〜2個にしてください。`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    const raw = data.content.map(c => c.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    res.status(200).json(result);
  } catch (e) {
    res.status(500).json({ error: 'Translation failed' });
  }
}
