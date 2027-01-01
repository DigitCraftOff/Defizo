// Envoie les notifications sur les téléphones. Supabase appelle ce fichier à chaque notification (voir NOTIFICATIONS.md).
// Variables Vercel : VAPID_PUBLIC, VAPID_PRIVATE, PUSH_SECRET, SUPABASE_URL, SUPABASE_SERVICE_KEY
import { createCipheriv, createECDH, createPrivateKey, hkdfSync, randomBytes, sign, timingSafeEqual } from 'node:crypto';

const b64 = x => Buffer.from(x).toString('base64url');
const SERVICES = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\//;

// Chiffrement Web Push (RFC 8291) : seul l'appareil abonné peut lire le message.
export function chiffrer(texte, p256dh, auth) {
  const client = Buffer.from(p256dh, 'base64url'), ecdh = createECDH('prime256v1'), serveur = ecdh.generateKeys(), sel = randomBytes(16);
  const hkdf = (ikm, salt, info, n) => Buffer.from(hkdfSync('sha256', ikm, salt, info, n));
  const ikm = hkdf(ecdh.computeSecret(client), Buffer.from(auth, 'base64url'), Buffer.concat([Buffer.from('WebPush: info\0'), client, serveur]), 32);
  const c = createCipheriv('aes-128-gcm', hkdf(ikm, sel, 'Content-Encoding: aes128gcm\0', 16), hkdf(ikm, sel, 'Content-Encoding: nonce\0', 12));
  const corps = Buffer.concat([c.update(Buffer.concat([Buffer.from(texte), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const taille = Buffer.alloc(4); taille.writeUInt32BE(4096);
  return Buffer.concat([sel, taille, Buffer.from([serveur.length]), serveur, corps]);
}
export function jetonVapid(endpoint, publique, privee, maintenant = Math.floor(Date.now() / 1000)) {
  const p = Buffer.from(publique, 'base64url');
  const cle = createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: privee, x: b64(p.subarray(1, 33)), y: b64(p.subarray(33, 65)) } });
  const debut = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: maintenant + 12 * 3600, sub: 'mailto:contact@digitcraft.fr' }));
  return debut + '.' + b64(sign('sha256', Buffer.from(debut), { key: cle, dsaEncoding: 'ieee-p1363' }));
}
// Une notification remise à jour ne resonne que si elle avait été lue, ou après 10 minutes.
export function aEnvoyer(evt) {
  const n = evt.record, avant = evt.old_record;
  if (!n || n.lue) return false;
  return evt.type === 'INSERT' || (evt.type === 'UPDATE' && !!avant && (avant.lue || new Date(n.quand) - new Date(avant.quand) > 600000));
}

export function GET() {
  const { VAPID_PUBLIC: pub, VAPID_PRIVATE: prive, PUSH_SECRET: secret, SUPABASE_SERVICE_KEY: service } = process.env;
  return Response.json({ cle: pub && prive && secret && service ? pub : null });
}

export async function POST(request) {
  const { VAPID_PUBLIC: pub, VAPID_PRIVATE: prive, PUSH_SECRET: secret, SUPABASE_URL: url, SUPABASE_SERVICE_KEY: cle } = process.env;
  const recu = Buffer.from(request.headers.get('x-playzo-secret') || ''), attendu = Buffer.from(secret || '');
  if (!secret || recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return new Response('refusé', { status: 401 });
  const evt = await request.json().catch(() => null);
  if (!evt || !aEnvoyer(evt) || !/^[0-9a-f-]{36}$/i.test(evt.record.joueur)) return Response.json({ envoyes: 0 });
  const n = evt.record, entetes = { apikey: cle, authorization: `Bearer ${cle}` };
  const r = await fetch(`${url}/rest/v1/abonnements_push?joueur=eq.${n.joueur}&select=endpoint,p256dh,auth`, { headers: entetes });
  if (!r.ok) return new Response('base injoignable', { status: 502 });
  // Le chiffre de la pastille sur l’icône : les notifications pas encore lues.
  const nl = await fetch(`${url}/rest/v1/notifications?joueur=eq.${n.joueur}&lue=eq.false&select=id&limit=100`, { headers: entetes }).then(x => x.ok ? x.json() : []).catch(() => []);
  const message = JSON.stringify({ titre: n.titre, texte: n.texte, lien: n.lien, cle: n.cle, pastille: Math.max(1, nl.length) });
  const resultats = await Promise.all((await r.json()).filter(a => SERVICES.test(a.endpoint)).map(async a => {
    try {
      const x = await fetch(a.endpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000), body: chiffrer(message, a.p256dh, a.auth),
        headers: { TTL: '86400', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: `vapid t=${jetonVapid(a.endpoint, pub, prive)}, k=${pub}` },
      });
      if (x.status === 404 || x.status === 410) await fetch(`${url}/rest/v1/abonnements_push?endpoint=eq.${encodeURIComponent(a.endpoint)}`, { method: 'DELETE', headers: entetes });
      return x.ok;
    } catch { return false; }
  }));
  return Response.json({ envoyes: resultats.filter(Boolean).length });
}
