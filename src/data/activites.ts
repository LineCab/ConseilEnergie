/**
 * Contenu des pages « Activités ». Une entrée = une page /activites/<slug>/.
 * Les réponses de FAQ sont volontairement prudentes : à relire avec David et Mikhail.
 */
export type Variant = { title: string; text: string; photo?: string; id?: string };
export type Brand = { name: string; items: string[] };
export type Step = { title: string; text: string };
export type Faq = { q: string; a: string };

export type Activite = {
  slug: string;
  /** Nom court (menu, footer, formulaire) */
  label: string;
  title: string;
  /** Titre de l'onglet et de Google (balise <title>), avec la ville pour le référencement local. ~60 caractères max. */
  metaTitle: string;
  audience: 'particuliers' | 'professionnels' | 'tous';
  summary: string;
  intro: string;
  heroPhotos: string[];
  variantsTitle: string;
  variants: Variant[];
  brandsIntro?: string;
  brands?: Brand[];
  stepsTitle: string;
  steps: Step[];
  stepsPhoto?: string;
  galleryTitle: string;
  gallery: string[];
  aides: string;
  faq: Faq[];
  /** Valeur pré-sélectionnée dans le formulaire de contact */
  formValue: string;
};

const etapesCommunes = (pose: Step): Step[] => [
  {
    title: 'Visite technique',
    text: 'Nous venons voir votre logement ou votre local pour comprendre la situation et les contraintes.',
  },
  {
    title: 'Choix de l’équipement',
    text: 'Puissance, type d’appareil, emplacement : nous vous proposons la solution adaptée, sans surdimensionner.',
  },
  { title: 'Devis', text: 'Gratuit et détaillé, avec les travaux prévus et les éventuelles aides.' },
  pose,
  {
    title: 'Suivi et entretien',
    text: 'Nous restons votre interlocuteur pour l’entretien, le dépannage et le SAV.',
  },
];

const aidesRge =
  'Installateur RGE QualiPAC, nous vérifions avec vous les aides possibles (MaPrimeRénov’, CEE) selon votre éligibilité et nous nous chargeons du déblocage. Pose couverte par notre garantie décennale ; matériel garanti 5 ans sur la quasi-totalité des équipements.';

