const API = (window.DIRECTORY_API || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
const number = (n) => new Intl.NumberFormat().format(Number(n) || 0);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[c]);
}

async function loadServers() {
  const status = $("status");
  const container = $("servers");
  $("refresh").disabled = true;
  status.textContent = "Fetching active servers…";

  if (!API || API.includes("YOUR-WORKER")) {
    status.textContent = "Set your Cloudflare Worker URL in config.js.";
    $("refresh").disabled = false;
    return;
  }

  try {
    const response = await fetch(`${API}/games`, {cache:"no-store"});
    if (!response.ok) throw new Error(`API returned ${response.status}`);
    const payload = await response.json();
    const servers = Array.isArray(payload.servers) ? payload.servers : [];

    $("server-count").textContent = number(servers.length);
    $("player-count").textContent = number(servers.reduce((sum, s) => sum + (Number(s.players) || 0), 0));
    $("game-count").textContent = number(new Set(servers.map(s => s.placeId)).size);
    container.innerHTML = servers.map(server => {
      const image = server.thumbnail || "";
      const safeImage = /^https:\/\/[^"'<> ]+$/i.test(image) ? image : "";
      const link = `https://www.roblox.com/games/${encodeURIComponent(server.placeId)}`;
      const updated = server.updatedAt ? new Date(server.updatedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "Recently";
      return `<article class="server">
        <div class="thumb">${safeImage ? `<img src="${escapeHTML(safeImage)}" alt="" loading="lazy" onerror="this.style.display='none'">` : ""}
          <span class="players-pill">${number(server.players)} / ${number(server.maxPlayers)} PLAYERS</span></div>
        <div class="server-body">
          <h3 class="game-name" title="${escapeHTML(server.name)}">${escapeHTML(server.name || "Unknown experience")}</h3>
          <div class="meta"><span>PLACE ${escapeHTML(server.placeId)}</span><span>UPDATED ${escapeHTML(updated)}</span></div>
          <a class="join" href="${link}" target="_blank" rel="noopener noreferrer">VIEW ON ROBLOX ↗</a>
        </div>
      </article>`;
    }).join("");

    $("empty").hidden = servers.length !== 0;
    status.textContent = `Last refreshed ${new Date().toLocaleTimeString()} · servers expire after 3 minutes without a check-in`;
  } catch (error) {
    status.textContent = `Couldn't load the directory: ${error.message}`;
  } finally {
    $("refresh").disabled = false;
  }
}

$("refresh").addEventListener("click", loadServers);
loadServers();
setInterval(loadServers, 15000);
