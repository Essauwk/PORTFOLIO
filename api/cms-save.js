// Vercel Serverless Function: commits public/site-content.json directly to GitHub
// so Admin edits on Vercel sync live to ALL laptops & phones automatically!
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const content = body.content ?? body;
    const token = process.env.GITHUB_TOKEN || body.githubToken;
    const repo = process.env.GITHUB_REPO || body.githubRepo; // e.g. "Essauwk/portfolio"
    const branch = process.env.GITHUB_BRANCH || body.githubBranch || 'main';

    if (!token || !repo) {
      return res.status(400).json({
        ok: false,
        needsConfig: true,
        error: 'Set GITHUB_TOKEN & GITHUB_REPO in Vercel Env Vars (or in Admin Cloud Sync) to publish to all devices.',
      });
    }

    const filePath = 'public/site-content.json';
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'me-portfolio-admin',
    };

    // 1. Get existing file SHA (if it exists)
    let sha = undefined;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, { headers });
    if (getRes.ok) {
      const existing = await getRes.json();
      sha = existing.sha;
    }

    // 2. Commit updated JSON with timestamp
    const payload = { ...content, _publishedAt: Date.now() };
    const encoded = Buffer.from(JSON.stringify(payload, null, 2), 'utf8').toString('base64');

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: 'CMS update from ME. Admin Studio',
        content: encoded,
        branch,
        ...(sha ? { sha } : {}),
      }),
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      return res.status(putRes.status).json({ ok: false, error: errText });
    }

    return res.status(200).json({
      ok: true,
      message: 'Published to GitHub! Vercel will update all devices in ~25 seconds.',
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
