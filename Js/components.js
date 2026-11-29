window.CrimsonUI = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  function card(item, options = {}) {
    const type = item.type || TMDB.typeOf(item), id = item.id;
    const title = item.title || TMDB.title(item), poster = item.poster || item.poster_path;
    const percent = options.progress ?? item.percent;
    return `<article class="poster-card" data-open="${type}" data-id="${id}">
      <img class="poster-image" loading="lazy" src="${TMDB.image(poster)}" alt="${esc(title)}" onerror="this.src='assets/no-poster.svg'">
      ${options.badge ? `<span class="poster-badge">${esc(options.badge)}</span>` : ""}
      <div class="poster-title">${esc(title)}</div><div class="poster-sub">${esc(item.year || TMDB.year(item) || (type === "tv" ? "Series" : "Movie"))}${item.vote ? ` · ★ ${Number(item.vote).toFixed(1)}` : ""}</div>
      ${Number.isFinite(Number(percent)) ? `<div class="poster-progress"><span style="width:${Math.max(0,Math.min(100,Number(percent)))}%"></span></div>` : ""}
    </article>`;
  }
  function bindCards(root = document) {
    root.querySelectorAll("[data-open]").forEach(el => {
      el.addEventListener("click", () => location.href = `details.html?type=${el.dataset.open}&id=${el.dataset.id}`);
    });
  }
  function searchSetup() {
    const toggle = document.getElementById("searchToggle"), overlay = document.getElementById("searchOverlay");
    if (!toggle || !overlay) return;
    const close = () => overlay.hidden = true;
    toggle.addEventListener("click", () => { overlay.hidden = false; document.getElementById("searchInput")?.focus(); });
    document.getElementById("closeSearch")?.addEventListener("click", close);
    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
    document.getElementById("searchForm")?.addEventListener("submit", async e => {
      e.preventDefault(); const q = document.getElementById("searchInput").value.trim(), target = document.getElementById("searchResults");
      if (!q) return; target.innerHTML = '<div class="loading-state">Searching…</div>';
      try { const data = await TMDB.search(q); target.innerHTML = data.results.filter(x => ["movie","tv"].includes(x.media_type)).slice(0,12).map(x => card(x)).join("") || '<p class="muted">No results found.</p>'; bindCards(target); }
      catch(err) { target.innerHTML = `<p class="muted">${err.message === "TMDB_TOKEN_MISSING" ? "Add your TMDB token in Settings to search." : "Search could not be completed."}</p>`; }
    });
  }
  document.addEventListener("DOMContentLoaded", searchSetup);
  return { card, bindCards, esc };
})();