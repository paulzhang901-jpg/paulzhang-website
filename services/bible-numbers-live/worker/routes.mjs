export function parseRoomRoute(path, method) {
  const m = path.match(/^(?:\/games\/(bible|ea|john))?\/rooms(?:\/([0-9A-Z]{7})\/(state|join|answer|advance))?$/);
  if (!m) return null;
  const game = m[1] || 'numbers';
  if (!m[2]) return method === 'POST' ? {game, action:'create'} : null;
  if (method !== (m[3] === 'state' ? 'GET' : 'POST')) return null;
  return {game, key:m[2], action:m[3]};
}

export function roomObjectName(game, key) {
  return game === 'numbers' ? key : game + ':' + key;
}
