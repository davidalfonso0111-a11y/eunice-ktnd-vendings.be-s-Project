/**
 * Vercel serverless function: POST /api/lead
 * Slaat de aanvraag op in Supabase (anon key, dus row level security blijft gelden)
 * en stuurt twee mails via Resend: bevestiging naar de aanvrager, melding naar KTND.
 *
 * Zet in Vercel > Settings > Environment Variables:
 *   SUPABASE_URL        https://xxxx.supabase.co
 *   SUPABASE_ANON_KEY   de anon (public) key
 *   RESEND_API_KEY      re_xxxxx
 *   RESEND_FROM         "KTND Vendings <geverifieerd-adres@jouw-domein.be>"  (domein moet in Resend geverifieerd zijn)
 *   NOTIFY_EMAIL        optioneel, standaard het e-mailadres uit site_settings
 *
 * Plaats dit bestand op: /api/lead.js (naast index.html in de root van het project).
 */

const { confirmMail, notifyMail } = require('./_email.js');

const FALLBACK = {
  email: 'eunice@ktnd-vendings.be',
  telefoon: '+32 465 84 41 61',
  bereikbaarheid: 'Telefonisch elke dag 08:00–18:00 · per e-mail 24/7',
};

async function getSettings(url, key) {
  try {
    const r = await fetch(`${url}/rest/v1/site_settings?id=eq.1&select=email,telefoon,bereikbaarheid`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!r.ok) return FALLBACK;
    const [s] = await r.json();
    return { ...FALLBACK, ...(s || {}) };
  } catch {
    return FALLBACK;
  }
}

async function sendMail({ apiKey, from, to, subject, html, text, replyTo }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { SUPABASE_URL, SUPABASE_ANON_KEY, RESEND_API_KEY, RESEND_FROM, NOTIFY_EMAIL } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !RESEND_API_KEY || !RESEND_FROM) {
    console.error('Ontbrekende omgevingsvariabelen');
    return res.status(500).json({ error: 'Server niet correct ingesteld' });
  }

  let b = req.body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch { b = {}; }
  }
  b = b || {};

  // ----- validatie -----
  const naam = String(b.naam || '').trim();
  const email = String(b.email || '').trim();
  const telefoon = String(b.telefoon || '').trim();
  const type = String(b.type_locatie || '').trim();
  const bedrijf = String(b.bedrijf || '').trim() || null;
  const bericht = String(b.bericht || '').trim() || null;
  const personen = Number.parseInt(b.personen_per_dag, 10);

  const errors = [];
  if (naam.length < 2 || naam.length > 120) errors.push('naam');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) errors.push('email');
  if (telefoon.replace(/\D/g, '').length < 8 || telefoon.length > 40) errors.push('telefoon');
  if (!type || type.length > 60) errors.push('type_locatie');
  if (!Number.isFinite(personen) || personen < 1 || personen > 100000) errors.push('personen_per_dag');
  if (b.toestemming !== true) errors.push('toestemming');
  if (bedrijf && bedrijf.length > 160) errors.push('bedrijf');
  if (bericht && bericht.length > 2000) errors.push('bericht');
  if (errors.length) return res.status(400).json({ error: 'Ongeldige invoer', velden: errors });

  // ----- opslaan in Supabase -----
  const ins = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      naam, bedrijf, email, telefoon,
      type_locatie: type,
      personen_per_dag: personen,
      bericht,
      status: 'Nieuw',
      is_demo: false,
    }),
  });
  if (!ins.ok) {
    console.error('Supabase insert mislukt', ins.status, await ins.text());
    return res.status(500).json({ error: 'Opslaan mislukt' });
  }

  // ----- mails (de aanvraag is al opgeslagen, een mailfout blokkeert niets) -----
  const s = await getSettings(SUPABASE_URL, SUPABASE_ANON_KEY);
  const notify = NOTIFY_EMAIL || s.email;

  const data = { naam, bedrijf, email, telefoon, type, personen, bericht };
  const settings = { email: s.email, telefoon: s.telefoon, bereikbaarheid: s.bereikbaarheid };
  const confirm = confirmMail(data, settings);
  const intern = notifyMail(data, settings);

  const results = await Promise.allSettled([
    sendMail({ apiKey: RESEND_API_KEY, from: RESEND_FROM, to: email, subject: confirm.subject, html: confirm.html, text: confirm.text, replyTo: s.email }),
    sendMail({ apiKey: RESEND_API_KEY, from: RESEND_FROM, to: notify, subject: intern.subject, html: intern.html, text: intern.text, replyTo: email }),
  ]);
  results.forEach((r) => r.status === 'rejected' && console.error('Mail mislukt:', r.reason));

  return res.status(200).json({ ok: true });
};