// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Site 100 % statique : `npm run build` génère le dossier dist/ à déposer
// sur l'hébergement OVH (avec contact.php et .htaccess copiés depuis public/).
export default defineConfig({
  site: 'https://conseilenergie.pro',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/merci/'),
    }),
  ],
});
