// Vercel Serverless Function: delivers Contact Form messages directly to Mahmoud's email
// Supports Web3Forms (WEB3FORMS_KEY) or Resend (RESEND_API_KEY) — zero client DNS issues.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const message = String(body.message || '').trim();
    const recipient = String(body.recipient || process.env.CONTACT_EMAIL || 'm.ahmed2219@nu.edu.eg').trim();

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Please fill in your name, email, and message.' });
    }

    // 1. Resend API (if RESEND_API_KEY is configured in Vercel Env Vars)
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipient],
          reply_to: email,
          subject: `Portfolio Message from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.id) {
        return res.status(200).json({ ok: true, provider: 'resend' });
      }
      return res.status(502).json({ ok: false, error: data.message || 'Email service error.' });
    }

    // 2. Web3Forms API (free, works globally via Cloudflare)
    const web3Key = String(process.env.WEB3FORMS_KEY || body.web3formsKey || '').trim();
    if (web3Key) {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3Key,
          subject: `Portfolio Contact from ${name}`,
          from_name: name,
          email,
          replyto: email,
          message,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.success) {
        return res.status(200).json({ ok: true, provider: 'web3forms' });
      }
      return res.status(502).json({ ok: false, error: data.message || 'Web3Forms delivery failed.' });
    }

    return res.status(503).json({
      ok: false,
      needsSetup: true,
      error: 'Email delivery key not configured yet. Add Web3Forms Access Key in Admin -> Contact or Vercel Env Vars.',
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
}
