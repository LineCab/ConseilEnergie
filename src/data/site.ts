/**
 * Informations générales de l'entreprise, utilisées sur tout le site.
 * Les valeurs marquées « À CONFIRMER » doivent être vérifiées avant la mise en ligne.
 */
export const site = {
  name: 'Conseil Énergie',
  url: 'https://conseilenergie.pro',
  description:
    'Installateur RGE QualiPAC à Montech : climatisation, pompes à chaleur, ballons thermodynamiques et panneaux photovoltaïques pour particuliers et professionnels, autour de Montech, Montauban et Toulouse.',
  // À CONFIRMER : numéro repris du site actuel.
  phone: '07 84 16 65 75',
  phoneHref: 'tel:+33784166575',
  email: 'contact@conseilenergie.pro',
  hours: 'Du lundi au vendredi, de 8h à 18h',
  hoursShort: 'Lun – ven, 8h – 18h',
  founded: 2024,
  hq: { city: 'Montech', postalCode: '82700', label: 'Siège administratif' },
  depot: { label: 'Dépôt opérationnel', address: 'AlbaSud, Montauban (82000)' },
  area: ['Montech', 'Montauban', 'Toulouse'],
  // À CONFIRMER : URL exactes des pages Facebook, Instagram et LinkedIn.
  socials: [
    { name: 'Facebook', href: 'https://www.facebook.com/' },
    { name: 'Instagram', href: 'https://www.instagram.com/' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
  // À FOURNIR : lien « Intégrer une carte » de Google Maps (src de l'iframe).
  mapEmbedUrl: '',
  // À FOURNIR : lien vers la fiche Google (avis).
  googleReviewsUrl: '',
  /**
   * À FOURNIR : codes d'intégration Arturin (copiés depuis le tableau de bord Arturin).
   * - feed : flux complet pour la page Actualités
   * - latest : dernière publication pour la page d'accueil
   * Tant qu'ils sont vides, le site affiche les publications de src/data/actualites.ts.
   * Ils ne sont chargés qu'après accord du visiteur (bandeau cookies) et au défilement.
   */
  arturin: {
    // Mur de publications (Facebook, Instagram, LinkedIn) de la page Actualités
    feed: `<script type='text/javascript' src='https://app.arturin.com/social_widget.js?id=16274208&background_color=FFFFFF&nb_post=14'></script><div><div id='monsitemedia_social_wall'></div></div>`,
    latest: '',
  },
} as const;

export const nav = [
  { label: 'Activités', href: '/activites/', children: true },
  { label: 'Conseil énergie', href: '/conseil-energie/' },
  { label: 'Actualités', href: '/actualites/' },
] as const;
