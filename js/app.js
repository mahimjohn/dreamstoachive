document.addEventListener("DOMContentLoaded", async () => {
  const $ = id => document.getElementById(id);
  try {
    const [trending, movies, shows] = await Promise.all([TMDB.trending("all"), TMDB.popular("movie"), TMDB.popular("tv")]);
    const feature = trending.results.find(x => x.backdrop_path) || movies.results[0];
    if (feature) {
      $("hero").style.backgroundImage = `linear-gradient(90deg,#080808 0%,rgba(8,8,8,.94) 28%,rgba(8,8,8,.25) 70%,rgba(8,8,8,.12)),linear-gradient(0deg,#080808 0%,transparent 40%),url('${TMDB.image(feature.backdrop_path,"original")}')`;
      $("heroKicker").textContent = (feature.media_type || "FEATURED").toUpperCase();
      $("heroTitle").textContent = TMDB.title(feature);
      $("heroMeta").innerHTML = `<span>${TMDB.year(feature) || "Featured"}</span><span>•</span><span>★ ${Number(feature.vote_average || 0).toFixed(1)}</span>`;
      $("heroOverview").textContent = feature.overview || "Discover your next favourite story.";
      $("heroPlay").href = `details.html?type=${TMDB.typeOf(feature)}&id=${feature.id}`;
      $("heroPlay").textContent = "▶ Discover title";
    }
    const top = trending.results.filter(x => x.poster_path).slice(0,10);
    $("topTen").innerHTML = top.map((x,i) => `<div class="top-ten-item" data-open="${TMDB.typeOf(x)}" data-id="${x.id}"><span class="rank-number">${i+1}</span><img class="rank-poster" src="${TMDB.image(x.poster_path,"w342")}" alt=""><div class="rank-info"><strong>${CrimsonUI.esc(TMDB.title(x))}</strong><small>${TMDB.year(x) || "Trending"}</small></div></div>`).join("");
    $("trendingMovies").innerHTML = movies.results.slice(0,12).map(x => CrimsonUI.card(x)).join("");
    $("popularShows").innerHTML = shows.results.slice(0,12).map(x => CrimsonUI.card(x)).join("");
    CrimsonUI.bindCards();
  } catch (err) {
    const msg = err.message === "TMDB_TOKEN_MISSING" ? 'Connect TMDB to load live catalogues. Open <a class="text-link" href="settings.html">Settings</a> and add your API Read Access Token.' : "Could not load TMDB content. Check your connection and API token in Settings.";
    ["topTen","trendingMovies","popularShows"].forEach(id => $(id).innerHTML = `<div class="loading-state">${msg}</div>`);
    $("heroOverview").textContent = "Your cinematic dashboard is ready. Add a TMDB API token in Settings to bring the catalogue to life.";
  }
  renderLocalSections();
});
async function renderLocalSections() {
  const $ = id => document.getElementById(id);
  const progress = Object.values(CrimsonStore.getProgress()).filter(x => !x.completed).sort((a,b) => b.updatedAt-a.updatedAt);
  if (progress.length) {
    $("continueSection").hidden = false;
    $("continueRow").innerHTML = progress.slice(0,12).map(x => CrimsonUI.card(x,{progress:x.percent,badge:"CONTINUE"})).join("");
    CrimsonUI.bindCards($("continueRow"));
  }
  const saved = Object.values(CrimsonStore.getWatchlist()).sort((a,b)=>b.savedAt-a.savedAt);
  if (saved.length) {
    $("watchlistSection").hidden = false;
    $("watchlistRow").innerHTML = saved.slice(0,10).map(x=>CrimsonUI.card(x)).join("");
    CrimsonUI.bindCards($("watchlistRow"));
  }
}