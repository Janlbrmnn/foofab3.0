// Vercel serverless function — server-side proxy to the image API.
// Browsers can't call the image API directly (it sends no CORS headers),
// so we proxy through this same-origin endpoint. Runs only on Vercel
// (or any platform that picks up /api/*.js as a function).
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    // req.body is auto-parsed by Vercel when content-type is application/json
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const prompt = (body.prompt || '').trim();
    if (!prompt) {
      res.status(400).json({ error: 'missing prompt' });
      return;
    }
    const upstream = await fetch('https://virtual-tryserver-production.up.railway.app/api/v1/images', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': 'xaz4Tr889MigDGAx-9HDIErcxShcsS66',
      },
      body: JSON.stringify({ prompt, resolution: '2K', numImages: 1 }),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
}
