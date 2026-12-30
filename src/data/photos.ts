import type { ImageMetadata } from 'astro';

/**
 * Photos de chantiers (exportées du Figma). Pour ajouter une photo :
 * déposez le fichier .jpg dans src/assets/photos/ puis ajoutez son texte
 * alternatif ci-dessous avec le même nom (sans l'extension).
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

const alts: Record<string, string> = {
  'ballon-thermodynamique-cuisine': 'Ballon thermodynamique intégré dans un placard de cuisine, avec son groupe extérieur sur la terrasse',
  'bi-split-salon-appartement': 'Unité murale blanche posée au-dessus d’une baie vitrée dans un appartement',
  'cache-groupe-balcon': 'Groupe extérieur de climatisation habillé d’un cache noir sur un balcon',
  'cache-groupe-exterieur': 'Cache gris anthracite intégrant un groupe extérieur dans une cour',
  'console-bureau': 'Console de climatisation au sol dans un bureau sous combles',
  'console-chambre': 'Console de climatisation blanche posée au sol dans une chambre',
  'console-salon': 'Console de climatisation sous un tableau dans un salon',
  'gainable-combles': 'Gaines et unité de climatisation gainable installées dans des combles',
  'gainable-grille': 'Grille de soufflage d’une climatisation gainable intégrée au plafond',
  'gainable-grille-couloir': 'Grille de soufflage d’une climatisation gainable au-dessus d’une porte',
  'gainable-loupiac-travaux': 'Grille de climatisation gainable au plafond pendant les travaux',
  'gainable-salon-bibliotheque': 'Salon avec bibliothèques et grille de climatisation gainable discrète',
  'groupe-exterieur-auvent': 'Groupe extérieur fixé au mur sous un auvent',
  'groupe-exterieur-facade-st-cirq': 'Groupe extérieur posé en hauteur sur une façade en pierre végétalisée',
  'installation-groupe-toiture': 'Technicien Conseil Énergie raccordant un groupe extérieur sur une toiture',
  'pac-ecodan-ballon': 'Module hydraulique Mitsubishi Ecodan et ballon d’eau chaude dans un garage',
  'pac-groupes-facade': 'Deux groupes extérieurs de pompe à chaleur au pied d’une façade blanche',
  'photovoltaique-toiture-1': 'Panneaux photovoltaïques noirs sur une toiture en tuiles',
  'photovoltaique-toiture-2': 'Rangée de panneaux photovoltaïques sur un toit de tuiles',
  'photovoltaique-toiture-3': 'Panneaux photovoltaïques sur le toit en tuiles d’une maison aux volets bleus',
  'pro-bureaux-cassette': 'Bureaux climatisés par une cassette encastrée au plafond',
  'pro-chambre-froide': 'Chambre froide avec évaporateurs au plafond et rayonnages de denrées',
  'pro-commerce-boulangerie': 'Comptoir et vitrines d’une boulangerie',
  'pro-open-space-cassettes': 'Plateau de bureaux équipé de cassettes de climatisation au plafond',
  'pro-gaines-ventilation-1': 'Réseau de gaines de ventilation dans un local professionnel en travaux',
  'pro-gaines-ventilation-2': 'Gaines de traitement d’air sous la charpente d’un local professionnel',
  'pro-groupes-toiture': 'Groupes extérieurs installés sur la toiture d’un bâtiment professionnel',
  'pro-local-climatise': 'Local professionnel équipé d’unités de climatisation murales',
  'split-entree': 'Unité murale blanche dans une entrée de maison',
  'split-escalier-pierre': 'Climatisation murale au-dessus d’un escalier avec mur en pierre',
  'split-noir-cuisine': 'Unité murale noire mate au-dessus d’une porte de cuisine',
  'split-noir-mat-frouzins': 'Climatisation murale noire mate dans un salon',
  'split-salon-canape': 'Climatisation murale dans un salon avec canapé bleu',
  'split-salon-corbarieu': 'Unité murale blanche dans un salon lumineux',
  'split-salon-tv': 'Climatisation murale au-dessus d’un meuble TV dans un séjour',
};

export type Photo = { src: ImageMetadata; alt: string; name: string };

export const photos: Record<string, Photo> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => {
    const name = path.split('/').pop()!.replace(/\.(jpe?g|png|webp)$/, '');
    return [name, { src: mod.default, alt: alts[name] ?? '', name }];
  }),
);

export function photo(name: string): Photo {
  const p = photos[name];
  if (!p) throw new Error(`Photo introuvable : ${name}`);
  return p;
}
