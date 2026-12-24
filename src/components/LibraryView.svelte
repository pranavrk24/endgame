<script lang="ts">
  import { onMount } from 'svelte';
  import type { SteamGame, PersonalStatus } from '../lib/steam';
  import { loadStatuses, updateStatus } from '../lib/storage';
  import { minutesToHours } from '../lib/steam';

  let games: SteamGame[] = [];
  let statuses: Record<number, PersonalStatus> = {};
  let loading = true;
  let error = '';
  let filter = 'all';

  onMount(async () => {
    statuses = loadStatuses();
    try {
      const res = await fetch('/api/games');
      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Non-JSON response (' + res.status + '): ' + text.slice(0, 200));
      }
      if (!res.ok) {
        throw new Error(data.error || ('HTTP ' + res.status));
      }
      games = data;
    } catch (e: any) {
      error = e.message || 'Failed to load library';
    } finally {
      loading = false;
    }
  });

  function setStatus(appid: number, status: PersonalStatus['status']) {
    updateStatus(appid, { status });
    statuses = { ...statuses, [appid]: { ...(statuses[appid] || { status: 'unplayed' }), status } };
  }

  function toggleQueue(appid: number) {
    const current = !!statuses[appid]?.inQueue;
    updateStatus(appid, { inQueue: !current });
    statuses = { ...statuses, [appid]: { ...(statuses[appid] || { status: 'unplayed' }), inQueue: !current } };
  }

  function getStatus(appid: number): PersonalStatus['status'] {
    return statuses[appid]?.status || 'unplayed';
  }

  function isInQueue(appid: number): boolean {
    return !!statuses[appid]?.inQueue;
  }

  $: filtered = games
    .filter((g) => {
      const s = getStatus(g.appid);
      if (filter === 'all') return true;
      if (filter === 'queue') return isInQueue(g.appid);
      return s === filter;
    })
    .sort((a, b) => b.playtime_forever - a.playtime_forever);
</script>

{#if loading}
  <p>Loading library…</p>
{:else if error}
  <div class="card error">
    <strong>Error</strong>
    <p>{error}</p>
    <p class="hint">Check that STEAM_API_KEY and STEAM_ID are set in .env and restart the server.</p>
  </div>
{:else}
  <div class="toolbar">
    <label>
      Filter:
      <select bind:value={filter}>
        <option value="all">All</option>
        <option value="playing">Playing</option>
        <option value="story_finished">Story Finished</option>
        <option value="completed">Completed</option>
        <option value="dropped">Dropped</option>
        <option value="queue">In Finish Queue</option>
      </select>
    </label>
    <span class="muted">{filtered.length} games</span>
  </div>

  {#each filtered as game}
    <div class="card">
      <div class="row">
        <div class="info">
          <strong class="name">{game.name}</strong>
          <div class="meta">
            {minutesToHours(game.playtime_forever)}
            {#if getStatus(game.appid) !== 'unplayed'}
              <span class="sep">·</span>
              <span class="status">{getStatus(game.appid).replace('_', ' ')}</span>
            {/if}
          </div>
        </div>

        <div class="actions">
          <select
            value={getStatus(game.appid)}
            on:change={(e) => setStatus(game.appid, e.currentTarget.value)}
          >
            <option value="unplayed">Unplayed</option>
            <option value="playing">Playing</option>
            <option value="story_finished">Story Finished</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
            <option value="on_hold">On Hold</option>
          </select>

          <button
            on:click={() => toggleQueue(game.appid)}
            class:active={isInQueue(game.appid)}
          >
            {isInQueue(game.appid) ? 'In Queue' : 'Add to Queue'}
          </button>
        </div>
      </div>
    </div>
  {/each}
{/if}

<style>
  .toolbar {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }
  .muted { color: var(--muted); }
  .card.error { border-left: 4px solid #f87171; }
  .hint { color: var(--muted); font-size: 0.9rem; }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }
  .name { font-size: 1.05rem; }
  .meta { color: var(--muted); font-size: 0.9rem; margin-top: 0.2rem; }
  .sep { margin: 0 0.35rem; }
  .status { text-transform: capitalize; }
  .actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    align-items: center;
  }
  button.active {
    border-color: var(--accent);
    color: var(--accent);
  }
</style>
