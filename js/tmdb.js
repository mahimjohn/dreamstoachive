window.TMDB = (() => {
  const cfg = window.CRIMSON_CONFIG;
  async function request(path, params = {}) {
    const token = window.CrimsonStore.getToken();
    if (!token) throw new Error("TMDB_TOKEN_MISSING");
    const url = new URL(cfg.tmdbBase + path);
    Object.entries(params).forEach(([k,v]) => { if (v !== "" && v != null) url.searchParams.set(k, v); });
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, accept: "application/json" } });
    if (!res.ok) throw new Error(`TMDB request failed (${res.status})`);
    return res.json();
  }
  const image = (path, size = "w500") => path ? `${cfg.imageBase}${size}${path}` : "assets/no-poster.svg";
  const title = item => item.title || item.name || item.original_title || item.original_name || "Untitled";
  const date = item => item.release_date || item.first_air_date || "";
  const year = item => date(item).slice(0,4);
  const typeOf = item => item.media_type || (item.first_air_date || item.name ? "tv" : "movie");
  return {
    request, image, title, year, typeOf,
    trending: (type = "all") => request(`/trending/${type}/week`),
    popular: type => request(`/${type}/popular`),
    topRated: type => request(`/${type}/top_rated`),
    discover: (type, params) => request(`/discover/${type}`, { include_adult: false, language: "en-US", ...params }),
    search: query => request("/search/multi", { query, include_adult: false, language: "en-US" }),
    details: (type,id) => request(`/${type}/${id}`, { language: "en-US" }),
    season: (id,season) => request(`/tv/${id}/season/${season}`, { language: "en-US" }),
    genres: type => request(`/genre/${type}/list`, { language: "en-US" }),
    posterItem(item) { return { id:item.id, type:this.typeOf(item), title:this.title(item), poster:item.poster_path, backdrop:item.backdrop_path, overview:item.overview, year:this.year(item), vote:item.vote_average }; }
  };
})();