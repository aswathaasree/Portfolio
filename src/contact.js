/**
 * Contact handler for POST /api/contact
 *
 * Keeps secrets server-side using Worker environment variables:
 * - Option A (Resend): set RESEND_API_KEY, CONTACT_TO_EMAIL, and optional CONTACT_FROM_EMAIL
 * - Option B (Webhook / Form service): set CONTACT_WEBHOOK_URL
 *
 * This is exported as a plain handler so src/index.js can route POST /api/contact to it.
 *
 * If neither is configured, returns HTTP 503 so the frontend never shows a false success state.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function handleContact(request, env) {

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, message: 'Invalid JSON request body.' }, 400);
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!name || !email || !EMAIL_PATTERN.test(email) || message.length < 10) {
    return jsonResponse(
      { ok: false, message: 'Please provide a valid name, email, and message.' },
      400
    );
  }

  // Option A: Resend API
  if (env?.RESEND_API_KEY && env?.CONTACT_TO_EMAIL) {
    const fromEmail = env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      }),
    });

    if (!resendRes.ok) {
      return jsonResponse(
        { ok: false, message: 'Upstream email provider could not send the message.' },
        502
      );
    }

    return jsonResponse({ ok: true, message: 'Message delivered.' }, 200);
  }

  // Option B: Generic webhook endpoint
  if (env?.CONTACT_WEBHOOK_URL) {
    const webhookRes = await fetch(env.CONTACT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, source: 'portfolio-contact' }),
    });

    if (!webhookRes.ok) {
      return jsonResponse(
        { ok: false, message: 'Webhook endpoint failed to accept the message.' },
        502
      );
    }

    return jsonResponse({ ok: true, message: 'Message delivered.' }, 200);
  }

  // Honest fallback when backend environment variables are not configured
  return jsonResponse(
    {
      ok: false,
      configured: false,
      message:
        'Contact delivery is not configured yet. Please add RESEND_API_KEY and CONTACT_TO_EMAIL (or CONTACT_WEBHOOK_URL) to your Cloudflare Worker.',
    },
    503
  );
}
