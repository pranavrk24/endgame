import type { PersonalStatus } from './steam';

const KEY = 'endgame-status';

export function loadStatuses(): Record<number, PersonalStatus> {
  if (typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveStatuses(statuses: Record<number, PersonalStatus>) {
  localStorage.setItem(KEY, JSON.stringify(statuses));
}

export function updateStatus(appid: number, partial: Partial<PersonalStatus>) {
  const all = loadStatuses();
  all[appid] = { ...(all[appid] || { status: 'unplayed' }), ...partial };
  saveStatuses(all);
  return all[appid];
}
