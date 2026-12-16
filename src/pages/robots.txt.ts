import type { APIRoute } from 'astro';

/**
 * robots.txt : tout le site est ouvert aux moteurs de recherche ET aux robots des IA
 * (ChatGPT, Claude, Perplexity, Gemini, Mistral…), pour que l'entreprise soit citée dans leurs réponses.
 * Pour refuser l'entraînement des modèles tout en restant visible, remplacez « Allow: / » par
 * « Disallow: / » pour GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot et meta-externalagent.
 */
const robotsIa = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'MistralAI-User',
  'CCBot',
  'meta-externalagent',
  'DuckAssistBot',
];

export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  const body = [
    '# Conseil Énergie · https://conseilenergie.pro',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /contact.php',
    'Disallow: /merci/',
    '',
    '# Robots des assistants IA : bienvenus (résumé du site dans /llms.txt)',
    ...robotsIa.map((ua) => `User-agent: ${ua}`),
    'Allow: /',
    'Disallow: /contact.php',
    'Disallow: /merci/',
    '',
    `Sitemap: ${sitemap}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
