import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/llms';

/** /llms-full.txt : contenu détaillé des activités (variantes, marques, étapes, aides, FAQ) pour les IA. */
export const GET: APIRoute = () =>
  new Response(llmsTxt(true), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
