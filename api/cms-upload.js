// Vercel Serverless Function: uploads compressed images & videos from /admin directly to GitHub public/uploads/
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

    const rawName = String(body.fileName || 'upload.bin');
    const base64 = String(body.base64 || '').replace(/^data:[^;]+;base64,/, '');
    if (!base64) {
      return res.status(400).json({ ok: false, error: 'Missing file data.' });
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
        error: 'GITHUB_TOKEN is missing in Vercel Environment Variables.',
      });
    }

    const safeBase = rawName
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .replace(/-+/g, '-')
      .toLowerCase();
    const stamp = Date.now();
    const finalName = `${stamp}-${safeBase}`;
    const filePath = `public/uploads/${finalName}`;
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'me-portfolio-admin',
      },
      body: JSON.stringify({
        message: `Upload media ${finalName} from ME. Admin Studio`,
        content: base64,
        branch,
      }),
    });

    if (!putRes.ok) {
      const errText = await putRes.text();
      return res.status(putRes.status).json({ ok: false, error: errText });
    }

    // Also return a raw GitHub CDN preview URL? No — `/uploads/${finalName}` works permanently after Vercel deploys (~25s),
    // AND we return `previewUrl` (raw.githubusercontent.com) or serve `/uploads/${finalName}` cleanly!
    return res.status(200).json({
      ok: true,
      url: `/uploads/${finalName}`,
      message: `Uploaded ${finalName} to repository! Click Publish Live to apply.`,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
