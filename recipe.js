const cards = document.querySelectorAll(".card");

function toggle(card, forceOpen) {
  const wasOpen = card.classList.contains("open");
  document.querySelectorAll(".card.open").forEach(c => c.classList.remove("open"));
  if (forceOpen || !wasOpen) card.classList.add("open");
}
cards.forEach(card => card.querySelector(".head").onclick = () => toggle(card));

async function wikiPhoto(title) {
  const base = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=800&format=json&origin=*&";
  const tries = ["redirects=1&titles=" + encodeURIComponent(title),
                 "generator=search&gsrlimit=1&gsrsearch=" + encodeURIComponent(title + " food")];
  for (const q of tries) {
    try {
      const d = await (await fetch(base + q)).json();
      const page = d.query && Object.values(d.query.pages)[0];
      if (page && page.thumbnail) return page.thumbnail.source;
    } catch (e) { }
  }
  return null;
}

function showPlaceholder(img) {
  const ph = document.createElement("div");
  ph.className = "ph";
  ph.textContent = "🍽️";
  img.replaceWith(ph);
}

async function useWikipedia(img) {
  img.onerror = null;
  const src = await wikiPhoto(img.dataset.wiki);
  if (src) { img.onerror = () => showPlaceholder(img); img.src = src; }
  else showPlaceholder(img);
}

cards.forEach(card => {
  const img = card.querySelector("img");
  if (img.complete && img.naturalWidth === 0) useWikipedia(img);
  else img.onerror = () => useWikipedia(img);
});

const dishes = [...cards].map(card => ({ name: card.querySelector(".name").textContent, card }));
const input = document.getElementById("search");
const sugg = document.getElementById("sugg");
const msg = document.getElementById("msg");

function showSuggestions() {
  const q = input.value.trim().toLowerCase();
  sugg.innerHTML = "";
  if (!q) return;
  dishes
    .filter(d => d.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.toLowerCase().startsWith(q) ? -1 : b.name.toLowerCase().startsWith(q) ? 1 : 0)
    .slice(0, 6)
    .forEach(d => {
      const li = document.createElement("li");
      li.className = "list-group-item list-group-item-action";
      li.textContent = d.name;
      li.onclick = () => { input.value = d.name; doSearch(); };
      sugg.appendChild(li);
    });
}

function doSearch() {
  const q = input.value.trim().toLowerCase();
  sugg.innerHTML = "";
  if (!q) { msg.textContent = ""; return; }
  const found = dishes.find(d => d.name.toLowerCase() === q) || dishes.find(d => d.name.toLowerCase().includes(q));
  if (!found) { msg.textContent = "Dish not found."; return; }
  msg.textContent = "";
  found.card.scrollIntoView({ behavior: "smooth", block: "center" });
  found.card.classList.add("hl");
  setTimeout(() => found.card.classList.remove("hl"), 2500);
}

input.addEventListener("input", () => { msg.textContent = ""; showSuggestions(); });
input.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
document.getElementById("go").onclick = doSearch;
document.addEventListener("click", e => { if (!e.target.closest(".search")) sugg.innerHTML = ""; });