export const activites: Activite[] = [
  {
    slug: 'climatisation',
    label: 'Climatisation',
    title: 'Climatisation réversible',
    metaTitle: 'Climatisation réversible à Montech et Montauban',
    audience: 'particuliers',
    summary: 'Rafraîchir l’été, chauffer à la mi-saison. Murale, console, gainable ou multi-split.',
    intro:
      'Une seule installation pour rafraîchir l’été et chauffer à la mi-saison. Nous choisissons l’unité intérieure selon la pièce, l’isolation et la discrétion que vous souhaitez, en maison comme en appartement.',
    heroPhotos: ['split-noir-mat-frouzins', 'split-entree', 'cache-groupe-balcon'],
    variantsTitle: 'Quelle unité pour quelle pièce ?',
    variants: [
      {
        title: 'Murale',
        text: 'La plus courante. Posée en hauteur, elle diffuse l’air dans toute la pièce.',
        photo: 'bi-split-salon-appartement',
      },
      {
        title: 'Console',
        text: 'Posée au sol, idéale sous une fenêtre ou en chambre, avec un souffle doux.',
        photo: 'console-chambre',
      },
      {
        title: 'Gainable',
        text: 'Invisible : seules les grilles apparaissent. Elle dessert plusieurs pièces par des gaines.',
        photo: 'gainable-grille-couloir',
      },
      {
        title: 'Multi-split',
        text: 'Un seul groupe extérieur pour plusieurs unités intérieures.',
        photo: 'split-salon-canape',
      },
    ],
    brandsIntro:
      'Nous travaillons surtout avec deux marques, que nous connaissons bien et dont nous assurons l’entretien.',
    brands: [
      {
        name: 'Mitsubishi Electric',
        items: ['Muraux compacts (gamme MSZ-AY)', 'Muraux design (gamme Kirigamine)', 'Consoles et gainables', 'Multi-split'],
      },
      { name: 'Heiwa', items: ['Muraux réversibles', 'Multi-split', 'Consoles', 'Solutions pour le tertiaire'] },
    ],
    stepsTitle: 'Votre climatisation, étape par étape',
    steps: [
      {
        title: 'Visite technique',
        text: 'Nous regardons les pièces, l’emplacement du groupe extérieur et le passage des liaisons.',
      },
      {
        title: 'Choix de l’équipement',
        text: 'Puissance, type d’unité, niveau sonore : nous vous proposons la solution adaptée.',
      },
      { title: 'Devis', text: 'Détaillé, avec les travaux prévus et les éventuelles aides.' },
      {
        title: 'Pose et mise en service',
        text: 'Fixation, liaisons frigorifiques, mise en service et explication de la télécommande.',
      },
      {
        title: 'Entretien',
        text: 'Nettoyage et contrôle réguliers pour garder un appareil efficace et silencieux.',
      },
    ],
    stepsPhoto: 'installation-groupe-toiture',
    galleryTitle: 'Nos chantiers de climatisation',
    gallery: [
      'split-escalier-pierre',
      'split-salon-tv',
      'console-bureau',
      'split-noir-cuisine',
      'console-salon',
      'gainable-salon-bibliotheque',
      'split-salon-corbarieu',
      'cache-groupe-exterieur',
      'groupe-exterieur-facade-st-cirq',
      'gainable-combles',
    ],
    aides: aidesRge,
    faq: [
      {
        q: 'Combien de temps dure une installation ?',
        a: 'Cela dépend du nombre d’unités et du passage des liaisons. Nous vous donnons une durée précise au moment du devis, après la visite technique.',
      },
      {
        q: 'Où placer le groupe extérieur ?',
        a: 'Nous cherchons avec vous un emplacement ventilé, accessible pour l’entretien et discret pour vous comme pour vos voisins. Un cache peut l’habiller si besoin.',
      },
      {
        q: 'La climatisation fait-elle du bruit ?',
        a: 'Les unités intérieures récentes sont très discrètes. Le niveau sonore fait partie des critères de choix que nous regardons avec vous, surtout pour une chambre.',
      },
      {
        q: 'Faut-il entretenir une climatisation ?',
        a: 'Oui : un nettoyage et un contrôle réguliers gardent l’appareil efficace, silencieux et sain. Nous assurons cet entretien sur les équipements que nous posons.',
      },
    ],
    formValue: 'Climatisation réversible',
  },
  {
    slug: 'pompes-a-chaleur',
    label: 'Pompes à chaleur',
    title: 'Pompe à chaleur',
    metaTitle: 'Pompe à chaleur air/eau et air/air à Montech',
    audience: 'particuliers',
    summary: 'Air/eau pour remplacer une chaudière fioul ou gaz ; air/air pour chauffer pièce par pièce.',
    intro:
      'La pompe à chaleur puise les calories de l’air extérieur pour chauffer votre logement. En air/eau, elle remplace une chaudière fioul ou gaz et alimente vos radiateurs ou votre plancher chauffant.',
    heroPhotos: ['pac-groupes-facade', 'pac-ecodan-ballon', 'groupe-exterieur-auvent'],
    variantsTitle: 'Quelle pompe à chaleur pour votre logement ?',
    variants: [
      {
        title: 'Air / eau',
        text: 'Elle remplace une chaudière et alimente radiateurs ou plancher chauffant, et peut produire l’eau chaude.',
        photo: 'pac-ecodan-ballon',
      },
      {
        title: 'Air / air',
        text: 'Elle chauffe et rafraîchit pièce par pièce, comme une climatisation réversible.',
        photo: 'split-salon-corbarieu',
      },
    ],
    brandsIntro: 'Les gammes que nous posons le plus souvent.',
    brands: [
      { name: 'Mitsubishi Electric', items: ['Pompes à chaleur air/eau Ecodan', 'Pompes à chaleur air/air'] },
      { name: 'Atlantic', items: ['Pompes à chaleur air/eau Alféa'] },
    ],
    stepsTitle: 'Votre pompe à chaleur, étape par étape',
    steps: etapesCommunes({
      title: 'Pose et mise en service',
      text: 'Groupe extérieur, module hydraulique, raccordement au circuit de chauffage, réglages et prise en main.',
    }),
    stepsPhoto: 'groupe-exterieur-auvent',
    galleryTitle: 'Nos chantiers de pompes à chaleur',
    gallery: ['pac-groupes-facade', 'pac-ecodan-ballon', 'groupe-exterieur-auvent', 'groupe-exterieur-facade-st-cirq'],
    aides: aidesRge,
    faq: [
      {
        q: 'Puis-je garder mes radiateurs ?',
        a: 'Souvent oui. Nous vérifions vos émetteurs lors de la visite technique et vous disons s’ils conviennent à une pompe à chaleur air/eau.',
      },
      {
        q: 'Quelles aides pour une pompe à chaleur ?',
        a: 'En tant qu’installateur RGE QualiPAC, nous vous aidons à bénéficier de MaPrimeRénov’ et des CEE selon votre éligibilité, et nous nous chargeons du dossier.',
      },
      {
        q: 'Une pompe à chaleur s’entretient-elle ?',
        a: 'Oui, un entretien régulier est recommandé et peut être obligatoire selon l’équipement. Nous le proposons pour les installations que nous posons.',
      },
    ],
    formValue: 'Pompe à chaleur',
  },
  {
    slug: 'eau-chaude',
    label: 'Eau chaude',
    title: 'Ballon thermodynamique',
    metaTitle: 'Ballon thermodynamique à Montech et Montauban',
    audience: 'particuliers',
    summary: 'L’eau chaude sanitaire grâce aux calories de l’air, pour remplacer un cumulus.',
    intro:
      'Le ballon thermodynamique chauffe l’eau sanitaire grâce aux calories de l’air : la solution pour remplacer un cumulus électrique et réduire la part de l’eau chaude dans votre facture.',
    heroPhotos: ['pac-ecodan-ballon'],
    variantsTitle: 'Quelle installation pour votre eau chaude ?',
    variants: [
      {
        title: 'Ballon thermodynamique',
        text: 'Un ballon avec sa propre pompe à chaleur intégrée, installé dans un garage, un cellier ou une buanderie.',
      },
      {
        title: 'Avec une pompe à chaleur air/eau',
        text: 'Si vous chauffez déjà avec une pompe à chaleur air/eau, elle peut aussi produire votre eau chaude.',
        photo: 'pac-ecodan-ballon',
      },
    ],
    brandsIntro: 'Les gammes que nous posons le plus souvent.',
    brands: [{ name: 'Atlantic', items: ['Ballons thermodynamiques Calypso', 'Ballons thermodynamiques Explorer'] }],
    stepsTitle: 'Votre ballon, étape par étape',
    steps: etapesCommunes({
      title: 'Pose et mise en service',
      text: 'Dépose de l’ancien ballon si besoin, raccordements, mise en service et réglages.',
    }),
    galleryTitle: 'Nos chantiers d’eau chaude',
    gallery: ['pac-ecodan-ballon'],
    aides: aidesRge,
    faq: [
      {
        q: 'Où installer un ballon thermodynamique ?',
        a: 'Dans un local non chauffé et suffisamment grand, comme un garage ou un cellier. Nous validons l’emplacement lors de la visite.',
      },
      {
        q: 'Peut-on remplacer un cumulus existant ?',
        a: 'Oui, c’est le cas le plus fréquent. Nous déposons l’ancien appareil et raccordons le nouveau.',
      },
    ],
    formValue: 'Ballon thermodynamique',
  },
  {
    slug: 'photovoltaique-solaire',
    label: 'Photovoltaïque et solaire',
    title: 'Panneaux photovoltaïques et solaires',
    metaTitle: 'Panneaux photovoltaïques à Montech et Montauban',
    audience: 'particuliers',
    summary: 'Produire et consommer votre propre électricité, après étude de la toiture.',
    intro:
      'Produisez une partie de votre électricité et consommez-la chez vous. Nous étudions votre toiture et vos usages avant de dimensionner l’installation. Nous posons aussi des panneaux et kits solaires pour l’eau chaude ou une production d’appoint.',
    heroPhotos: ['photovoltaique-toiture-1', 'photovoltaique-toiture-2'],
    variantsTitle: 'Quelle installation solaire ?',
    variants: [
      {
        title: 'Photovoltaïque en autoconsommation',
        text: 'Des panneaux en toiture qui produisent l’électricité que vous consommez en journée.',
        photo: 'photovoltaique-toiture-2',
      },
      {
        title: 'Panneaux et kits solaires',
        text: 'Pour l’eau chaude ou une production d’appoint, avec une installation plus légère.',
      },
    ],
    stepsTitle: 'Votre installation solaire, étape par étape',
    steps: etapesCommunes({
      title: 'Pose et mise en service',
      text: 'Pose en toiture, raccordement, mise en service et explication du suivi de production.',
    }),
    galleryTitle: 'Nos chantiers solaires',
    gallery: ['photovoltaique-toiture-1', 'photovoltaique-toiture-2'],
    aides:
      'Nous vous indiquons les aides et dispositifs possibles pour votre projet et vous accompagnons dans les démarches. Pose couverte par notre garantie décennale.',
    faq: [
      {
        q: 'Ma toiture convient-elle ?',
        a: 'Orientation, inclinaison, ombres et état de la couverture : nous étudions tout cela lors de la visite technique avant de vous proposer une installation.',
      },
      {
        q: 'Comment est dimensionnée l’installation ?',
        a: 'À partir de vos consommations et de vos habitudes, pour consommer au maximum ce que vous produisez.',
      },
    ],
    formValue: 'Panneaux photovoltaïques',
  },
  {
    slug: 'bornes-adoucisseurs-vmc',
    label: 'Bornes, adoucisseurs, VMC',
    title: 'Bornes, adoucisseurs et VMC',
    metaTitle: 'Borne de recharge, adoucisseur et VMC à Montech',
    audience: 'particuliers',
    summary: 'Recharger votre véhicule, protéger vos équipements du calcaire, renouveler l’air.',
    intro:
      'Pour compléter votre confort : une borne pour recharger votre véhicule électrique à domicile, un adoucisseur pour protéger vos équipements du calcaire, une VMC pour renouveler l’air et limiter l’humidité.',
    heroPhotos: [],
    variantsTitle: 'Nos autres équipements',
    variants: [
      {
        id: 'bornes',
        title: 'Bornes de recharge',
        text: 'Recharger votre véhicule électrique à domicile, en toute sécurité.',
      },
      {
        id: 'adoucisseurs',
        title: 'Adoucisseurs d’eau',
        text: 'Protéger vos canalisations, votre ballon et votre électroménager du calcaire.',
      },
      { id: 'vmc', title: 'VMC', text: 'Renouveler l’air et limiter l’humidité dans votre logement.' },
    ],
    stepsTitle: 'Comment ça se passe',
    steps: etapesCommunes({
      title: 'Pose et mise en service',
      text: 'Installation, raccordements, mise en service et prise en main.',
    }),
    galleryTitle: 'Nos chantiers',
    gallery: [],
    aides:
      'Nous vous indiquons les aides éventuelles pour votre équipement. Pose couverte par notre garantie décennale ; matériel garanti 5 ans sur la quasi-totalité des équipements.',
    faq: [],
    formValue: 'Borne de recharge',
  },
  {
    slug: 'professionnels',
    label: 'Professionnels',
    title: 'Froid et ventilation pour les professionnels',
    metaTitle: 'Climatisation et froid pour les professionnels',
    audience: 'professionnels',
    summary:
      'Commerces, bureaux, ateliers, locaux techniques : plus de 10 ans d’expérience dans le froid commercial.',
    intro:
      'Plus de 10 ans d’expérience dans le froid commercial. Nous équipons commerces, bureaux, ateliers et locaux techniques, en neuf comme en rénovation.',
    heroPhotos: ['pro-local-climatise', 'pro-groupes-toiture', 'pro-gaines-ventilation-1'],
    variantsTitle: 'Pour vos locaux et votre activité',
    variants: [
      {
        id: 'grandes-surfaces',
        title: 'Climatisation de grandes surfaces',
        text: 'Plateaux de bureaux, commerces, ateliers, salles de réunion.',
        photo: 'pro-local-climatise',
      },
      {
        id: 'chambres-froides',
        title: 'Chambres froides',
        text: 'Conservation des denrées pour les commerces et la restauration.',
        photo: 'pro-chambre-froide',
      },
      {
        id: 'ventilation',
        title: 'Ventilation et traitement d’air',
        text: 'Renouvellement et traitement de l’air des locaux, réseaux de gaines.',
        photo: 'pro-gaines-ventilation-2',
      },
    ],
    brandsIntro: 'Pour le tertiaire, nous posons notamment :',
    brands: [
      { name: 'Mitsubishi Electric', items: ['Climatisation de locaux professionnels'] },
      { name: 'Heiwa', items: ['Solutions pour le tertiaire'] },
    ],
    stepsTitle: 'Votre projet professionnel, étape par étape',
    steps: etapesCommunes({
      title: 'Planification et installation',
      text: 'Un planning calé sur votre activité, la pose et la mise en service par notre équipe.',
    }),
    stepsPhoto: 'pro-groupes-toiture',
    galleryTitle: 'Nos chantiers professionnels',
    gallery: ['pro-groupes-toiture', 'pro-local-climatise', 'pro-gaines-ventilation-1', 'pro-gaines-ventilation-2'],
    aides:
      'Nous vous indiquons les dispositifs possibles (CEE notamment) selon votre projet. Travaux couverts par notre garantie décennale et notre responsabilité civile professionnelle.',
    faq: [
      {
        q: 'Intervenez-vous en neuf et en rénovation ?',
        a: 'Oui, sur des locaux neufs comme sur des bâtiments existants.',
      },
      {
        q: 'Assurez-vous l’entretien de nos équipements ?',
        a: 'Oui, nous proposons l’entretien et le dépannage des installations que nous posons.',
      },
    ],
    formValue: 'Froid / ventilation pro',
  },
  {
    slug: 'entretien-depannage',
    label: 'Entretien et dépannage',
    title: 'Entretien et dépannage',
    metaTitle: 'Entretien et dépannage clim et PAC à Montech',
    audience: 'tous',
    summary: 'Sur vos équipements, même posés par un autre installateur.',
    intro:
      'Une climatisation ou une pompe à chaleur bien entretenue reste efficace, silencieuse et dure plus longtemps. Nous assurons l’entretien, le dépannage et le SAV de nos installations.',
    heroPhotos: ['installation-groupe-toiture', 'cache-groupe-exterieur'],
    variantsTitle: 'Ce que nous faisons',
    variants: [
      {
        title: 'Entretien régulier',
        text: 'Nettoyage, contrôle et réglages pour garder un appareil performant.',
      },
      {
        title: 'Dépannage',
        text: 'Un appareil qui ne chauffe plus, ne refroidit plus ou fait du bruit : appelez-nous.',
      },
      { title: 'SAV', text: 'Nous suivons les équipements que nous posons, garantis 5 ans pour la quasi-totalité.' },
    ],
    stepsTitle: 'Comment ça se passe',
    steps: [
      { title: 'Votre appel', text: 'Vous nous décrivez l’appareil et le problème, du lundi au vendredi de 8h à 18h.' },
      { title: 'Intervention', text: 'Nous fixons un rendez-vous et venons diagnostiquer sur place.' },
      { title: 'Réparation ou devis', text: 'Nous réparons, ou nous vous remettons un devis gratuit si une pièce est à remplacer.' },
      { title: 'Suivi', text: 'Nous pouvons ensuite assurer l’entretien régulier de votre équipement.' },
    ],
    galleryTitle: 'Sur le terrain',
    gallery: ['installation-groupe-toiture', 'cache-groupe-exterieur'],
    aides:
      'Nos interventions sont couvertes par notre responsabilité civile professionnelle. Matériel posé par nos soins garanti 5 ans sur la quasi-totalité des équipements.',
    faq: [],
    formValue: 'Je ne sais pas encore',
  },
];

export const activitesParticuliers = activites.filter((a) => a.audience === 'particuliers');

export function getActivite(slug: string): Activite {
  const a = activites.find((x) => x.slug === slug);
  if (!a) throw new Error(`Activité introuvable : ${slug}`);
  return a;
}
