document.addEventListener("DOMContentLoaded", async () => {
  const p=new URLSearchParams(location.search),type=p.get("type")==="tv"?"tv":"movie",id=p.get("id"),root=document.getElementById("detailsRoot");
  if(!id){root.innerHTML='<div class="loading-state">No title selected.</div>';return;}
  try{
    const item=await TMDB.details(type,id), genres=(item.genres||[]).map(g=>g.name).join(" / ");
    const poster=TMDB.image(item.poster_path,"w500"),backdrop=TMDB.image(item.backdrop_path,"original");
    const runtime=type==="movie"?(item.runtime?`${item.runtime} min`:"Movie"):(item.number_of_seasons?`${item.number_of_seasons} seasons`:"Series");
    const saved=CrimsonStore.isInWatchlist(type,id);
    root.innerHTML=`<div class="details-backdrop" style="background-image:url('${backdrop}')"></div><section class="details-content"><img class="details-poster" src="${poster}" alt="${CrimsonUI.esc(TMDB.title(item))}"><div class="details-copy"><p class="section-kicker">${type==="movie"?"FEATURE FILM":"ORIGINAL SERIES"}</p><h1>${CrimsonUI.esc(TMDB.title(item))}</h1><div class="details-meta"><span class="rating">★ ${Number(item.vote_average||0).toFixed(1)} / 10</span><span>${(item.release_date||item.first_air_date||"").slice(0,4)}</span><span>${runtime}</span><span>${CrimsonUI.esc(genres)}</span></div><p class="details-overview">${CrimsonUI.esc(item.overview||"No synopsis available.")}</p><div class="details-actions"><a class="btn btn-primary" id="playMain" href="watch.html?type=${type}&id=${id}${type==="tv"?"&season=1&episode=1":""}">▶ Watch ${type==="movie"?"movie":"episode 1"}</a><button class="btn btn-ghost" id="toggleList">${saved?"✓ In My List":"+ My List"}</button></div></div></section><section class="details-lower" id="detailsLower">${type==="tv"?'<div class="section-heading"><div><p class="section-kicker">THE STORY CONTINUES</p><h2>Episodes</h2></div></div><select id="seasonSelect" class="season-select"></select><div id="episodeList" class="episode-list">Loading episodes…</div>':''}<div class="section-heading"><div><p class="section-kicker">MORE DETAILS</p><h2>About this title</h2></div></div><p class="muted">${CrimsonUI.esc(item.tagline||"")} ${CrimsonUI.esc(item.status||"")}</p></section>`;
    document.getElementById("toggleList").addEventListener("click",e=>{const added=CrimsonStore.toggleWatchlist({id:Number(id),type,title:TMDB.title(item),poster:item.poster_path,backdrop:item.backdrop_path,year:TMDB.year(item),vote:item.vote_average});e.target.textContent=added?"✓ In My List":"+ My List";});
    if(type==="tv") await loadSeasons(item,id);
    document.title=`${TMDB.title(item)} | Crimson Movies`;
  }catch(e){root.innerHTML=`<div class="loading-state">${e.message==="TMDB_TOKEN_MISSING"?'Add your TMDB token in <a class="text-link" href="settings.html">Settings</a>.':'Could not load this title.'}</div>`;}
});
async function loadSeasons(item,id){
 const select=document.getElementById("seasonSelect"),list=document.getElementById("episodeList");
 const seasons=(item.seasons||[]).filter(s=>s.season_number>=0);
 select.innerHTML=seasons.map(s=>`<option value="${s.season_number}">${CrimsonUI.esc(s.name||`Season ${s.season_number}`)}</option>`).join("");
 async function show(){try{const season=Number(select.value),data=await TMDB.season(id,season);list.innerHTML=data.episodes.map(ep=>`<article class="episode-row"><img src="${TMDB.image(ep.still_path,"w300")}" alt=""><div><h3>${ep.episode_number}. ${CrimsonUI.esc(ep.name)}</h3><p>${CrimsonUI.esc(ep.overview||"No episode description available.")}</p></div><a class="btn btn-primary" href="watch.html?type=tv&id=${id}&season=${season}&episode=${ep.episode_number}">▶ Play</a></article>`).join("");}catch(e){list.textContent="Could not load episodes.";}}
 select.addEventListener("change",show);if(seasons.length)show();else list.textContent="No season information available.";
}