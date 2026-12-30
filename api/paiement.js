// Crée la page de paiement Stripe. La carte est saisie chez Stripe, jamais sur Défizo.
// Variables Vercel : SUPABASE_URL, SUPABASE_SERVICE_KEY, STRIPE_SECRET_KEY, SITE_URL
const rep = (corps, status = 200) => Response.json(corps, { status });

export async function POST(request) {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: cle, STRIPE_SECRET_KEY: stripe, SITE_URL: site } = process.env;
  if (!url || !cle || !stripe || !site) return rep({ erreur: 'Le paiement n’est pas activé.' }, 503);
  let corps; try { corps = await request.json(); } catch { return rep({ erreur: 'Demande illisible.' }, 400); }
  if (corps?.accord !== true) return rep({ erreur: 'Coche la case avant de payer.' }, 400);

  const jeton = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  const u = await fetch(`${url}/auth/v1/user`, { headers: { apikey: cle, authorization: `Bearer ${jeton}` } });
  if (!u.ok) return rep({ erreur: 'Reconnecte-toi.' }, 401);
  const joueur = await u.json();

  // le prix vient de la base, jamais du navigateur
  const lire = async chemin => (await fetch(`${url}/rest/v1/${chemin}`, { headers: { apikey: cle, authorization: `Bearer ${cle}` } })).json();
  const [objet] = await lire(`objets?id=eq.${encodeURIComponent(String(corps.article))}&cents=gt.0`);
  if (!objet) return rep({ erreur: 'Cet article n’est pas en vente.' }, 404);
  const [profil] = await lire(`profils?id=eq.${joueur.id}&select=id`);
  if (!profil) return rep({ erreur: 'Choisis d’abord un pseudo.' }, 400);
  if (objet.type === 'pass') {  // un pass ne se vend que pendant sa saison
    const [s] = await lire(`saisons?pass_objet=eq.${encodeURIComponent(objet.id)}&select=debut,fin`);
    const jour = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
    if (!s || jour < s.debut || jour > s.fin) return rep({ erreur: 'Cette saison n’est pas en cours.' }, 409);
  }
  const lot = objet.type === 'pack' ? objet.valeur.split(',') : [objet.id];
  const deja = await lire(`possessions?joueur=eq.${joueur.id}&objet=in.(${lot.join(',')})&select=objet`);
  if (deja.length === lot.length) return rep({ erreur: 'Tu l’as déjà.' }, 409);

  const retour = new URL('boutique.html', site);
  const champs = {
    mode: 'payment', client_reference_id: joueur.id, customer_email: joueur.email || '',
    success_url: `${retour}?paiement=ok`, cancel_url: `${retour}?paiement=annule`,
    'line_items[0][quantity]': 1,
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': objet.cents,
    'line_items[0][price_data][product_data][name]': `Défizo · ${objet.nom}`,
    'metadata[objet]': objet.id,
    'metadata[accord]': new Date().toISOString(),  // accès immédiat demandé, et accord parental pour un mineur
  };
  // confirmation sur support durable : la facture que Stripe envoie par e-mail reprend l'accord
  const conditions = new URL('cgv.html', site).href;
  champs['invoice_creation[enabled]'] = 'true';
  champs['invoice_creation[invoice_data][footer]'] = `Contenu numérique livré immédiatement : à la commande, tu as demandé cette livraison, `
    + `renoncé à ton droit de rétractation et confirmé avoir 18 ans ou l’accord d’un parent. Conditions de vente : ${conditions}`;
  champs['custom_text[submit][message]'] = `En payant, tu acceptes les [conditions de vente](${conditions}).`;
  if (!champs.customer_email) delete champs.customer_email;
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST', headers: { authorization: `Bearer ${stripe}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(champs),
  });
  const session = await r.json();
  if (!r.ok) { console.error('stripe', session.error?.message); return rep({ erreur: 'Le paiement est indisponible pour le moment.' }, 502); }
  return rep({ url: session.url });
}
