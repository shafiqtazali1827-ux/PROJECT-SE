// Optional Cloudflare Worker. Set secret ANTHROPIC_API_KEY and variable ALLOW_ORIGIN.
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ALLOW_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type, X-Teacher-Code', 'Content-Type': 'application/json' };
    const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.headers.get('Origin') !== env.ALLOW_ORIGIN) return send({ error: 'forbidden' }, 403);
    if (new URL(req.url).pathname === '/results') {
      if (req.method === 'POST') {
        try {
          const b = await req.json();
          const of = Number(b.of), s = Number(b.s), n = String(b.n).trim().slice(0, 30);
          if (!n || of !== 10 || !(s >= 0 && s <= of)) return send({ error: 'invalid' }, 400);
          const h = Object.fromEntries(Object.entries(b.h || {}).slice(0, 8).map(([k, v]) => [k.slice(0, 15), [Number(v[0]) || 0, Number(v[1]) || 0]]));
          await env.RESULTS.put(`r:${Date.now()}:${crypto.randomUUID()}`, '', { metadata: { n, s, of, h, t: Date.now() } });
          return send({ ok: true });
        } catch {
          return send({ error: 'bad request' }, 400);
        }
      }
      if (!env.TEACHER_CODE || req.headers.get('X-Teacher-Code') !== env.TEACHER_CODE) return send({ error: 'wrong code' }, 401);
      const results = [];
      let cursor;
      do {
        const page = await env.RESULTS.list({ prefix: 'r:', cursor });
        results.push(...page.keys.map(k => k.metadata));
        cursor = page.list_complete ? null : page.cursor;
      } while (cursor);
      return send({ results });
    }
    if (req.method !== 'POST') return send({ error: 'forbidden' }, 403);
    try {
      const { question, lang, hormone, level, history = [] } = await req.json();
      const messages = history.slice(-6).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 1000) }));
      messages.push({ role: 'user', content: String(question).slice(0, 500) });
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1500, messages,
          system: `You are a KSSM Form 4/5 Biology tutor. Answer briefly in ${lang === 'bm' ? 'Bahasa Melayu' : 'English'}, in plain text. Current hormone: ${String(hormone).slice(0, 30)}, slider ${Number(level)}%.` })
      });
      if (!res.ok) return send({ error: 'upstream' }, 502);
      const data = await res.json();
      return send({ reply: data.content.filter(c => c.type === 'text').map(c => c.text).join('\n') });
    } catch {
      return send({ error: 'bad request' }, 400);
    }
  }
};
