document.addEventListener("DOMContentLoaded", async () => {
 const p=new URLSearchParams(location.search),type=p.get("type")==="tv"?"tv":"movie",id=Number(p.get("id")),season=Number(p.get("season")||1),episode=Number(p.get("episode")||1);
 const frame=document.getElementById("vidnestFrame"),placeholder=document.getElementById("playerPlaceholder"),progress=document.getElementById("progressSlider"),progressValue=document.getElementById("progressValue");
 const key=`${type}_${id}${type==="tv"?`_s${season}_e${episode}`:""}`,old=CrimsonStore.getProgressItem(key);
 if(!id){placeholder.textContent="Invalid title. Return to the catalogue.";return;}
 frame.src=type==="movie"?`${CRIMSON_CONFIG.vidnestBase}/movie/${id}`:`${CRIMSON_CONFIG.vidnestBase}/tv/${id}/${season}/${episode}`;
 frame.addEventListener("load",()=>{placeholder.hidden=true;});
 try{
   const item=await TMDB.details(type,id);
   document.getElementById("watchTitle").textContent=TMDB.title(item);
   document.getElementById("watchSubTitle").textContent=type==="movie"?"Movie":`Season ${season} · Episode ${episode}`;
   document.getElementById("backDetails").href=`details.html?type=${type}&id=${id}`;
   document.title=`Watch ${TMDB.title(item)} | Crimson Movies`;
   const record={id,type,title:TMDB.title(item),poster:item.poster_path,backdrop:item.backdrop_path,year:TMDB.year(item),season,episode};
   progress.value=old?.percent||0;progressValue.textContent=`${progress.value}%`;
   function save(){const percent=Number(progress.value);CrimsonStore.saveProgress({...record,percent,completed:percent>=100});progressValue.textContent=`${percent}%`;document.getElementById("progressNote").textContent="Progress saved on this device.";}
   progress.addEventListener("input",save);
   document.getElementById("markComplete").addEventListener("click",()=>{progress.value=100;CrimsonStore.markComplete({...record,percent:100});progressValue.textContent="100%";document.getElementById("progressNote").textContent="Marked as watched."});
   if(type==="tv"){
     const seasonData=await TMDB.season(id,season).catch(()=>null);
     const next=(seasonData?.episodes||[]).filter(ep=>ep.episode_number!==episode).slice(0,6);
     document.getElementById("nextItems").innerHTML=next.map(ep=>`<a class="sidebar-item" href="watch.html?type=tv&id=${id}&season=${season}&episode=${ep.episode_number}"><img src="${TMDB.image(ep.still_path,"w185")}" alt=""><span><strong>${ep.episode_number}. ${CrimsonUI.esc(ep.name)}</strong><small>Season ${season}</small></span></a>`).join("");
   } else {
     const rec=await TMDB.request(`/movie/${id}/recommendations`).catch(()=>({results:[]}));
     document.getElementById("nextItems").innerHTML=rec.results.slice(0,6).map(x=>`<a class="sidebar-item" href="details.html?type=movie&id=${x.id}"><img src="${TMDB.image(x.poster_path,"w185")}" alt=""><span><strong>${CrimsonUI.esc(TMDB.title(x))}</strong><small>Recommended movie</small></span></a>`).join("");
   }
 }catch(e){document.getElementById("watchTitle").textContent="Now Playing";document.getElementById("watchSubTitle").textContent="Add a TMDB token in Settings for title information.";}
});