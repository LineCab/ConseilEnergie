/**
 * Référencement : données structurées (schema.org, JSON-LD) et textes pour les IA (llms.txt).
 * Tout vient de src/data/ : modifiez site.ts ou activites.ts, pas ce fichier.
 * Règle : aucune information inventée (pas de note d'avis, pas de coordonnées GPS, pas de prix).
 */
import { site } from '../data/site';
import { activites, autresPrestations } from '../data/activites';

export const ORG_ID = `${site.url}/#entreprise`;
export const WEBSITE_ID = `${site.url}/#site`;

/** Profil LinkedIn personnel de David Cabaret : rattaché au fondateur, pas à l'entreprise. */
const isPersonal = (href: string) => href.includes('linkedin.com/in/');
const davidProfiles = site.socials.map((s) => s.href).filter(isPersonal);

/** Réseaux sociaux de l'entreprise réellement renseignés (les liens génériques vers la page d'accueil du réseau sont ignorés). */
export const sameAs = site.socials
  .map((s) => s.href)
  .filter((href) => {
    if (isPersonal(href)) return false;
    try {
      return new URL(href).pathname.replace(/\/+$/, '') !== '';
    } catch {
      return false;
    }
  });

export const services = activites.map((a) => ({
  name: a.title,
  url: `${site.url}/activites/${a.slug}/`,
  description: a.summary,
  audience: a.audience,
}));

export function organizationLd() {
  return {
    '@type': 'HVACBusiness',
    '@id': ORG_ID,
    name: site.name,
    legalName: 'CONSEIL ENERGIE SAS',
    url: `${site.url}/`,
    logo: { '@type': 'ImageObject', url: `${site.url}/logo.png`, width: 512, height: 512 },
    image: `${site.url}/logo.png`,
    description: site.description,
    telephone: site.phoneHref.replace('tel:', ''),
    email: site.email,
    foundingDate: String(site.founded),
    vatID: 'FR63931839344',
    taxID: '93183934400013',
    identifier: [
      { '@type': 'PropertyValue', propertyID: 'SIREN', value: '931839344' },
      { '@type': 'PropertyValue', propertyID: 'SIRET', value: '93183934400013' },
      { '@type': 'PropertyValue', propertyID: 'NAF', value: '43.22B' },
    ],
    naics: '238220',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '16 rue des Lavandières',
      addressLocality: site.hq.city,
      postalCode: site.hq.postalCode,
      addressRegion: 'Occitanie',
      addressCountry: 'FR',
    },
    founder: [
      { '@type': 'Person', name: 'David Cabaret', jobTitle: 'Gérant associé, président', ...(davidProfiles.length ? { sameAs: davidProfiles } : {}) },
      { '@type': 'Person', name: 'Mikhail Li', jobTitle: 'Gérant associé' },
    ],
    areaServed: [
      ...site.area.map((c) => ({ '@type': 'City', name: c })),
      { '@type': 'AdministrativeArea', name: 'Tarn-et-Garonne' },
      { '@type': 'AdministrativeArea', name: 'Haute-Garonne' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '18:00',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: site.phoneHref.replace('tel:', ''),
      email: site.email,
      areaServed: 'FR',
      availableLanguage: 'French',
    },
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', name: 'RGE (Reconnu garant de l’environnement)' },
      { '@type': 'EducationalOccupationalCredential', name: 'QualiPAC' },
    ],
    knowsAbout: [
      'Climatisation réversible',
      'Pompe à chaleur air/eau',
      'Pompe à chaleur air/air',
      'Ballon thermodynamique',
      'Panneaux photovoltaïques',
      'Borne de recharge',
      'Adoucisseur d’eau',
      'VMC',
      'Chambre froide',
      'Froid commercial',
      'MaPrimeRénov’',
      'Certificats d’économies d’énergie (CEE)',
    ],
    brand: ['Mitsubishi Electric', 'Heiwa', 'Atlantic'].map((name) => ({ '@type': 'Brand', name })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Activités',
      itemListElement: [
        ...services.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, url: s.url, description: s.description },
        })),
        ...autresPrestations.map((x) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: x.title, description: x.text },
        })),
      ],
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${site.url}/`,
    name: site.name,
    inLanguage: 'fr-FR',
    publisher: { '@id': ORG_ID },
  };
}

export type Crumb = { name: string; url: string };

export function breadcrumbLd(crumbs: Crumb[], pageUrl: string) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#fil-ariane`,
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  };
}
