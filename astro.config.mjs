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
      // Pages en noindex exclues du plan du site
      filter: (page) => !['/merci/', '/mentions-legales/', '/confidentialite/', '/404'].some((p) => page.includes(p)),
      changefreq: 'monthly',
      lastmod: new Date(),
      serialize(item) {
        const path = new URL(item.url).pathname;
        item.priority = path === '/' ? 1 : path.startsWith('/activites/') || path === '/contact/' ? 0.8 : 0.6;
        if (path === '/actualites/') item.changefreq = /** @type {any} */ ('weekly');
        return item;
      },
    }),
  ],
});
