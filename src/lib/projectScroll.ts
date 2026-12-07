const positions = new Map<string, number>();

export function rememberProjectList(key: string) {
  positions.set(key, window.scrollY);
}

export function projectListPosition(key?: string) {
  return key === undefined ? undefined : positions.get(key);
}

export function projectListKey(state: unknown) {
  if (state && typeof state === 'object' && 'projectListKey' in state && typeof state.projectListKey === 'string') {
    return state.projectListKey;
  }
}
