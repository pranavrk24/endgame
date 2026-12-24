import type { APIRoute } from 'astro';
import { getAchievementSummary } from '../../lib/steam';

export const GET: APIRoute = async ({ url }) => {
  const apiKey = import.meta.env.STEAM_API_KEY;
  const steamId = import.meta.env.STEAM_ID;
  const appid = Number(url.searchParams.get('appid'));
  if (!apiKey || !steamId || !appid) {
    return new Response(JSON.stringify({ error: 'Missing params' }), { status: 400 });
  }
  const summary = await getAchievementSummary(apiKey, steamId, appid);
  return new Response(JSON.stringify(summary), {
    headers: { 'Content-Type': 'application/json' },
  });
};
