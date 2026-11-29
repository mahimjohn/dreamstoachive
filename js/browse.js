document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(location.search), type = params.get("type") === "tv" ? "tv" : "movie";
  let page = 1, genre = "", sort = params.get("sort") === "popular" ? "popularity.desc" : "popularity.desc";
  const grid = document.getElementById("catalogGrid"), genreSelect = document.getElementById("genreFilter"), sortSelect = document.getElementById("sortFilter");
  document.getElementById("browseTitle").textContent = type === "movie" ? "Explore Movies" : "Explore TV Shows";
  document.getElementById("browseSubtitle").textContent = type === "movie" ? "From cult classics to the latest releases." : "Your next long-running obsession starts here.";
  document.querySelector(`[data-nav="${type}"]`)?.classList.add("active");
  async function load(reset=false) {
    if (reset) { page=1; grid.innerHTML=""; }
    try {
      const data = await TMDB.discover(type,{page,sort_by:sort,with_genres:genre});
      grid.insertAdjacentHTML("beforeend",data.results.map(x=>CrimsonUI.card(x)).join(""));
      CrimsonUI.bindCards(grid);
      document.getElementById("loadMore").hidden = page >= data.total_pages;
    } catch(e) { grid.innerHTML = `<p class="muted">${e.message==="TMDB_TOKEN_MISSING"?'Add your TMDB token in <a class="text-link" href="settings.html">Settings</a> to browse.':'Could not load titles. Check your TMDB connection.'}</p>`; document.getElementById("loadMore").hidden=true; }
  }
  try { const data=await TMDB.genres(type); genreSelect.innerHTML='<option value="">All genres</option>'+data.genres.map(g=>`<option value="${g.id}">${CrimsonUI.esc(g.name)}</option>`).join(""); } catch(e){}
  genreSelect.addEventListener("change",()=>{genre=genreSelect.value;load(true)});
  sortSelect.addEventListener("change",()=>{sort=sortSelect.value;load(true)});
  document.getElementById("loadMore").addEventListener("click",()=>{page++;load()});
  load(true);
});