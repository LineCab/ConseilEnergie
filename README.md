# Conseil Énergie — site vitrine

Site de [conseilenergie.pro](https://conseilenergie.pro) : climatisation, pompes à chaleur, eau chaude et solaire à Montech, Montauban et Toulouse.

Construit avec [Astro](https://astro.build) en **site 100 % statique** (HTML + CSS + un peu de JavaScript), pour un hébergement mutualisé OVH sans Node.js. Le formulaire de contact est un petit script PHP (`public/contact.php`).

## Démarrer

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # génère le site dans dist/
npm run check    # vérifie les types
```

Le formulaire ne fonctionne pas avec `npm run dev` (pas de PHP). Pour le tester en local après un build :

```bash
php -S 127.0.0.1:8080 -t dist
```

## Mettre en ligne sur OVH

1. `npm run build`
2. Envoyer **tout le contenu** du dossier `dist/` dans le dossier `www/` de l'hébergement (FTP / SFTP), y compris les fichiers cachés `.htaccess` et `.ovhconfig`.
3. Vérifier que l'adresse `contact@conseilenergie.pro` existe bien chez OVH (elle sert d'expéditeur et de destinataire des e-mails du formulaire).

## Où modifier quoi

| Je veux changer…                                   | Fichier                                   |
| -------------------------------------------------- | ----------------------------------------- |
| Téléphone, e-mail, horaires, réseaux sociaux, carte | `src/data/site.ts`                        |
| Le contenu des pages Activités (textes, photos, FAQ) | `src/data/activites.ts`                   |
| Les publications de secours de la page Actualités   | `src/data/actualites.ts`                  |
| Ajouter une photo de chantier                       | déposer le `.jpg` dans `src/assets/photos/` et ajouter son texte alternatif dans `src/data/photos.ts` |
| Le widget Arturin                                   | coller les codes d'intégration dans `src/data/site.ts` (`arturin.feed` et `arturin.latest`) |
| L'adresse qui reçoit le formulaire                  | `public/contact.php` (`TO_EMAIL`)         |
| Les mentions légales                                | `src/pages/mentions-legales.astro`        |
| Couleurs, typographie, boutons                      | `src/styles/global.css`                   |

Les photos sont optimisées automatiquement au build (WebP, plusieurs tailles).

## Structure

```
src/
  components/   en-tête, pied de page, bannière devis, galerie, flux réseaux sociaux, cookies…
  data/         contenus et réglages (voir tableau ci-dessus)
  layouts/      gabarit commun (SEO, polices, bandeau cookies)
  pages/        une page par fichier ; activites/[slug].astro génère les 7 pages par type
  styles/       styles globaux et charte
public/
  contact.php   envoi du formulaire (anti-spam : champ piège, délai minimum, limite par IP)
  .htaccess     HTTPS, redirections, cache, sécurité
  .ovhconfig    version de PHP chez OVH
```

## RGPD

Aucun outil de statistiques ni cookie publicitaire. Les contenus tiers (widget Arturin pour Facebook / Instagram / LinkedIn, carte Google Maps) ne sont chargés qu'après accord du visiteur dans le bandeau cookies, et seulement quand ils approchent de l'écran.
