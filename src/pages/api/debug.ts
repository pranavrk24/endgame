import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  const apiKey = import.meta.env.STEAM_API_KEY;
  const steamId = import.meta.env.STEAM_ID;

  return new Response(
    JSON.stringify({
      hasApiKey: !!apiKey,
      apiKeyLength: apiKey ? apiKey.length : 0,
      hasSteamId: !!steamId,
      steamId: steamId || null,
      nodeEnv: process.env.NODE_ENV,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
};
