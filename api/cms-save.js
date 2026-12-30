// Vercel Serverless Function: password-protected auto-publish to GitHub
// Uses Vercel's built-in VERCEL_GIT_REPO_OWNER / VERCEL_GIT_REPO_SLUG automatically!
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const expectedPass = process.env.ADMIN_PASSWORD || 'essazsc191120';
    if (body.password !== expectedPass) {
      return res.status(401).json({ ok: false, error: 'Invalid admin password.' });
    }

    const content = body.content;
    if (!content) {
      return res.status(400).json({ ok: false, error: 'Missing content payload.' });
    }

    const token = process.env.GITHUB_TOKEN;
    const autoRepo =
      process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
        ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
        : '';
    const repo = process.env.GITHUB_REPO || autoRepo;
    const branch = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main';

    if (!token || !repo) {
      return res.status(500).json({
        ok: false,
        error: 'Add GITHUB_TOKEN in Vercel Project Settings -> Environment Variables once, then Redeploy.',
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

    // 1. Get existing file SHA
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
      message: 'Published Live! All devices will update automatically in ~25s.',
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
