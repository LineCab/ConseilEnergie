/**
 * Publications affichées tant que le widget Arturin n'est pas branché
 * (ou si le visiteur refuse les contenus tiers). Reprises de la maquette.
 */
export type Post = { title: string; photo: string; date?: string; href?: string };

export const posts: Post[] = [
  { title: 'Bi-split posé dans un salon d’appartement', photo: 'bi-split-salon-appartement' },
  { title: 'Nouvelle installation photovoltaïque sur toiture tuiles', photo: 'photovoltaique-toiture-1' },
  { title: 'Climatisation d’un local professionnel', photo: 'pro-local-climatise' },
  { title: 'Un cache pour intégrer le groupe extérieur sur un balcon', photo: 'cache-groupe-balcon' },
  { title: 'Mise en service d’une pompe à chaleur air/eau et de son ballon', photo: 'pac-ecodan-ballon' },
  { title: 'Console dans un bureau : discrète et silencieuse', photo: 'console-bureau' },
];
