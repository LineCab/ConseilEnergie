/**
 * Texte de /llms.txt et /llms-full.txt, généré depuis src/data/ pour rester à jour.
 * Uniquement des faits validés par l'entreprise : aucun chiffre ni avis inventé.
 */
import { site } from '../data/site';
import { activites, autresPrestations } from '../data/activites';

const u = (path: string) => `${site.url}${path}`;
const plain = (s: string) => s.replace(/[’‘]/g, "'");

export function llmsTxt(full: boolean): string {
  const L: string[] = [];
  L.push(`# ${site.name}`, '');
  L.push(`> ${plain(site.description)}`, '');
  L.push(
    'Entreprise locale (SAS CONSEIL ENERGIE, SIREN 931 839 344) créée en 2024, siège à Montech (82700, Tarn-et-Garonne) et dépôt à Montauban.',
    'Deux gérants associés, David Cabaret (administratif, devis, aides) et Mikhail Li (technique, chantiers), qui installent eux-mêmes.',
    "Plus de 10 ans d'expérience en froid commercial et chez les particuliers. Environ 10 installations par mois.",
    '',
  );
  L.push('## Faits clés', '');
  L.push(
    `- Zone d'intervention : ${site.area.join(', ')} et alentours (Tarn-et-Garonne et Haute-Garonne).`,
    '- Clients : particuliers et professionnels, en construction neuve comme en rénovation.',
    "- Qualifications : RGE et QualiPAC, ce qui ouvre droit aux aides MaPrimeRénov' et CEE ; l'entreprise s'occupe du déblocage des aides.",
    '- Garanties : décennale, responsabilité civile professionnelle, matériel garanti 5 ans sur la quasi-totalité des équipements.',
    '- Marques posées : Mitsubishi Electric, Heiwa, Atlantic.',
    '- Devis toujours gratuit après visite technique. Pas d\'audit énergétique.',
    '- Entretien, dépannage et SAV, y compris sur des appareils posés par un autre installateur.',
    `- Contact : ${site.phone} · ${site.email} · ${plain(site.hours)}.`,
    `- Demande de devis en ligne : ${u('/contact/')}`,
    '',
  );
  L.push('## Activités', '');
  for (const a of activites) L.push(`- [${plain(a.title)}](${u(`/activites/${a.slug}/`)}): ${plain(a.summary)}`);
  for (const x of autresPrestations) L.push(`- ${plain(x.title)} : ${plain(x.text)}`);
  L.push('');
  L.push('## Pages', '');
  L.push(
    `- [Accueil](${u('/')}): présentation et réalisations`,
    `- [L'entreprise](${u('/conseil-energie/')}): équipe, engagements, qualifications`,
    `- [Toutes les activités](${u('/activites/')})`,
    `- [Actualités](${u('/actualites/')}): derniers chantiers publiés sur les réseaux sociaux`,
    `- [Contact et devis gratuit](${u('/contact/')})`,
    '',
  );

  if (!full) {
    L.push('## Optional', '');
    L.push(`- [Détail de toutes les activités, FAQ comprise](${u('/llms-full.txt')})`);
    L.push(`- [Mentions légales](${u('/mentions-legales/')})`);
    L.push('');
    return L.join('\n');
  }

  for (const a of activites) {
    L.push(`## ${plain(a.title)}`, '', `Page : ${u(`/activites/${a.slug}/`)}`, '', plain(a.intro), '');
    L.push(`### ${plain(a.variantsTitle)}`, '');
    for (const v of a.variants) L.push(`- ${plain(v.title)} : ${plain(v.text)}`);
    L.push('');
    if (a.brands?.length) {
      L.push('### Marques', '');
      for (const b of a.brands) L.push(`- ${b.name} : ${plain(b.items.join(', '))}`);
      L.push('');
    }
    L.push(`### ${plain(a.stepsTitle)}`, '');
    a.steps.forEach((s, i) => L.push(`${i + 1}. ${plain(s.title)} : ${plain(s.text)}`));
    L.push('', '### Aides et garanties', '', plain(a.aides), '');
    if (a.faq.length) {
      L.push('### Questions fréquentes', '');
      for (const f of a.faq) L.push(`**${plain(f.q)}**`, plain(f.a), '');
    }
  }
  return L.join('\n');
}
