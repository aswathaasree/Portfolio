import { handleContact } from './contact.js';

const CONTACT_PATH = '/api/contact';

function methodNotAllowed() {
  return new Response(
    JSON.stringify({ ok: false, message: 'Method not allowed. Use POST.' }),
    {
      status: 405,
      headers: {
        Allow: 'POST',
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
      },
    }
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === CONTACT_PATH) {
      if (request.method !== 'POST') return methodNotAllowed();
      return handleContact(request, env);
    }

    // Everything else is served from the static asset directory.
    return env.ASSETS.fetch(request);
  },
};
