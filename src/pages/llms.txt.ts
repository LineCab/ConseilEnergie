import type { APIRoute } from 'astro';
import { llmsTxt } from '../lib/llms';

/** /llms.txt : résumé du site pour les assistants IA (format https://llmstxt.org). */
export const GET: APIRoute = () =>
  new Response(llmsTxt(false), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
