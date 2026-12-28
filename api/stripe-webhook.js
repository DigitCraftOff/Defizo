// Stripe confirme ici les paiements : c'est le seul endroit qui livre un article payé.
// Variables Vercel : SUPABASE_URL, SUPABASE_SERVICE_KEY, STRIPE_WEBHOOK_SECRET
import { createHmac, timingSafeEqual } from 'node:crypto';

export function signatureValide(corps, entete, secret, maintenant = Date.now() / 1000) {
  const morceaux = String(entete || '').split(',').map(x => x.split('='));
  const t = morceaux.find(([k]) => k === 't')?.[1];
  if (!t || Math.abs(maintenant - Number(t)) > 300) return false;
  const attendu = Buffer.from(createHmac('sha256', secret).update(`${t}.${corps}`).digest('hex'));
  return morceaux.some(([k, v]) => k === 'v1' && v.length === attendu.length && timingSafeEqual(Buffer.from(v), attendu));
}

export async function POST(request) {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: cle, STRIPE_WEBHOOK_SECRET: secret } = process.env;
  const corps = await request.text();
  if (!secret || !signatureValide(corps, request.headers.get('stripe-signature'), secret)) return new Response('signature refusée', { status: 400 });
  const evt = JSON.parse(corps), s = evt.data?.object;
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(evt.type) && s.payment_status === 'paid') {
    const r = await fetch(`${url}/rest/v1/rpc/accorder`, {
      method: 'POST', headers: { apikey: cle, authorization: `Bearer ${cle}`, 'content-type': 'application/json' },
      body: JSON.stringify({ p_joueur: s.client_reference_id, p_objet: s.metadata.objet, p_ref: s.id, p_cents: s.amount_total }),
    });
    if (!r.ok) { console.error('livraison', s.id, await r.text()); return new Response('à réessayer', { status: 500 }); }  // Stripe renverra
  }
  return new Response('ok');
}
