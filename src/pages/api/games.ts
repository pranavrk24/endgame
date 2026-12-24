import type { APIRoute } from 'astro';
import { getOwnedGames } from '../../lib/steam';

export const GET: APIRoute = async () => {
  const apiKey = import.meta.env.STEAM_API_KEY;
  const steamId = import.meta.env.STEAM_ID;

  if (!apiKey || !steamId) {
    return new Response(
      JSON.stringify({
        error: 'Missing STEAM_API_KEY or STEAM_ID',
        hasKey: !!apiKey,
        hasId: !!steamId,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const games = await getOwnedGames(apiKey, steamId);
    return new Response(JSON.stringify(games), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e: any) {
    console.error('[api/games]', e);
    return new Response(
      JSON.stringify({
        error: e.message || 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? e.stack : undefined,
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
