export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number; // minutes
  img_icon_url?: string;
  has_community_visible_stats?: boolean;
}

export interface PersonalStatus {
  status: 'unplayed' | 'playing' | 'story_finished' | 'completed' | 'dropped' | 'on_hold';
  notes?: string;
  inQueue?: boolean;
  priority?: number;
}

export interface AchievementSummary {
  unlocked: number;
  total: number;
  percent: number;
}

const BASE = 'https://api.steampowered.com';

export async function getOwnedGames(apiKey: string, steamId: string): Promise<SteamGame[]> {
  const url = `${BASE}/IPlayerService/GetOwnedGames/v1/?key=${apiKey}&steamid=${steamId}&include_appinfo=1&include_played_free_games=1`;
  const res = await fetch(url);
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`Steam API HTTP ${res.status}: ${text.slice(0, 200)}`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Steam returned non-JSON: ${text.slice(0, 200)}`);
  }

  if (!data.response) {
    throw new Error(`Unexpected Steam response: ${text.slice(0, 200)}`);
  }

  return data.response.games || [];
}

export async function getAchievementSummary(apiKey: string, steamId: string, appId: number): Promise<AchievementSummary | null> {
  try {
    const url = `${BASE}/ISteamUserStats/GetPlayerAchievements/v1/?key=${apiKey}&steamid=${steamId}&appid=${appId}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const achievements = data.playerstats?.achievements || [];
    if (achievements.length === 0) return null;
    const unlocked = achievements.filter((a: any) => a.achieved === 1).length;
    return {
      unlocked,
      total: achievements.length,
      percent: Math.round((unlocked / achievements.length) * 100),
    };
  } catch {
    return null;
  }
}

export function minutesToHours(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
