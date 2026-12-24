<script lang="ts">
  import { onMount } from 'svelte';
  import type { SteamGame, PersonalStatus, AchievementSummary } from '../lib/steam';
  import { loadStatuses, updateStatus } from '../lib/storage';
  import { minutesToHours } from '../lib/steam';

  let games: SteamGame[] = [];
  let statuses: Record<number, PersonalStatus> = {};
  let achievements: Record<number, AchievementSummary | null> = {};
  let loading = true;

  onMount(async () => {
    statuses = loadStatuses();
    try {
      const res = await fetch('/api/games');
      if (res.ok) games = await res.json();
    } catch {}
    loading = false;
  });

  async function loadAchievements(appid: number) {
    if (achievements[appid] !== undefined) return;
    achievements[appid] = null; // loading marker
    const res = await fetch(`/api/achievements?appid=${appid}`);
    achievements[appid] = res.ok ? await res.json() : null;
    achievements = { ...achievements };
  }

  $: queued = games
    .filter((g) => statuses[g.appid]?.inQueue)
    .sort((a, b) => (statuses[b.appid]?.priority || 0) - (statuses[a.appid]?.priority || 0));

  $: closeOnes = games.filter((g) => {
    const ach = achievements[g.appid];
    return ach && ach.percent >= 80 && ach.percent < 100;
  });
</script>

{#if loading}
  <p>Loading…</p>
{:else}
  <h2>Your Finish Queue ({queued.length})</h2>
  {#if queued.length === 0}
    <p>No games in the queue yet. Go to <a href="/library">Library</a> and add some.</p>
  {:else}
    {#each queued as game}
      {@const s = statuses[game.appid]}
      {@const ach = achievements[game.appid]}
      <div class="card">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <strong>{game.name}</strong>
            <div style="color: var(--muted); font-size: 0.9rem;">
              {minutesToHours(game.playtime_forever)} · {s?.status || 'unplayed'}
            </div>
            {#if ach}
              <div class="progress" style="margin-top: 0.5rem; width: 200px;">
                <div style="width: {ach.percent}%"></div>
              </div>
              <small>{ach.unlocked}/{ach.total} ({ach.percent}%)</small>
            {:else if achievements[game.appid] === null}
              <small>Loading achievements…</small>
            {/if}
          </div>
          <button on:click={() => loadAchievements(game.appid)}>Check achievements</button>
        </div>
      </div>
    {/each}
  {/if}

  <h2 style="margin-top: 2rem;">Close to 100% (loaded)</h2>
  {#if closeOnes.length === 0}
    <p>Load achievements on queue items above to see games near completion.</p>
  {:else}
    {#each closeOnes as game}
      {@const ach = achievements[game.appid]}
      <div class="card">
        <strong>{game.name}</strong> — {ach?.percent}% ({ach?.unlocked}/{ach?.total})
      </div>
    {/each}
  {/if}
{/if}
