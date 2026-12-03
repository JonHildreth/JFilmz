let cachedGroqModel = null

async function getGroqModels(apiKey) {
  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${apiKey}` },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'Failed to list Groq models')

  const valid = (data.data || [])
    .filter(
      (m) =>
        m.active !== false &&
        !m.id.includes('whisper') &&
        !m.id.includes('guard') &&
        !m.id.includes('tts') &&
        !m.id.includes('orpheus') &&
        !m.id.includes('safeguard')
    )
    .map((m) => m.id)

  return valid.sort((a, b) => {
    const score = (id) => {
      if (id.includes('gpt-oss-120b')) return 6
      if (id.includes('llama-4')) return 5
      if (id.includes('llama-3.3-70b')) return 4
      if (id.includes('gpt-oss-20b')) return 3
      if (id.includes('qwen')) return 2
      return 1
    }
    return score(b) - score(a)
  })
}

async function askGroq(apiKey, model, systemInstruction, userContent) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userContent },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.85,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`${model}: ${data.error?.message || 'failed'}`)
  return data.choices?.[0]?.message?.content || '{}'
}

export async function POST(req) {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const groqKey = process.env.GROQ_API_KEY
  if (!groqKey) {
    return Response.json(
      { error: 'GROQ_API_KEY is missing! Check .env.local + vite.config.js and restart npm run dev -- --host.' },
      { status: 500 }
    )
  }

  try {
    const { mode, prompt, tasteSummary, excludeTitles = [], lang = 'en' } = await req.json()

    const systemInstruction = `You are the JFilmz Exclusive Film Club Concierge.
Your job is to recommend 6 real feature films tailored to the user's request and taste profile.

Rules:
- ${lang === 'id' ? 'Write the "intro" and every "reason" in natural, casual Bahasa Indonesia (Indonesian). Keep movie "title" in its official English/original title so TMDB finds it.' : 'Write in English.'}
- NEVER recommend any movie from this already-watched / excluded list: ${excludeTitles.join(', ') || 'None'}.
- Consider their 4-category ratings (Plot, Acting, Visuals, Character Dev), their written reviews, and their Favorite Director/Actor.
- If mode is "club", bridge the tastes of ALL listed club members so everyone will enjoy it.
- Keep "intro" to 1 punchy sentence.
- Keep each movie's "reason" to 1-2 short, specific sentences explaining WHY it fits their exact ratings/tastes.
- Return valid JSON ONLY with this exact shape:
{
  "intro": "Short 1-sentence intro",
  "picks": [
    { "title": "Exact Movie Title", "year": "1999", "reason": "Why it fits..." }
  ]
}`

    const userContent = `Mode: ${mode === 'club' ? 'Club Matchmaker (blend all members)' : 'Solo (just this member)'}
User request / vibe: ${prompt || 'Surprise me with 3 killer picks based on our taste DNA'}

Taste Data:
${tasteSummary}`

    const candidates = cachedGroqModel
      ? [cachedGroqModel]
      : await getGroqModels(groqKey)

    let rawText = null
    let lastError = 'No working Groq model found'

    for (const model of candidates) {
      try {
        rawText = await askGroq(groqKey, model, systemInstruction, userContent)
        cachedGroqModel = model
        break
      } catch (err) {
        lastError = err.message
        if (model === cachedGroqModel) cachedGroqModel = null
      }
    }

    if (!rawText) throw new Error(lastError)

    const stripped = rawText
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .replace(/```json|```/g, '')
      .trim()
    const jsonMatch = stripped.match(/\{[\s\S]*\}/)
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : stripped)

    return Response.json(parsed)
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}