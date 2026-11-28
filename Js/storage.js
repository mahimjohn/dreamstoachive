(() => {
  const KEYS = { progress: "crimson_progress_v1", list: "crimson_watchlist_v1", token: "crimson_tmdb_token_v1" };
  const read = key => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const progress = read(KEYS.progress);
  const list = read(KEYS.list);
  window.CrimsonStore = {
    getToken() { return localStorage.getItem(KEYS.token) || window.CRIMSON_CONFIG.tmdbToken || ""; },
    setToken(token) { localStorage.setItem(KEYS.token, token.trim()); },
    getProgress() { return read(KEYS.progress); },
    getProgressItem(key) { return read(KEYS.progress)[key] || null; },
    saveProgress(item) {
      const data = read(KEYS.progress);
      const key = `${item.type}_${item.id}${item.type === "tv" ? `_s${item.season || 1}_e${item.episode || 1}` : ""}`;
      data[key] = { ...data[key], ...item, key, updatedAt: Date.now() };
      write(KEYS.progress, data);
      return data[key];
    },
    markComplete(item) { return this.saveProgress({ ...item, percent: 100, completed: true }); },
    getWatchlist() { return read(KEYS.list); },
    isInWatchlist(type, id) { return Boolean(read(KEYS.list)[`${type}_${id}`]); },
    toggleWatchlist(item) {
      const data = read(KEYS.list), key = `${item.type}_${item.id}`;
      if (data[key]) { delete data[key]; write(KEYS.list, data); return false; }
      data[key] = { ...item, key, savedAt: Date.now() }; write(KEYS.list, data); return true;
    },
    exportData() { return { progress: read(KEYS.progress), watchlist: read(KEYS.list), exportedAt: new Date().toISOString() }; },
    clear() { localStorage.removeItem(KEYS.progress); localStorage.removeItem(KEYS.list); }
  };
})();